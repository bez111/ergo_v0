import { NextResponse } from "next/server"
import { createAgentEconomyProbes, publicProbe, shareStatusReport } from "@/lib/agent-economy/probes"
import { devServiceCategories, serializableDevServices } from "@/lib/dev-services/catalog"
import { faucetConfigured, faucetEnabled } from "@/lib/dev-services/faucet"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const PROBE_PATHS = {
  site_health: "/api/health",
  agent_live: "/api/agent-economy/live",
  receipt_storage: "/api/sage/receipt/blob-probe-2026-05-16",
  sage_accord: "/api/sage/accord",
  mcp_health: "https://mcp.ergoblockchain.org/health",
  agent_launch_kit: "/api/agent-economy/launch-kit",
  wallet_agent_policy: "/api/agent-economy/wallet-agent/policy-check",
  wallet_agent_reference_flow: "/api/agent-economy/wallet-agent/reference-flow",
  wallet_agent_policy_playground: "/build/agent-payments/policy-playground",
  ergo_connect: "/.well-known/ergo-connect.json",
  economic_mcp_tools: "/api/agents/mcp-tools",
  agent_service_publish: "/api/agents/publish",
  agent_reputation: "/api/agents/reputation",
  agent_job_acceptance: "/api/jobs/accept",
  agent_job_quote: "/api/jobs/quote",
} as const

export async function GET(req: Request) {
  const body = await shareStatusReport("dev-services", req, () => buildIndex(req))
  return NextResponse.json(body, {
    headers: {
      "Cache-Control": process.env.VERCEL_ENV === "preview"
        ? "private, no-store"
        : "s-maxage=60, stale-while-revalidate=180",
    },
  })
}

async function buildIndex(req: Request) {
  const started = Date.now()
  const { siteBaseUrl, probeStatus } = createAgentEconomyProbes(req)
  const services = serializableDevServices()
  const probes = Object.fromEntries(await Promise.all(
    Object.entries(PROBE_PATHS).map(async ([name, path]) =>
      [name, publicProbe(await probeStatus(new URL(path, siteBaseUrl).href))] as const),
  ))

  return {
    ok: true,
    type: "ergo.dev_services_index.v1",
    generated_at: new Date().toISOString(),
    took_ms: Date.now() - started,
    posture: {
      label: "developer_utility_belt",
      note: "Human-facing tools live under /build/services. Machine-facing helpers live under /api/dev/*.",
    },
    counts: {
      total: services.length,
      live: services.filter((service) => service.state === "live").length,
      guarded: services.filter((service) => service.state === "guarded").length,
      machine_readable: services.filter((service) => service.machineReadable).length,
    },
    categories: devServiceCategories,
    faucet: {
      configured: faucetConfigured(),
      enabled: faucetEnabled(),
      endpoint: "/api/dev/faucet",
      fallback_url: "https://testnet.ergofaucet.org/",
      reason: faucetConfigured()
        ? null
        : "Set a dedicated faucet backend/wallet and anti-abuse gate before enabling payouts.",
    },
    services,
    probes,
  }
}
