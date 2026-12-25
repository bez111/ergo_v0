import { NextResponse } from "next/server"
import { isObservabilityAuthorized } from "@/lib/security/secrets"
import { version } from "@/lib/version"

const headers = { "Cache-Control": "no-store" }

/**
 * Liveness: this instance answers requests. The site has no database or cache of
 * its own to check. Upstream state is reported by /api/agent-economy/live.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const liveness = {
    ok: true,
    status: "healthy",
    service: "ergo-platform",
    timestamp: new Date().toISOString(),
  }
  if (searchParams.get("detail") !== "1" && searchParams.get("details") !== "1") {
    return NextResponse.json(liveness, { headers })
  }
  if (!isObservabilityAuthorized(request)) {
    return NextResponse.json({ error: "not found" }, { status: 404, headers })
  }

  const { rss, heapUsed, heapTotal } = process.memoryUsage()
  return NextResponse.json(
    {
      ...liveness,
      version: version.version,
      uptimeSeconds: Math.round(process.uptime()),
      memoryBytes: { rss, heapUsed, heapTotal },
    },
    { headers },
  )
}

export async function HEAD() {
  return new NextResponse(null, { status: 200, headers })
}
