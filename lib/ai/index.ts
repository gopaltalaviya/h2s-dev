import type { GenerateRequest, MealPlan } from '@/lib/schema';
import { generateMockPlan } from '@/lib/ai/mock';
import { generateAiPlan, hasApiKey } from '@/lib/ai/anthropic';

/**
 * Engine selector: use real Claude when a key is configured, otherwise the
 * deterministic mock. If the AI call fails for any reason (network, timeout,
 * malformed output) we fall back to the mock so the user always gets a plan.
 */
export async function generateMealPlan(req: GenerateRequest): Promise<MealPlan> {
  if (!hasApiKey()) {
    return generateMockPlan(req);
  }

  try {
    return await generateAiPlan(req);
  } catch (err) {
    // Log server-side only; never leak details to the client.
    console.error('AI generation failed, falling back to mock engine:', err);
    const plan = generateMockPlan(req);
    return {
      ...plan,
      notes: ['AI service was unavailable; generated a plan with the built-in engine.', ...plan.notes].slice(0, 10),
    };
  }
}
