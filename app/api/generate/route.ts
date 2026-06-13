import { NextResponse } from 'next/server';
import { GenerateRequestSchema } from '@/lib/schema';
import { generateMealPlan } from '@/lib/ai';
import { checkRateLimit } from '@/lib/rateLimit';

/**
 * POST /api/generate — the meal-planning microservice endpoint.
 *
 * Security posture:
 *  - per-IP rate limiting
 *  - strict zod validation of the request body (unknown keys rejected)
 *  - body size cap
 *  - generic error messages (no stack traces / internals leaked)
 */

export const runtime = 'nodejs';

const MAX_BODY_BYTES = 8 * 1024; // 8 KB is plenty for this request shape.

function clientId(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]!.trim();
  return req.headers.get('x-real-ip') ?? 'unknown';
}

export async function POST(req: Request): Promise<Response> {
  // 1. Rate limit.
  const limit = checkRateLimit(clientId(req));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
    );
  }

  // 2. Size guard + parse.
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return NextResponse.json({ error: 'Could not read request body.' }, { status: 400 });
  }
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Request body too large.' }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  // 3. Validate.
  const parsed = GenerateRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request.', details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  // 4. Generate (engine handles AI/mock + budget logic internally).
  try {
    const plan = await generateMealPlan(parsed.data);
    return NextResponse.json(plan, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('Unexpected error generating plan:', err);
    return NextResponse.json({ error: 'Failed to generate plan. Please try again.' }, { status: 500 });
  }
}

// Explicitly reject non-POST verbs with a clear status.
export function GET(): Response {
  return NextResponse.json({ error: 'Method not allowed. Use POST.' }, { status: 405 });
}
