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

  return { siteBaseUrl: agentEconomySiteOrigin(request.url), fetchResource, probeJson, probePage }
}
