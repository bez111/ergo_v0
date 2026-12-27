#!/usr/bin/env node

const base = (process.env.BASE_URL || "http://localhost:3001").replace(/\/$/, "")
const timeoutMs = Number(process.env.ROUTE_SMOKE_TIMEOUT_MS || 90_000)
const isLocalBase = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::|$)/.test(base)
const includeDeepDocs =
  process.env.ROUTE_SMOKE_INCLUDE_DEEP_DOCS === "true" ||
  (!isLocalBase && process.env.ROUTE_SMOKE_INCLUDE_DEEP_DOCS !== "false")

const okRoutes = [
  "/",
  "/sitemap.xml",
  "/sitemaps/sitemap-pages.xml",
  "/.well-known/agent-economy.json",
  "/.well-known/ergo-connect.json",
  "/.well-known/accord",
  "/agents/publish",
  "/agents/reputation",
  "/jobs",
  "/jobs/accept",
  "/jobs/quote",
  "/agent-economy",
  "/agent-economy/live",
  "/build/quickstart",
  "/agent-economy/launch-kit",
  "/agent-economy/proofs",
  "/agent-economy/status",
  "/agent-economy/architecture",
  "/agent-economy/discovery.schema.v0.json",
  "/agent-economy/roadmap.schema.v0.json",
  "/agent-economy/agent-reputation.schema.v0.json",
  "/agent-economy/agent-service-publish.schema.v0.json",
  "/agent-economy/agent-job-acceptance.schema.v0.json",
  "/agent-economy/agent-job-quote.schema.v0.json",
  "/agent-economy/developer-launch-kit.schema.v0.json",
  "/agent-economy/ergo-connect.schema.v0.json",
  "/agent-economy/openapi.v0.json",
  "/agent-economy/release-watchlist.v0.json",
  "/agent-economy/release-watchlist.schema.v0.json",
  "/agent-economy/current-release.schema.v0.json",
  "/agent-economy/release-attestation-2026-05-23.v0.json",
  "/agent-economy/release-attestation.schema.v0.json",
  "/agent-economy/review-pack",
  "/agent-economy/wallet-agent-policy.schema.v0.json",
  "/agent-economy/wallet-agent-policy-check.schema.v0.json",
  "/agent-economy/wallet-agent-policy.profile.template.json",
  "/agent-economy/sage-widget",
  "/agent-economy/trust",
  "/agent-economy/wallet-agent",
  "/agent-economy/wallet-agent-reference-flow.v0.json",
  "/api/agent-economy/discovery",
  "/api/agent-economy/launch-kit",
  "/api/agent-economy/proofs",
  "/api/agent-economy/roadmap",
  "/api/agents/publish",
  "/api/agents/reputation",
  "/api/jobs/accept",
  "/api/jobs/quote",
  "/api/agent-economy/release/current",
  "/api/agent-economy/wallet-agent/policy-check",
  "/api/agent-economy/wallet-agent/reference-flow",
  "/api/dev/services",
  "/api/dev/tools",
  "/blog/state-of-agent-payments-2026",
  "/build",
  "/build/agent-payments/quickstart",
  "/build/agent-payments/policy-playground",
  "/build/agent-payments/wallet-agent-runner",
  "/build/ergo-connect",
  "/build/services",
  "/build/playground",
  "/patterns",
  "/patterns/ergo-amm-liquidity-pool",
  "/playbooks/build-defi-on-ergo",
  "/compare/ergo-vs-vc-chains",
  "/ecosystem/spectrum-finance",
  "/infographics/ergo-storage-rent-preventing-blockchain-bloat-rewarding-miners",
  "/learn/glossary/eutxo",
  "/docs/developers/cryptographic-primitives",
  "/docs/developers/data-model-apis",
  "/docs/developers/ergoscript-languages",
  "/technology/nipopows",
  "/start",
  "/use/defi",
]

const deepDocsRoutes = [
  "/docs/developers/tooling/mosaik/simple-ui",
  "/docs/ecosystem/financial/defi/duckpools",
  "/docs/ecosystem/financial/defi/sigmafi",
]

const redirectRoutes = new Map([
  ["/compare/ergo-vs-vc-chain", "/compare/ergo-vs-vc-chains"],
  ["/blog/assurance-contracts", "/patterns/ergo-crowdfunding-assurance-contract"],
  ["/ecosystem/market", "/ergo-watch"],
  ["/miners-pools", "/miners"],
  ["/patterns/time-locked-contracts", "/patterns/ergo-block-height-time-lock"],
  ["/ru/ecosystem/market", "/ru/ergo-watch"],
  ["/docs/developers/infrastructure/fleet", "/docs/developers/tooling/frameworks/fleet"],
  ["/ru/docs/introduction/eutxo", "/docs/introduction/eutxo"],
  ["/docs/ecosystem/Community-Admin", "/docs/ecosystem/Standards/Community-Admin"],
  ["/questions/why-cant-ai-agents-use-stripe", "/blog/agents-cant-use-stripe"],
  ["/ru/questions/how-babel-fees-work-agents", "/ru/learn/glossary/babel-fees-agent"],
])

const missingRoutes = ["/no-such-page", "/ru/no-such-page", "/docs/no-such-page", "/ads.txt", "/index.html", "/no-such-file.txt/blog"]

const failures = []
const routesToCheck = includeDeepDocs ? [...okRoutes, ...deepDocsRoutes] : okRoutes

if (!includeDeepDocs) {
  console.log("skipping deep docs routes on local dev base; set ROUTE_SMOKE_INCLUDE_DEEP_DOCS=true for full route smoke")
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}

for (const route of routesToCheck) {
  let response
  let body = ""
  let fetchError = null

  try {
    response = await fetchWithTimeout(`${base}${route}`)
    body = await response.text()
  } catch (error) {
    fetchError = error instanceof Error ? error.message : String(error)
  }

  // Next.js puts its own "not found" page into the scripts of every page.
  const lower = body.replace(/<script\b[\s\S]*?<\/script>/gi, "").toLowerCase()
  const badBody =
    lower.includes("internal server error") ||
    lower.includes("application error") ||
    lower.includes("this page could not be found")

  if (!response || response.status !== 200 || badBody || fetchError) {
    failures.push({ route, status: response?.status ?? 0, badBody, error: fetchError })
  }
  console.log(`${response?.status ?? 0} ${route}${fetchError ? ` (${fetchError})` : ""}`)
}

for (const [route, target] of redirectRoutes) {
  let response
  let fetchError = null

  try {
    response = await fetchWithTimeout(`${base}${route}`, { redirect: "manual" })
  } catch (error) {
    fetchError = error instanceof Error ? error.message : String(error)
  }

  const location = response?.headers.get("location") || ""
  const locationPath = location.startsWith("http") ? new URL(location).pathname : location

  if (!response || response.status !== 308 || locationPath !== target || fetchError) {
    failures.push({ route, expected: target, status: response?.status ?? 0, location, error: fetchError })
  }
  console.log(`${response?.status ?? 0} ${route} -> ${locationPath}${fetchError ? ` (${fetchError})` : ""}`)
}

for (const route of missingRoutes) {
  let response
  let fetchError = null

  try {
    response = await fetchWithTimeout(`${base}${route}`)
  } catch (error) {
    fetchError = error instanceof Error ? error.message : String(error)
  }

  if (response?.status !== 404) {
    failures.push({ route, expected: 404, status: response?.status ?? 0, error: fetchError })
  }
  console.log(`${response?.status ?? 0} ${route}${fetchError ? ` (${fetchError})` : ""}`)
}

if (failures.length > 0) {
  console.error(JSON.stringify({ failures }, null, 2))
  process.exit(1)
}

console.log("route smoke clean")
