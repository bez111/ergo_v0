"use client"

import { useLocale, useTranslations } from "next-intl"
import englishTools from "../../../../../messages/en/developer-tools.json"

import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileJson2,
  GitBranch,
  Globe2,
  LockKeyhole,
  PackageCheck,
  Radio,
  ReceiptText,
  ShieldCheck,
} from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Link } from "@/i18n/navigation"

type ProofState = "live" | "pending" | "blocked" | "degraded"

interface ProofRecord {
  id: string
  kind:
    | "receipt_bundle"
    | "conformance_evidence"
    | "mcp_endpoint"
    | "widget_package"
    | "mainnet_gate"
    | "activity_event"
  title: string
  state: ProofState
  status: string
  description: string
  updated_at: string | null
  primary_url: string
  api_url?: string
  explorer_url?: string | null
  identifiers: Record<string, string | null>
  checks: Array<{
    label: string
    state: ProofState
    value: string
  }>
}

interface ProofExplorerResponse {
  ok: boolean
  generated_at: string
  posture: {
    label: string
    mainnet_ready: boolean
    note: string
  }
  summary: {
    proof_count: number
    live_count: number
    full_receipt_count: number
    chain_only_receipt_count: number
    latest_full_receipt_id: string | null
    gates_live: number | null
    gates_total: number | null
    mainnet_gate_status: string
  }
  surfaces: {
    human_page: string
    machine_api: string
    schema?: string
    live_hub: string
    launch_kit: string
  }
  verify_steps?: VerifyStepRecord[]
  proofs: ProofRecord[]
}

interface VerifyStepRecord {
  id: string
  label: string
  command: string
  expect: string
  url: string
}

// The API contract keeps its original strings for downstream clients. Map known
// display values through the English catalogue and preserve new, unknown data.
const proofMessageKeys = new Map<string, string>(Object.entries(englishTools.developerTools.proofs.api).map(([key, english]) => [english, key]))

function translateProofValue(value: string, tr: ReturnType<typeof useTranslations>) {
  const key = proofMessageKeys.get(value)
  return key ? tr("api." + key) : value
}

const STATE_STYLE: Record<ProofState, string> = {
  live: "border-orange-500/35 bg-orange-500/10 text-orange-100",
  pending: "border-yellow-500/35 bg-yellow-500/10 text-yellow-100",
  blocked: "border-red-500/35 bg-red-500/10 text-red-100",
  degraded: "border-white/15 bg-white/[0.04] text-neutral-300",
}

const STATE_DOT: Record<ProofState, string> = {
  live: "bg-orange-400 shadow-[0_0_18px_rgba(251,146,60,0.8)]",
  pending: "bg-yellow-300 shadow-[0_0_18px_rgba(253,224,71,0.45)]",
  blocked: "bg-red-400 shadow-[0_0_18px_rgba(248,113,113,0.45)]",
  degraded: "bg-neutral-400",
}

const KIND_ICON: Record<ProofRecord["kind"], typeof Bot> = {
  receipt_bundle: ReceiptText,
  conformance_evidence: ShieldCheck,
  mcp_endpoint: Globe2,
  widget_package: PackageCheck,
  mainnet_gate: LockKeyhole,
  activity_event: Radio,
}

const KIND_LABEL: Record<ProofRecord["kind"], string> = {
  receipt_bundle: "Receipt",
  conformance_evidence: "Conformance",
  mcp_endpoint: "MCP",
  widget_package: "Package",
  mainnet_gate: "Gate",
  activity_event: "Activity",
}

const FILTERS: Array<{ label: string; value: "all" | ProofRecord["kind"] }> = [
  { label: "All", value: "all" },
  { label: "Receipts", value: "receipt_bundle" },
  { label: "Conformance", value: "conformance_evidence" },
  { label: "MCP", value: "mcp_endpoint" },
  { label: "Widget", value: "widget_package" },
  { label: "Gate", value: "mainnet_gate" },
]

const FALLBACK_VERIFY_STEPS: VerifyStepRecord[] = [
  {
    id: "proof-board",
    label: "Proof board",
    url: "https://www.ergoblockchain.org/api/agent-economy/proofs",
    command: "curl -sS https://www.ergoblockchain.org/api/agent-economy/proofs",
    expect: "ok=true, posture.mainnet_ready=false, proofs[] with receipts, MCP, widget, and gate records.",
  },
  {
    id: "receipt-source",
    label: "Receipt source",
    url: "https://www.ergoblockchain.org/api/sage/receipt/f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81",
    command:
      "curl -sS https://www.ergoblockchain.org/api/sage/receipt/f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81",
    expect: "One receipt API returns the chain proof plus Accord receipt fields when durable storage exists.",
  },
  {
    id: "mcp-health",
    label: "MCP endpoint",
    url: "https://mcp.ergoblockchain.org/health",
    command: "curl -sS https://mcp.ergoblockchain.org/health",
    expect: "Public machine endpoint reports ok=true for health probes.",
  },
  {
    id: "schema-contract",
    label: "Schema contract",
    url: "https://www.ergoblockchain.org/agent-economy/proof-explorer.schema.v0.json",
    command: "curl -sS https://www.ergoblockchain.org/agent-economy/proof-explorer.schema.v0.json",
    expect: "JSON Schema binds the API shape and keeps mainnet_ready=false until the audit gate opens.",
  },
]

export function ProofExplorerClient({
  canonical,
  initialData = null,
}: {
  canonical: string
  initialData?: ProofExplorerResponse | null
}) {
  const tr = useTranslations("developerTools.proofs")
  const [data, setData] = useState<ProofExplorerResponse | null>(initialData)
  const [filter, setFilter] = useState<"all" | ProofRecord["kind"]>("all")
  const [refreshFailed, setRefreshFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    let refreshing = false

    async function load() {
      if (refreshing) return
      refreshing = true
      try {
        const res = await fetch("/api/agent-economy/proofs", { cache: "no-store" })
        const body = await res.json() as ProofExplorerResponse
        if (!res.ok || body.ok !== true) throw new Error(`proof explorer ${res.status}`)
        if (!cancelled) {
          setData(body)
          setRefreshFailed(false)
        }
      } catch {
        if (!cancelled) setRefreshFailed(true)
      } finally {
        refreshing = false
      }
    }

    load()
    const id = setInterval(load, 60_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  const proofs = useMemo(() => {
    const list = data?.proofs ?? []
    if (filter === "all") return list
    return list.filter((proof) => proof.kind === filter)
  }, [data?.proofs, filter])

  const topReceipts = (data?.proofs ?? []).filter((proof) => proof.kind === "receipt_bundle").slice(0, 3)
  const loading = !data && !refreshFailed
  const unknownMetric = loading ? "…" : "—"
  const verifySteps = data?.verify_steps?.length ? data.verify_steps : FALLBACK_VERIFY_STEPS

  return (
    <BackgroundWrapper>
      <main className="min-h-screen text-white">
        <ProofExplorerJsonLd data={data} canonical={canonical} />

        <section className="relative overflow-hidden px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" />
          <div className="mx-auto max-w-7xl min-w-0">
            <Breadcrumbs
              items={[
                { name: tr("agentEconomy"), href: "/agent-economy" },
                { name: tr("proofExplorer"), href: "/agent-economy/proofs" },
              ]}
              className="mb-8 opacity-70"
            />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_410px] lg:items-start">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1.5">
                  <ReceiptText className="h-3.5 w-3.5 text-orange-300" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-orange-300">
                    {tr("publicProofExplorer")}
                  </span>
                </div>
                <h1 className="mt-6 max-w-5xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-7xl">
                  {tr("receiptsEndpointsAndGatesADeveloperCanVerify")}
                </h1>
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                  {tr("thisIsTheInspectableSurfaceBehindTheAgent")}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="/api/agent-economy/proofs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-orange-500 bg-orange-500 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-black transition-colors hover:bg-orange-400"
                  >
                    {tr("jSONProofAPI")}
                    <FileJson2 className="h-4 w-4" />
                  </a>
                  <a
                    href="/api/agent-economy/discovery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("discoveryAPI")}
                    <FileJson2 className="h-4 w-4" />
                  </a>
                  <a
                    href="/agent-economy/openapi.v0.json"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    OpenAPI
                    <FileJson2 className="h-4 w-4" />
                  </a>
                  <Link
                    href="/agent-economy/live"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("liveHub")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/agent-economy/launch-kit"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("launchKit")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="rounded-lg border border-white/12 bg-neutral-950/90 p-5 shadow-[0_22px_70px_rgba(0,0,0,0.52)] backdrop-blur-md">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                      {tr("proofPosture")}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {data ? translateProofValue(data.posture.label.replace(/_/g, " "), tr) : (loading ? tr("loadingProofRecords") : tr("proofDataUnavailable"))}
                    </div>
                  </div>
                  <ShieldCheck className="h-9 w-9 text-orange-300" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                  {data ? translateProofValue(data.posture.note, tr) : (loading ? tr("collectingPublicProofRecordsFromLiveEndpoints") : tr("theNextRefreshWillRetryThePublicAPI"))}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Metric label={tr("proofs")} value={data ? String(data.summary.proof_count) : unknownMetric} />
                  <Metric label={tr("live")} value={data ? String(data.summary.live_count) : unknownMetric} />
                  <Metric label={tr("fullReceipts")} value={data ? String(data.summary.full_receipt_count) : unknownMetric} />
                  <Metric label={tr("mainnet")} value={data ? translateProofValue(data.summary.mainnet_gate_status, tr) : unknownMetric} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/45 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1fr_1fr_1fr]">
            <SurfaceCard
              icon={CheckCircle2}
              title={tr("singleSourceOfTruth")}
              body={tr.raw("receiptFactsLiveInApiSageReceiptId")}
              href="/api/sage/receipt/f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81"
            />
            <SurfaceCard
              icon={GitBranch}
              title={tr("signedConformance")}
              body={tr("inspectTheMay2026L1AttestationCurrentConformance")}
              href="/evidence/sage/latest-evidence.json"
            />
            <SurfaceCard
              icon={AlertTriangle}
              title={tr("mainnetRemainsClosed")}
              body={tr("theExplorerShowsLiveTestnetProofWhileKeeping")}
              href="/agent-economy/trust"
            />
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl min-w-0 gap-6 lg:grid-cols-[0.72fr_1.28fr]">
            <div className="min-w-0">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-orange-500/25 bg-orange-500/10">
                <Code2 className="h-5 w-5 text-orange-300" />
              </div>
              <div className="mt-5 font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                {tr("verifyThisYourself")}
              </div>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {tr("fourProbesNoTrustRequired")}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                {tr("theHumanPageIsOnlyAReaderThe")}
              </p>
            </div>
            <div className="grid min-w-0 gap-3">
              {verifySteps.map((step, index) => (
                <VerifyStep key={step.id} index={index + 1} {...step} label={translateProofValue(step.label, tr)} expect={translateProofValue(step.expect, tr)} />
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/80 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {tr("evidenceRecords")}
                </div>
                <h2 className="mt-2 text-3xl font-bold text-white">
                  {tr("inspectTheCurrentProofSet")}
                </h2>
              </div>
              <div className="flex min-w-0 max-w-full gap-2 overflow-x-auto pb-1">
                {FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={filter === item.value}
                    onClick={() => setFilter(item.value)}
                    className={`shrink-0 rounded-md border px-3 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors ${
                      filter === item.value
                        ? "border-orange-500 bg-orange-500 text-black"
                        : "border-white/10 bg-black/60 text-neutral-300 hover:border-orange-500/40 hover:bg-black/75 hover:text-orange-200"
                    }`}
                  >
                    {translateProofValue(item.label, tr)}
                  </button>
                ))}
              </div>
            </div>

            {refreshFailed ? (
              <p role="status" className="mt-6 rounded-md border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-200">
                {data ? tr("refreshFailedShowingTheLastAvailableProofRecords") : tr("couldNotLoadProofRecordsTheExplorerWill")}
              </p>
            ) : null}
            <div className="mt-8 grid min-w-0 gap-4 lg:grid-cols-2" aria-busy={loading}>
              {proofs.map((proof) => <ProofCard key={proof.id} proof={proof} />)}
              {loading && <p role="status" className="text-sm text-neutral-300">{tr("loadingProofRecordsText")}</p>}
              {data && proofs.length === 0 && (
                <p role="status" className="text-sm text-neutral-400">
                  {filter === "all" ? tr("noProofRecordsAreAvailable") : tr("noProofRecordsMatchThisFilter")}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-white/5 bg-black/55 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                {tr("receiptShortlist")}
              </div>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {tr("startWithTheReceipts")}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                {tr("aDeveloperShouldBeAbleToOpenA")}
              </p>
            </div>
            <div className="grid gap-3">
              {topReceipts.map((proof) => <CompactReceipt key={proof.id} proof={proof} />)}
              {topReceipts.length === 0 && (
                <p className="text-sm text-neutral-400">
                  {data ? tr("noReceiptsAreAvailable") : loading ? tr("loadingReceipts") : tr("receiptDataIsUnavailable")}
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
    </BackgroundWrapper>
  )
}

function VerifyStep({
  index,
  label,
  command,
  expect,
}: {
  index: number
  label: string
  command: string
  expect: string
}) {
  return (
    <div className="min-w-0 rounded-lg border border-white/12 bg-neutral-950/90 p-4 shadow-[0_18px_54px_rgba(0,0,0,0.45)] backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-orange-500/25 bg-orange-500/10 font-mono text-xs font-semibold text-orange-200">
          {index}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            {label}
          </div>
          <pre tabIndex={0} className="mt-2 max-w-full overflow-x-auto rounded-md border border-white/10 bg-black/65 p-3 text-xs leading-relaxed text-orange-100">
            <code className="block w-max max-w-none">{command}</code>
          </pre>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            {expect}
          </p>
        </div>
      </div>
    </div>
  )
}

function ProofCard({ proof }: { proof: ProofRecord }) {
  const tr = useTranslations("developerTools.proofs")
  const Icon = KIND_ICON[proof.kind]
  return (
    <article className="min-w-0 overflow-hidden rounded-lg border border-white/12 bg-[#030303]/95 p-5 shadow-[0_22px_70px_rgba(0,0,0,0.72)] backdrop-blur-md">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-orange-500/25 bg-orange-500/10">
            <Icon className="h-5 w-5 text-orange-300" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
              {translateProofValue(KIND_LABEL[proof.kind], tr)}
            </div>
            <h3 className="mt-1 break-words text-lg font-semibold text-white">{translateProofValue(proof.title, tr)}</h3>
          </div>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest ${STATE_STYLE[proof.state]}`}>
          <span className={`h-2 w-2 rounded-full ${STATE_DOT[proof.state]}`} />
          {translateProofValue(proof.state, tr)}
        </span>
      </div>

      <p className="mt-4 min-h-[58px] break-words text-sm leading-relaxed text-neutral-400">
        {translateProofValue(proof.description, tr)}
      </p>

      <div className="mt-5 grid min-w-0 gap-2 sm:grid-cols-2">
        {proof.checks.slice(0, 4).map((check) => (
          <div key={`${proof.id}-${translateProofValue(check.label, tr)}`} className="min-w-0 rounded-md border border-white/10 bg-black/85 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                {translateProofValue(check.label, tr)}
              </span>
              <span className={`h-2 w-2 rounded-full ${STATE_DOT[check.state]}`} />
            </div>
            <div className="mt-2 break-all font-mono text-xs text-neutral-300" title={translateProofValue(check.value, tr)}>
              {translateProofValue(check.value, tr)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <ProofLink href={proof.primary_url} label={tr("open")} />
        {proof.api_url ? <ProofLink href={proof.api_url} label="JSON" /> : null}
        {proof.explorer_url ? <ProofLink href={proof.explorer_url} label={tr("explorer")} /> : null}
      </div>
    </article>
  )
}

function CompactReceipt({ proof }: { proof: ProofRecord }) {
  const tr = useTranslations("developerTools.proofs")
  const receiptId = proof.identifiers.receipt_id ?? proof.id
  return (
    <div className="rounded-lg border border-white/12 bg-neutral-950/90 p-4 shadow-[0_18px_54px_rgba(0,0,0,0.45)] backdrop-blur-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            {translateProofValue(proof.status, tr)}
          </div>
          <div className="mt-1 break-all font-mono text-sm text-orange-100">
            {shortId(receiptId)}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <ProofLink href={proof.primary_url} label={tr("receipt")} />
          {proof.api_url ? <ProofLink href={proof.api_url} label="API" /> : null}
        </div>
      </div>
    </div>
  )
}

function SurfaceCard({
  icon: Icon,
  title,
  body,
  href,
}: {
  icon: typeof Bot
  title: string
  body: string
  href: string
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") || href.startsWith("/api") || href.includes(".json") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className="group rounded-lg border border-white/12 bg-neutral-950/90 p-5 shadow-[0_18px_54px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:border-orange-500/35 hover:bg-neutral-950"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-orange-500/25 bg-orange-500/10">
          <Icon className="h-5 w-5 text-orange-300" />
        </div>
        <ExternalLink className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-orange-300" />
      </div>
      <h2 className="mt-5 text-lg font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-400">{body}</p>
    </a>
  )
}

function ProofLink({ href, label }: { href: string; label: string }) {
  const external = href.startsWith("http")
  return (
    <a
      href={href}
      target={external || href.startsWith("/api") || href.includes(".json") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-md border border-orange-500/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-orange-300 transition hover:border-orange-500/50 hover:bg-orange-500/10"
    >
      {label}
      {external || href.startsWith("/api") || href.includes(".json") ? (
        <ExternalLink className="h-3 w-3" />
      ) : (
        <ArrowRight className="h-3 w-3" />
      )}
    </a>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/65 px-3 py-3">
      <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{label}</div>
      <div className="mt-1 truncate font-mono text-lg font-semibold text-orange-100">{value}</div>
    </div>
  )
}

function ProofExplorerJsonLd({ data, canonical }: { data: ProofExplorerResponse | null; canonical: string }) {
  const locale = useLocale()
  const tr = useTranslations("developerTools.proofs")
  const ld = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: tr("ergoAgentEconomyProofExplorer"),
    description:
      tr("machineReadableProofExplorerForErgoTestnetAgent"),
    inLanguage: Intl.getCanonicalLocales(locale)[0],
    url: canonical,
    distribution: {
      "@type": "DataDownload",
      encodingFormat: "application/json",
      contentUrl: "https://www.ergoblockchain.org/api/agent-economy/proofs",
    },
    measurementTechnique: tr("publicAPIProbesAndReceiptBundleInspection"),
    dateModified: data?.generated_at,
  }

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
    />
  )
}

function shortId(id: string) {
  return id.length > 20 ? `${id.slice(0, 10)}...${id.slice(-8)}` : id
}
