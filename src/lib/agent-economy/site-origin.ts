import { siteConfig } from "@/config/site-config"

function trustedPreviewOrigin(url: URL): boolean {
  return process.env.VERCEL_ENV === "preview" && url.protocol === "https:" &&
    !url.username && !url.password && !url.port &&
    [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].includes(url.host)
}

export function agentEconomySiteOrigin(requestUrl: string): string {
  const url = new URL(requestUrl)
  if (trustedPreviewOrigin(url)) return url.origin
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`).origin
  }
  const configured = process.env.AGENT_ECONOMY_LIVE_BASE_URL
  if (configured) return new URL(configured).origin
  if (process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    return url.origin
  }
  return new URL(siteConfig.siteUrl).origin
}

// Vercel scopes its deployment-session cookie to the host where the visitor authenticated.
export function agentEconomyProbeFetch(request: Request) {
  const caller = new URL(request.url)
  const previewSession = trustedPreviewOrigin(caller)
    ? request.headers.get("cookie")?.split(";").map(part => part.trim()).find(part => /^_vercel_jwt=[A-Za-z0-9._~-]+$/.test(part))
    : undefined
  return (input: string | URL, init: { signal: AbortSignal }): Promise<Response> => {
    const target = new URL(input)
    const samePreview = trustedPreviewOrigin(target) && caller.origin === target.origin
    return fetch(target, {
      signal: init.signal,
      cache: "no-store",
      ...(samePreview ? { redirect: "manual", headers: previewSession ? { cookie: previewSession } : undefined } : {}),
    })
  }
}
