import { createHash, timingSafeEqual } from "node:crypto"

/** Compare a presented secret in constant time. Digests also hide the expected length. */
export function secretsMatch(presented: unknown, expected: string): boolean {
  if (typeof presented !== "string" || !presented || !expected) return false
  const digest = (value: string) => createHash("sha256").update(value, "utf8").digest()
  return timingSafeEqual(digest(presented), digest(expected))
}

/** True when the request carries the secret as a bearer token or in the named header. */
export function requestHasSecret(request: Request, header: string, expected: string): boolean {
  const authorization = request.headers.get("authorization") ?? ""
  const bearer = /^bearer /i.test(authorization) ? authorization.slice(7).trim() : ""
  return secretsMatch(bearer, expected) || secretsMatch(request.headers.get(header)?.trim(), expected)
}

/** Guards endpoints that describe the running process. In production they stay closed without a token. */
export function isObservabilityAuthorized(request: Request): boolean {
  const expected = process.env.OBSERVABILITY_TOKEN || process.env.METRICS_TOKEN
  if (!expected) return process.env.NODE_ENV !== "production"
  return requestHasSecret(request, "x-observability-token", expected)
}
