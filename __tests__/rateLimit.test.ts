import { beforeEach, describe, expect, it } from 'vitest';
import { __resetRateLimit, checkRateLimit } from '@/lib/rateLimit';

describe('checkRateLimit', () => {
  beforeEach(() => __resetRateLimit());

  it('allows requests under the limit', () => {
    const r = checkRateLimit('ip1', 1000, 3, 60_000);
    expect(r.allowed).toBe(true);
    expect(r.remaining).toBe(2);
  });

  it('blocks once the limit is exceeded within the window', () => {
    checkRateLimit('ip1', 1000, 2, 60_000);
    checkRateLimit('ip1', 1000, 2, 60_000);
    const blocked = checkRateLimit('ip1', 1000, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it('resets after the window elapses', () => {
    checkRateLimit('ip1', 1000, 1, 60_000);
    const after = checkRateLimit('ip1', 70_000, 1, 60_000);
    expect(after.allowed).toBe(true);
  });

  it('tracks clients independently', () => {
    checkRateLimit('ip1', 1000, 1, 60_000);
    expect(checkRateLimit('ip2', 1000, 1, 60_000).allowed).toBe(true);
  });
});
