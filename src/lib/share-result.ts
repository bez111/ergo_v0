/**
 * Reuse one pending or recent result per key, so that repeated requests, or a
 * changing query string that misses the CDN cache, do not repeat expensive work.
 */
export function shareResult<T>(ttlMs: number) {
  const entries = new Map<string, { until: number; result: Promise<T> }>()
  return (key: string, load: () => Promise<T>): Promise<T> => {
    const entry = entries.get(key)
    if (entry && entry.until > Date.now()) return entry.result
    const result = load()
    entries.set(key, { until: Date.now() + ttlMs, result })
    result.catch(() => entries.delete(key))
    return result
  }
}
