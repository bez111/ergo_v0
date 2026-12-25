/**
 * Sliding-window rate limiter, held in memory by each warm instance.
 *
 * It stops one client from hammering an endpoint. Requests spread over many
 * instances get a higher combined limit, so spending caps still belong with the
 * provider that bills for the work.
 */

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
}

export function createRateLimiter({ max, windowMs }: { max: number; windowMs: number }) {
  const hits = new Map<string, number[]>()
  let lastSweep = 0

  return function checkRateLimit(key: string, now = Date.now()): RateLimitResult {
    const cutoff = now - windowMs
    if (now - lastSweep >= windowMs) {
      lastSweep = now
      for (const [other, times] of hits) if (times[times.length - 1] <= cutoff) hits.delete(other)
    }

    const recent = (hits.get(key) ?? []).filter((time) => time > cutoff)
    const allowed = recent.length < max
    if (allowed) recent.push(now)
    hits.set(key, recent)
    return { allowed, remaining: max - recent.length, resetAt: (allowed ? now : recent[0]) + windowMs }
  }
}

/** The client address that the hosting platform reports. Requests without one share a bucket. */
export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "anon"
}

export function retryAfterSeconds(limit: RateLimitResult, now = Date.now()): number {
  return Math.max(1, Math.ceil((limit.resetAt - now) / 1000))
}

/** One budget for the Sage chat, quote and payment endpoints. */
export const checkSageRateLimit = createRateLimiter({ max: 10, windowMs: 60_000 })
