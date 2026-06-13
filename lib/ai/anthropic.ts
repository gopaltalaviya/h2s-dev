import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import {
  DayPlanSchema,
  MEAL_SLOTS,
  type DayPlan,
  type GenerateRequest,
  type MealPlan,
} from '@/lib/schema';
import { finalizePlan } from '@/lib/ai/finalize';

/**
 * Real Claude-backed generator. The model is asked to return ONLY the
 * day-by-day meals as JSON; we then validate that JSON and run the SAME
 * finalize step as the mock (grocery + budget), so the AI can never produce a
 * payload shape the UI hasn't seen.
 *
 * The API key is read from the server environment only — it is never exposed
 * to the client.
 */

const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-haiku-4-5';

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

// The model only produces the meals; grocery/budget are computed server-side.
const AiDaysSchema = z.object({ days: z.array(DayPlanSchema).min(1).max(7) });

function buildPrompt(req: GenerateRequest): string {
  return [
    `Create a ${req.days}-day cooking plan for ${req.servings} serving(s) per meal.`,
    `Diet: ${req.diet}. Allergies to avoid: ${req.allergies.length ? req.allergies.join(', ') : 'none'}.`,
    `Meals per day: ${req.mealsPerDay.join(', ')}.`,
    `Target total budget: ${req.budget} (generic currency units). Prefer affordable ingredients.`,
    '',
    'Return ONLY a JSON object of this exact shape (no markdown, no prose):',
    '{ "days": [ { "day": 1, "meals": [ {',
    `  "slot": one of ${MEAL_SLOTS.join('|')},`,
    '  "name": string,',
    '  "todos": string[] (concise cooking steps),',
    '  "ingredients": [ { "name": string, "qty": number, "unit": string, "estCost": number (total cost for all servings) } ],',
    '  "substitutions": [ { "ingredient": string, "swap": string, "reason": string } ]',
    '} ] } ] }',
    'estCost must reflect the cost for the given number of servings.',
  ].join('\n');
}

/** Extract the first JSON object from a model text response. */
function extractJson(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('No JSON object found in model response');
  }
  return JSON.parse(text.slice(start, end + 1));
}

export async function generateAiPlan(req: GenerateRequest): Promise<MealPlan> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system:
      'You are a meal-planning assistant. You output strictly valid JSON matching the requested schema and nothing else.',
    messages: [{ role: 'user', content: buildPrompt(req) }],
  });

  const textPart = response.content.find((c) => c.type === 'text');
  if (!textPart || textPart.type !== 'text') {
    throw new Error('Model returned no text content');
  }

  const parsed = AiDaysSchema.parse(extractJson(textPart.text));
  const days: DayPlan[] = parsed.days.slice(0, req.days);
  return finalizePlan(days, req, 'ai');
}
