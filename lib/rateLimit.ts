/**
 * Minimal in-memory fixed-window rate limiter, keyed by client identifier
 * (usually IP). Adequate for a single-instance demo service; state resets on
 * restart and is not shared across instances (documented in README).
 */

interface Window {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 20; // per window per client

const buckets = new Map<string, Window>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Seconds until the window resets (for Retry-After). */
  retryAfter: number;
}

export function checkRateLimit(
  clientId: string,
  now: number = Date.now(),
  maxRequests: number = MAX_REQUESTS,
  windowMs: number = WINDOW_MS,
): RateLimitResult {
  const existing = buckets.get(clientId);

  if (!existing || now >= existing.resetAt) {
    buckets.set(clientId, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfter: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true, remaining: maxRequests - existing.count, retryAfter: 0 };
}

/** Test helper to reset state between cases. */
export function __resetRateLimit(): void {
  buckets.clear();
}
