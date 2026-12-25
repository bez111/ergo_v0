import { shareResult } from "@/lib/share-result"
import { agentEconomyProbeFetch, agentEconomySiteOrigin } from "./site-origin"

export interface ProbeResult<T = unknown> {
  ok: boolean
  status: number | null
  ms: number
  data: T | null
  error: string | null
}

export function createAgentEconomyProbes(request: Request) {
  const fetchResource = agentEconomyProbeFetch(request)
  async function probe<T>(
    url: string,
    read: (response: Response) => Promise<T>,
    timeoutMs = 4_000,
  ): Promise<ProbeResult<T>> {
    const start = Date.now()
    let status: number | null = null
    try {
      const response = await fetchResource(url, { signal: AbortSignal.timeout(timeoutMs) })
      status = response.status
      if (!response.ok) throw new Error(`HTTP ${status}`)
      const data = await read(response)
      return { ok: true, status, ms: Date.now() - start, data, error: null }
    } catch (error) {
      return { ok: false, status, ms: Date.now() - start, data: null, error: error instanceof Error ? error.message : "probe failed" }
    }
  }

  function probeJson<T>(url: string, opts: { timeoutMs?: number } = {}) {
    return probe<T>(url, async response => {
      try {
        return await response.json() as T
      } catch {
        throw new Error(`Invalid JSON from ${new URL(url).pathname}`)
      }
    }, opts.timeoutMs)
  }

  function probePage(url: string, expectedTitle: string) {
    return probe<null>(url, async response => {
      const title = response.headers.get("content-type")?.includes("text/html")
        && /<title[^>]*>([^<]*)<\/title>/i.exec(await response.text())?.[1]
      if (!title || !title.includes(expectedTitle)) throw new Error("Unexpected HTML page")
      return null
    })
  }

  /** Reachability only. The body is discarded. */
  function probeStatus(url: string, timeoutMs = 2_500) {
    return probe<null>(url, async response => {
      await response.body?.cancel()
      return null
    }, timeoutMs)
  }

  return { siteBaseUrl: agentEconomySiteOrigin(request.url), fetchResource, probeJson, probePage, probeStatus }
}

/** What a public status response says about a probe. The probed body stays out of it. */
export function publicProbe({ ok, status, ms, error }: ProbeResult) {
  return { ok, status, ms, error }
}

const share = shareResult<unknown>(60_000)

/**
 * Build a status report at most once a minute per instance. Each report makes
 * dozens of requests, and a query string would otherwise bypass the CDN cache.
 * Preview reports depend on the visitor's deployment session and are not shared.
 */
export function shareStatusReport<T>(name: string, request: Request, build: () => Promise<T>): Promise<T> {
  if (process.env.VERCEL_ENV === "preview") return build()
  return share(`${name} ${agentEconomySiteOrigin(request.url)}`, build) as Promise<T>
}
