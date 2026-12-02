import { NextResponse } from "next/server"
import { lookupPublicReceipt } from "@/lib/sage/receipts/lookup"
import { probeReceiptStorage } from "@/lib/sage/receipts/storage"

export const runtime = "nodejs"
export const revalidate = 30

let cachedProbe: { until: number; result: ReturnType<typeof probeReceiptStorage> } | undefined

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (id === "blob-probe-2026-05-16") {
    if (!cachedProbe || cachedProbe.until <= Date.now()) {
      cachedProbe = { until: Date.now() + 60_000, result: probeReceiptStorage() }
    }
    const probe = await cachedProbe.result
    return NextResponse.json(
      {
        ok: probe.ok,
        type: "sage.receipt_storage_health.v1",
        storage_configured: probe.configured,
        storage_healthy: probe.ok,
        writable: probe.writable,
        readable: probe.readable,
        checked_at: probe.checked_at,
      },
      { status: probe.ok ? 200 : 503, headers: { "cache-control": "public, max-age=0, s-maxage=60" } },
    )
  }

  return lookupPublicReceipt(id)
}
