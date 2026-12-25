import { collectDefaultMetrics, register } from "prom-client"
import { NextResponse } from "next/server"
import { isObservabilityAuthorized } from "@/lib/security/secrets"

/**
 * Process metrics of the instance that answers, for a self-hosted deployment
 * (see docker-compose.monitoring.yml). On a serverless host they describe one
 * short-lived instance and not the site.
 */
if (!register.getSingleMetric("ergo_process_cpu_seconds_total")) collectDefaultMetrics({ prefix: "ergo_" })

export async function GET(request: Request) {
  if (!isObservabilityAuthorized(request)) {
    return NextResponse.json({ error: "not found" }, { status: 404, headers: { "Cache-Control": "no-store" } })
  }
  return new NextResponse(await register.metrics(), {
    headers: { "Content-Type": register.contentType, "Cache-Control": "no-store" },
  })
}
