import { siteConfig } from "@/config/site-config"

// Internal server-side probes use the deployment's configured origin. Local
// development may use the port selected by Next when starting the dev server.
export function agentEconomySiteOrigin(requestUrl: string): string {
  const configured = process.env.AGENT_ECONOMY_LIVE_BASE_URL
  if (configured) return new URL(configured).origin
  if (process.env.NODE_ENV === "development") {
    const url = new URL(requestUrl)
    if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return url.origin
  }
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`).origin
  }
  return new URL(siteConfig.siteUrl).origin
}
