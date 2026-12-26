import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const failures = []

function readText(path) {
  return readFileSync(join(root, path), "utf8")
}

function readJson(path) {
  return JSON.parse(readText(path))
}

function assert(condition, message) {
  if (!condition) failures.push(message)
}

function assertExists(path) {
  assert(existsSync(join(root, path)), `${path} is missing`)
}

function blockerState(source, id) {
  const pattern = new RegExp(
    `id:\\s*"${id}"[\\s\\S]*?state:\\s*"(open|pending|closed)"`,
    "m",
  )
  return source.match(pattern)?.[1] ?? null
}

function assertStatus(path, expected) {
  const json = readJson(path)
  assert(
    json.status === expected,
    `${path} status expected ${expected}, got ${json.status ?? "missing"}`,
  )
  return json
}

const paths = [
  "public/agent-economy/audit-manifest.v0.json",
  "public/agent-economy/audit-scope-manifest.v0.json",
  "public/agent-economy/script-identity-manifest.v0.json",
  "public/agent-economy/signer-ops-evidence.v0.json",
  "public/agent-economy/external-audit-review.manifest.template.json",
  "public/agent-economy/external-audit-review.schema.v0.json",
  "public/agent-economy/mainnet-script-identity.manifest.template.json",
  "public/agent-economy/mainnet-script-identity.schema.v0.json",
  "public/.well-known/agent-economy.json",
  "public/.well-known/accord",
  "public/agent-economy/discovery.schema.v0.json",
  "public/agent-economy/openapi.v0.json",
  "public/agent-economy/roadmap.schema.v0.json",
  "public/agent-economy/developer-launch-kit.schema.v0.json",
  "public/agent-economy/proof-explorer.schema.v0.json",
  "public/agent-economy/current-release.schema.v0.json",
  "public/agent-economy/release-watchlist.v0.json",
  "public/agent-economy/release-watchlist.schema.v0.json",
  "public/agent-economy/release-attestation-2026-05-23.v0.json",
  "public/agent-economy/release-attestation.schema.v0.json",
  "public/agent-economy/wallet-agent-policy.schema.v0.json",
  "public/agent-economy/wallet-agent-policy-check.schema.v0.json",
  "public/agent-economy/wallet-agent-policy.profile.template.json",
  "public/agent-economy/wallet-agent-reference-flow.v0.json",
  "src/app/[locale]/build/agent-payments/policy-playground/page.tsx",
  "src/app/[locale]/build/agent-payments/policy-playground/PolicyPlaygroundClient.tsx",
  "src/app/[locale]/build/agent-payments/wallet-agent-runner/page.tsx",
  "src/app/[locale]/agent-economy/start/page.tsx",
  "src/app/[locale]/agent-economy/roadmap/page.tsx",
  "src/app/[locale]/agent-economy/launch-kit/page.tsx",
  "src/app/[locale]/agent-economy/proofs/page.tsx",
  "src/app/[locale]/agent-economy/proofs/ProofExplorerClient.tsx",
  "src/app/[locale]/agent-economy/review-pack/page.tsx",
  "src/app/[locale]/agent-economy/wallet-agent/page.tsx",
  "src/app/api/agent-economy/discovery/route.ts",
  "src/app/api/agent-economy/launch-kit/route.ts",
  "src/app/api/agent-economy/roadmap/route.ts",
  "src/app/api/agent-economy/proofs/route.ts",
  "src/app/api/agent-economy/release/current/route.ts",
  "src/app/api/agent-economy/review-pack/route.ts",
  "src/app/api/agent-economy/wallet-agent/route.ts",
  "src/app/api/agent-economy/wallet-agent/policy-check/route.ts",
  "src/app/api/agent-economy/wallet-agent/reference-flow/route.ts",
  "src/app/sitemap.xml/route.ts",
  "src/app/sitemaps/sitemap-pages.xml/route.ts",
  "src/lib/agent-economy/review-pack.ts",
  "src/lib/agent-economy/developer-launch-kit.ts",
  "src/lib/agent-economy/wallet-agent.ts",
  "src/lib/agent-economy/wallet-agent-policy.ts",
  "src/lib/agent-economy/wallet-agent-reference-flow.ts",
  "docs/audit-review-pack.md",
  "docs/agent-economy-reviewer-handoff.md",
  "docs/mcp-endpoint-runbook.md",
  "src/content/blog/ergo-live-proof-surface-agent-economy.md",
  "src/lib/agent-economy/mainnet-gate.ts",
]

paths.forEach(assertExists)

const auditManifest = assertStatus(
  "public/agent-economy/audit-manifest.v0.json",
  "draft",
)
assertStatus("public/agent-economy/audit-scope-manifest.v0.json", "draft_scope_not_audit_report")
assertStatus("public/agent-economy/script-identity-manifest.v0.json", "draft_testnet_observed_identity")
assertStatus("public/agent-economy/signer-ops-evidence.v0.json", "testnet_operational")
assertStatus(
  "public/agent-economy/external-audit-review.manifest.template.json",
  "template_external_review_pending",
)
assertStatus(
  "public/agent-economy/mainnet-script-identity.manifest.template.json",
  "template_mainnet_identity_pending",
)
assertStatus(
  "public/agent-economy/release-watchlist.v0.json",
  "testnet_release_watchlist_not_audit_report",
)
assertStatus(
  "public/agent-economy/release-attestation-2026-05-23.v0.json",
  "testnet_release_attestation_not_audit_report",
)

assert(
  auditManifest.artifacts?.audit_report === null,
  "audit report must remain null until an external review is published",
)
assert(
  auditManifest.artifacts?.mainnet_script_identity === null,
  "mainnet script identity must remain null until audit-bound identity is published",
)
assert(
  auditManifest.artifacts?.external_audit_review_template?.includes(
    "external-audit-review.manifest.template.json",
  ),
  "audit manifest must link the external review template",
)
assert(
  auditManifest.artifacts?.external_audit_review_schema?.includes(
    "external-audit-review.schema.v0.json",
  ),
  "audit manifest must link the external review schema",
)
assert(
  auditManifest.artifacts?.mainnet_script_identity_template?.includes(
    "mainnet-script-identity.manifest.template.json",
  ),
  "audit manifest must link the mainnet script identity template",
)
assert(
  auditManifest.artifacts?.mainnet_script_identity_schema?.includes(
    "mainnet-script-identity.schema.v0.json",
  ),
  "audit manifest must link the mainnet script identity schema",
)
assert(
  auditManifest.artifacts?.review_pack?.includes("/agent-economy/review-pack"),
  "audit manifest must link the human review pack",
)
assert(
  auditManifest.artifacts?.review_pack_api?.includes("/api/agent-economy/review-pack"),
  "audit manifest must link the machine-readable review pack",
)
assert(
  auditManifest.artifacts?.agent_economy_start?.includes("/agent-economy/start"),
  "audit manifest must link the Agent Economy start page",
)
assert(
  auditManifest.artifacts?.agent_economy_roadmap?.includes("/agent-economy/roadmap"),
  "audit manifest must link the Agent Economy roadmap",
)
assert(
  auditManifest.artifacts?.agent_economy_roadmap_api?.includes("/api/agent-economy/roadmap"),
  "audit manifest must link the Agent Economy roadmap API",
)
assert(
  auditManifest.artifacts?.agent_economy_roadmap_schema?.includes("/agent-economy/roadmap.schema.v0.json"),
  "audit manifest must link the Agent Economy roadmap schema",
)
assert(
  auditManifest.artifacts?.developer_launch_kit?.includes("/agent-economy/launch-kit"),
  "audit manifest must link the developer launch kit",
)
assert(
  auditManifest.artifacts?.developer_launch_kit_api?.includes("/api/agent-economy/launch-kit"),
  "audit manifest must link the machine-readable developer launch kit",
)
assert(
  auditManifest.artifacts?.developer_launch_kit_schema?.includes(
    "/agent-economy/developer-launch-kit.schema.v0.json",
  ),
  "audit manifest must link the developer launch kit schema",
)
assert(
  auditManifest.artifacts?.developer_services_api?.includes("/api/dev/services"),
  "audit manifest must link the developer services API",
)
assert(
  auditManifest.artifacts?.developer_tools_api?.includes("/api/dev/tools"),
  "audit manifest must link the developer tools API",
)
assert(
  auditManifest.artifacts?.agent_economy_discovery?.includes("/.well-known/agent-economy.json"),
  "audit manifest must link the Agent Economy discovery descriptor",
)
assert(
  auditManifest.artifacts?.agent_economy_discovery_api?.includes("/api/agent-economy/discovery"),
  "audit manifest must link the Agent Economy discovery API",
)
assert(
  auditManifest.artifacts?.agent_economy_discovery_schema?.includes("/agent-economy/discovery.schema.v0.json"),
  "audit manifest must link the Agent Economy discovery schema",
)
assert(
  auditManifest.artifacts?.accord_provider_descriptor?.includes("/.well-known/accord"),
  "audit manifest must link the Sage Accord provider descriptor",
)
assert(
  auditManifest.artifacts?.agent_economy_openapi?.includes("/agent-economy/openapi.v0.json"),
  "audit manifest must link the Agent Economy OpenAPI manifest",
)
assert(
  auditManifest.artifacts?.proof_explorer?.includes("/agent-economy/proofs"),
  "audit manifest must link the proof explorer",
)
assert(
  auditManifest.artifacts?.proof_explorer_api?.includes("/api/agent-economy/proofs"),
  "audit manifest must link the proof explorer API",
)
assert(
  auditManifest.artifacts?.proof_explorer_schema?.includes("/agent-economy/proof-explorer.schema.v0.json"),
  "audit manifest must link the proof explorer schema",
)
assert(
  auditManifest.artifacts?.release_watchlist?.includes(
    "/agent-economy/release-watchlist.v0.json",
  ),
  "audit manifest must link the release watchlist",
)
assert(
  auditManifest.artifacts?.release_watchlist_schema?.includes(
    "/agent-economy/release-watchlist.schema.v0.json",
  ),
  "audit manifest must link the release watchlist schema",
)
assert(
  auditManifest.artifacts?.current_release_api?.includes(
    "/api/agent-economy/release/current",
  ),
  "audit manifest must link the current release API",
)
assert(
  auditManifest.artifacts?.current_release_schema?.includes(
    "/agent-economy/current-release.schema.v0.json",
  ),
  "audit manifest must link the current release schema",
)
assert(
  auditManifest.artifacts?.release_attestation_2026_05_23?.includes(
    "/agent-economy/release-attestation-2026-05-23.v0.json",
  ),
  "audit manifest must link the 2026-05-23 release attestation",
)
assert(
  auditManifest.artifacts?.release_attestation_schema?.includes(
    "/agent-economy/release-attestation.schema.v0.json",
  ),
  "audit manifest must link the release attestation schema",
)
assert(
  auditManifest.artifacts?.wallet_agent_policy_check_schema?.includes(
    "/agent-economy/wallet-agent-policy-check.schema.v0.json",
  ),
  "audit manifest must link the wallet-agent policy-check schema",
)
assert(
  auditManifest.artifacts?.mcp_endpoint_runbook?.includes("docs/mcp-endpoint-runbook.md"),
  "audit manifest must link the MCP endpoint runbook",
)

const reviewPackSource = readText("src/lib/agent-economy/review-pack.ts")
for (const required of [
  "ready_for_external_review_not_audit_report",
  "forbidden_language",
  "reviewer_checklist",
  "acceptance_workflow",
  "template_files_are_not_sufficient",
  "external-audit-review.schema.v0.json",
  "mainnet-script-identity.schema.v0.json",
  "wallet_agent_safety_spec",
  "wallet_agent_policy_schema",
  "wallet_agent_policy_check_api",
  "wallet_agent_reference_flow_api",
  "wallet_agent_policy_playground",
  "developer_launch_kit",
  "developer_launch_kit_schema",
  "developer_services_api",
  "developer_tools_api",
  "current_release_api",
  "current_release_schema",
  "release_watchlist",
  "release_watchlist_schema",
  "release_attestation_2026_05_23",
  "release_attestation_schema",
  "agent_economy_start",
  "agent_economy_roadmap",
  "agent_economy_roadmap_api",
  "agent_economy_roadmap_schema",
  "proof_explorer",
  "proof_explorer_api",
  "mcp_endpoint_runbook",
]) {
  assert(reviewPackSource.includes(required), `review pack source is missing: ${required}`)
}

// Interface texts of the developer tools live in the message files.
const developerToolTexts = readText("messages/en/developer-tools.json")
const proofExplorerClientSource = readText("src/app/[locale]/agent-economy/proofs/ProofExplorerClient.tsx") + developerToolTexts
for (const required of [
  "Verify this yourself",
  "verify_steps",
  "curl -sS https://www.ergoblockchain.org/api/agent-economy/proofs",
  "curl -sS https://mcp.ergoblockchain.org/health",
  "/api/agent-economy/discovery",
  "/agent-economy/openapi.v0.json",
  "proof-explorer.schema.v0.json",
]) {
  assert(proofExplorerClientSource.includes(required), `proof explorer client is missing: ${required}`)
}

const proofExplorerApiSource = readText("src/app/api/agent-economy/proofs/route.ts")
for (const required of [
  "verify_steps",
  "buildVerifySteps",
  "schema: PROOF_EXPLORER_SCHEMA_URL",
  "ConformanceReceiptResolution",
  "Referenced receipt API",
  "passed_but_receipt_unreadable",
  "curl -sS https://www.ergoblockchain.org/api/agent-economy/proofs",
  "curl -sS https://mcp.ergoblockchain.org/health",
]) {
  assert(proofExplorerApiSource.includes(required), `proof explorer API is missing: ${required}`)
}

const liveStatusSource = readText("src/app/api/agent-economy/live/route.ts")
for (const required of [
  "conformanceEvidencePassed",
  "conformanceReceiptResolved",
  "accord_conformance_receipt_resolved",
  "conformance-receipt-resolution",
]) {
  assert(liveStatusSource.includes(required), `agent economy live status is missing: ${required}`)
}

const mcpRunbookSource = readText("docs/mcp-endpoint-runbook.md")
for (const required of [
  "https://mcp.ergoblockchain.org/health",
  "https://mcp.ergoblockchain.org/mcp",
  "dig +short mcp.ergoblockchain.org",
  "Streamable HTTP",
  "Do not expose wallet seed phrases",
]) {
  assert(mcpRunbookSource.includes(required), `MCP endpoint runbook is missing: ${required}`)
}

const sitemapPagesSource = readText("src/app/sitemaps/sitemap-pages.xml/route.ts")
const sitemapImagesSource = readText("src/app/sitemaps/sitemap-images.xml/route.ts")
const sitemapIndexSource = readText("src/app/sitemap.xml/route.ts")
const searchIndexSource = readText("src/app/api/search-index/route.ts")
for (const required of [
  "sitemapindex",
  "/sitemaps/sitemap-pages.xml",
  "/sitemaps/sitemap-blog.xml",
  "/sitemaps/sitemap-ecosystem.xml",
  "/sitemaps/sitemap-technology.xml",
  "/sitemaps/sitemap-use-cases.xml",
  "/sitemaps/sitemap-compare.xml",
  "/sitemaps/sitemap-playbooks.xml",
  "/sitemaps/sitemap-glossary.xml",
  "/sitemaps/sitemap-infographics.xml",
  "/sitemaps/sitemap-questions.xml",
  "/sitemaps/sitemap-topics.xml",
  "/sitemaps/sitemap-images.xml",
  "/news-sitemap.xml",
]) {
  assert(sitemapIndexSource.includes(required), `sitemap index is missing: ${required}`)
}

for (const required of [
  "'/agent-economy'",
  "'/agent-economy/start'",
  "'/agent-economy/live'",
  "'/agent-economy/launch-kit'",
  "'/agent-economy/proofs'",
  "'/agent-economy/roadmap'",
  "'/ergo-watch'",
  "'/agent-economy/trust'",
  "'/agent-economy/review-pack'",
  "'/agent-economy/wallet-agent'",
  "'/agent-economy/sage-widget'",
  "'/build'",
  "'/build/playground'",
  "'/build/agent-payments'",
  "'/build/agent-payments/quickstart'",
  "'/build/agent-payments/policy-playground'",
  "'/build/agent-payments/wallet-agent-runner'",
  "'/build/services'",
]) {
  assert(sitemapPagesSource.includes(required), `sitemap-pages is missing: ${required}`)
}
assert(!sitemapPagesSource.includes("'/agent-economy/metrics'"), "sitemap must list the /ergo-watch canonical, not its metrics redirect")

for (const required of [
  "pageUrl: '/agent-economy/start'",
  "pageUrl: '/agent-economy/live'",
  "pageUrl: '/agent-economy/launch-kit'",
  "pageUrl: '/agent-economy/proofs'",
  "pageUrl: '/agent-economy/roadmap'",
]) {
  assert(sitemapImagesSource.includes(required), `sitemap-images is missing: ${required}`)
}

for (const required of [
  "id: 'agent-economy-start'",
  "id: 'agent-economy-live'",
  "id: 'agent-economy-launch-kit'",
  "id: 'agent-economy-proof-explorer'",
  "id: 'agent-economy-roadmap'",
  "discovery descriptor",
  "OpenAPI",
  "Proof Explorer",
]) {
  assert(searchIndexSource.includes(required), `search index is missing: ${required}`)
}

for (const forbidden of [
  "'/api/agent-economy/release/current'",
  "'/agent-economy/release-watchlist.v0.json'",
  "'/agent-economy/current-release.schema.v0.json'",
  "'/agent-economy/release-attestation-2026-05-23.v0.json'",
]) {
  assert(
    !sitemapPagesSource.includes(forbidden),
    `sitemap-pages should not include machine artifact: ${forbidden}`,
  )
}

const launchKitSource = readText("src/lib/agent-economy/developer-launch-kit.ts")
const launchKitPageSource = readText("src/app/[locale]/agent-economy/launch-kit/page.tsx")
const startPageSource = readText("src/app/[locale]/agent-economy/start/page.tsx")
for (const required of [
  "ergo.agent_economy.developer_launch_kit.v0",
  "five_minute_path",
  "api_recipes",
  "developer-launch-kit.schema.v0.json",
  "agent-economy/start",
  "agent-economy/roadmap",
  "api/agent-economy/roadmap",
  "roadmap.schema.v0.json",
  "api/agent-economy/release/current",
  "api/agent-economy/proofs",
  ".well-known/agent-economy.json",
  "api/agent-economy/discovery",
  "api/dev/services",
  "api/dev/tools",
  "openapi.v0.json",
  ".well-known/accord",
  "discovery.schema.v0.json",
  "proof_explorer",
  "release-watchlist.v0.json",
  "release-attestation-2026-05-23.v0.json",
  "policy-playground",
  "@ergoblockchain/sage-widget",
  "Mainnet remains audit-gated",
  "Do not expose seed phrases",
]) {
  assert(launchKitSource.includes(required), `developer launch kit is missing: ${required}`)
}

for (const required of [
  "/api/agent-economy/discovery",
  "/agent-economy/openapi.v0.json",
  "/agent-economy/roadmap",
]) {
  assert(launchKitPageSource.includes(required), `launch kit page is missing: ${required}`)
}

for (const required of [
  "/api/agent-economy/discovery",
  "/agent-economy/openapi.v0.json",
  "/api/agent-economy/proofs",
  "/agent-economy/launch-kit",
  "/agent-economy/roadmap",
]) {
  assert(startPageSource.includes(required), `agent economy start page is missing: ${required}`)
}

const launchKitSchema = readJson("public/agent-economy/developer-launch-kit.schema.v0.json")
assert(
  launchKitSchema.properties?.type?.const === "ergo.agent_economy.developer_launch_kit.v0",
  "developer launch kit schema must bind the launch kit type",
)
assert(
  launchKitSchema.properties?.entrypoints?.required?.includes("schema"),
  "developer launch kit schema must require a schema entrypoint",
)
assert(
  launchKitSchema.properties?.entrypoints?.required?.includes("start_page"),
  "developer launch kit schema must require the start page entrypoint",
)
assert(
  launchKitSchema.properties?.entrypoints?.required?.includes("roadmap") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("roadmap_api") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("roadmap_schema"),
  "developer launch kit schema must require roadmap entrypoints",
)
assert(
  launchKitSchema.properties?.entrypoints?.required?.includes("developer_services_api") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("developer_tools_api"),
  "developer launch kit schema must require developer services API entrypoints",
)
assert(
    launchKitSchema.properties?.entrypoints?.required?.includes("proof_explorer") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("proof_explorer_api") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("proof_explorer_schema"),
  "developer launch kit schema must include proof explorer entrypoints",
)
assert(
    launchKitSchema.properties?.entrypoints?.required?.includes("discovery") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("discovery_api") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("discovery_schema") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("accord_provider_descriptor") &&
    launchKitSchema.properties?.entrypoints?.required?.includes("openapi"),
  "developer launch kit schema must include discovery entrypoints",
)
assert(
  launchKitSchema.properties?.open_gates?.minItems === 2,
  "developer launch kit schema must preserve the two audit-gated next steps",
)

const releaseWatchlist = readJson("public/agent-economy/release-watchlist.v0.json")
assert(
  releaseWatchlist.type === "ergo.agent_economy.release_watchlist.v0",
  "release watchlist must bind the watchlist type",
)
assert(
  releaseWatchlist.mainnet_gate_invariants?.status === "closed",
  "release watchlist must keep the mainnet gate invariant closed",
)
assert(
  releaseWatchlist.mainnet_gate_invariants?.completed === 4 &&
    releaseWatchlist.mainnet_gate_invariants?.pending === 2,
  "release watchlist must preserve 4 completed and 2 pending gates",
)
assert(
  releaseWatchlist.mainnet_gate_invariants?.mainnet_ready === false,
  "release watchlist must require mainnet_ready false",
)
assert(
  releaseWatchlist.security_baseline?.dependency_overrides?.qs === "^6.15.2",
  "release watchlist must record the qs security override",
)
assert(
    releaseWatchlist.watch_targets?.some((target) => target.id === "mcp-health") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "sage-full-receipt" && target.expect_json?.["summary.conformance_receipt_resolved"] === true) &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-start") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-proof-explorer") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-roadmap") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "proof-explorer-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "proof-explorer-schema") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-roadmap-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-roadmap-schema") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-economy-discovery") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-economy-discovery-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-economy-discovery-schema") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "agent-economy-openapi") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "developer-services-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "developer-tools-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "accord-provider-descriptor") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "mainnet-gate-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "current-release-api") &&
    releaseWatchlist.watch_targets?.some((target) => target.id === "release-attestation"),
  "release watchlist must cover MCP, Sage receipt, discovery, current release, mainnet gate, and release attestation targets",
)

const proofExplorerWatchTarget = releaseWatchlist.watch_targets?.find((target) => target.id === "proof-explorer-api")
assert(
  proofExplorerWatchTarget?.expect_json?.["verify_steps.0.id"] === "proof-board" &&
    proofExplorerWatchTarget?.expect_json?.["surfaces.schema"]?.includes("proof-explorer.schema.v0.json") &&
    proofExplorerWatchTarget?.expect_json?.["summary.conformance_receipt_resolved"] === true,
  "release watchlist must verify proof explorer schema, verify_steps, and conformance receipt resolution",
)
const liveStatusWatchTarget = releaseWatchlist.watch_targets?.find((target) => target.id === "live-status-api")
assert(
  liveStatusWatchTarget?.expect_json?.["summary.accord_conformance_receipt_resolved"] === true,
  "release watchlist must verify live status conformance receipt resolution",
)
const discoveryWatchTarget = releaseWatchlist.watch_targets?.find((target) => target.id === "agent-economy-discovery-api")
assert(
  discoveryWatchTarget?.expect_json?.["surfaces.discovery_api"] === "https://www.ergoblockchain.org/api/agent-economy/discovery" &&
    discoveryWatchTarget?.expect_json?.["surfaces.roadmap_api"] === "https://www.ergoblockchain.org/api/agent-economy/roadmap" &&
    discoveryWatchTarget?.expect_json?.["surfaces.dev_services_api"] === "https://www.ergoblockchain.org/api/dev/services" &&
    discoveryWatchTarget?.expect_json?.["surfaces.dev_tools_api"] === "https://www.ergoblockchain.org/api/dev/tools" &&
    discoveryWatchTarget?.expect_json?.["verification.post_deploy_watch.command"] === "npm run watch:agent-economy",
  "release watchlist must verify Agent Economy discovery API",
)
const openApiWatchTarget = releaseWatchlist.watch_targets?.find((target) => target.id === "agent-economy-openapi")
assert(
  openApiWatchTarget?.expect_json?.["openapi"] === "3.1.0" &&
    openApiWatchTarget?.expect_json?.["x-ergo-posture.mainnet_ready"] === false &&
    openApiWatchTarget?.expect_json?.["paths./api/agent-economy/proofs.get.operationId"] === "getAgentEconomyProofs" &&
    openApiWatchTarget?.expect_json?.["paths./api/agent-economy/roadmap.get.operationId"] === "getAgentEconomyRoadmap" &&
    openApiWatchTarget?.expect_json?.["paths./api/dev/services.get.operationId"] === "getDeveloperServicesIndex" &&
    openApiWatchTarget?.expect_json?.["paths./api/dev/tools.post.operationId"] === "runDeveloperTool" &&
    openApiWatchTarget?.expect_json?.["paths./api/sage/quote.post.operationId"] === "createSageQuote" &&
    openApiWatchTarget?.expect_json?.["paths./api/sage/chat.post.operationId"] === "chatWithSage" &&
    openApiWatchTarget?.expect_json?.["paths./api/sage/verify-payment.post.operationId"] === "verifySagePayment",
  "release watchlist must verify Agent Economy OpenAPI manifest",
)
assert(
  releaseWatchlist.deployment_fields_to_record?.includes("Sage proof reconciliation result"),
  "release watchlist must require recording Sage proof reconciliation result",
)
const postDeployWatchSource = readText("scripts/post-deploy-watch.mjs")
assert(
  postDeployWatchSource.includes("Array.isArray(value)") &&
    postDeployWatchSource.includes("Number(segment)"),
  "post-deploy watch must support array indexes in expect_json paths",
)

const proofExplorerSchema = readJson("public/agent-economy/proof-explorer.schema.v0.json")
assert(
  proofExplorerSchema.properties?.type?.const === "ergo.agent_economy.proof_explorer.v0",
  "proof explorer schema must bind the proof explorer type",
)
assert(
  proofExplorerSchema.properties?.posture?.properties?.mainnet_ready?.const === false,
  "proof explorer schema must keep mainnet_ready false",
)
assert(
  proofExplorerSchema.required?.includes("verify_steps"),
  "proof explorer schema must require verify_steps",
)
assert(
  proofExplorerSchema.properties?.summary?.required?.includes("conformance_receipt_resolved"),
  "proof explorer schema must require conformance_receipt_resolved in summary",
)
assert(
  proofExplorerSchema.properties?.verify_steps?.minItems >= 4,
  "proof explorer schema must require at least four verify steps",
)

const roadmapSchema = readJson("public/agent-economy/roadmap.schema.v0.json")
assert(
  roadmapSchema.properties?.type?.const === "ergo.agent_economy.roadmap.v0",
  "roadmap schema must bind the roadmap type",
)
assert(
  roadmapSchema.properties?.posture?.properties?.mainnet_ready?.const === false,
  "roadmap schema must keep mainnet_ready false",
)
assert(
  roadmapSchema.properties?.phases?.minItems >= 4,
  "roadmap schema must require live/next/gated/later phases",
)
const roadmapSource = readText("src/lib/agent-economy/roadmap.ts")
for (const required of [
  "ergo.agent_economy.roadmap.v0",
  "build_next",
  "trust_gated",
  "external_review_and_audit_bound_mainnet_script_identity_required",
  "agentEconomyMainnetGate",
]) {
  assert(roadmapSource.includes(required), `roadmap source is missing: ${required}`)
}
const roadmapApiSource = readText("src/app/api/agent-economy/roadmap/route.ts")
assert(
  roadmapApiSource.includes("roadmap.schema.v0.json") &&
    roadmapApiSource.includes("agentEconomyRoadmap"),
  "roadmap API must return roadmap data with schema link",
)

const agentEconomyDiscovery = readJson("public/.well-known/agent-economy.json")
assert(
  agentEconomyDiscovery.type === "ergo.agent_economy.discovery.v0",
  "agent economy discovery descriptor must bind discovery type",
)
assert(
  agentEconomyDiscovery.posture?.mainnet_ready === false &&
    agentEconomyDiscovery.verification?.proof_reconciliation?.command === "npm run sage:proof-reconcile" &&
    agentEconomyDiscovery.verification?.post_deploy_watch?.command === "npm run watch:agent-economy",
  "agent economy discovery descriptor must expose proof reconciliation and keep mainnet closed",
)
assert(
  agentEconomyDiscovery.surfaces?.proof_explorer_api?.includes("/api/agent-economy/proofs") &&
    agentEconomyDiscovery.surfaces?.roadmap === "https://www.ergoblockchain.org/agent-economy/roadmap" &&
    agentEconomyDiscovery.surfaces?.roadmap_api === "https://www.ergoblockchain.org/api/agent-economy/roadmap" &&
    agentEconomyDiscovery.surfaces?.discovery_api === "https://www.ergoblockchain.org/api/agent-economy/discovery" &&
    agentEconomyDiscovery.surfaces?.launch_kit_api === "https://www.ergoblockchain.org/api/agent-economy/launch-kit" &&
    agentEconomyDiscovery.surfaces?.developer_launch_kit_api ===
      "https://www.ergoblockchain.org/api/agent-economy/launch-kit" &&
    agentEconomyDiscovery.surfaces?.dev_services_api === "https://www.ergoblockchain.org/api/dev/services" &&
    agentEconomyDiscovery.surfaces?.dev_tools_api === "https://www.ergoblockchain.org/api/dev/tools" &&
    agentEconomyDiscovery.surfaces?.openapi === "https://www.ergoblockchain.org/agent-economy/openapi.v0.json" &&
    (agentEconomyDiscovery.sage?.latest_full_receipt ?? agentEconomyDiscovery.sage?.archived_receipt)?.includes("/api/sage/receipt/") &&
    agentEconomyDiscovery.mcp?.streamable_http === "https://mcp.ergoblockchain.org/mcp",
  "agent economy discovery descriptor must link discovery API, roadmap API, launch kit API, dev tools APIs, proof API, latest receipt, and MCP endpoint",
)
const agentEconomyDiscoverySchema = readJson("public/agent-economy/discovery.schema.v0.json")
assert(
  agentEconomyDiscoverySchema.properties?.type?.const === "ergo.agent_economy.discovery.v0",
  "agent economy discovery schema must bind discovery type",
)
assert(
  agentEconomyDiscoverySchema.properties?.posture?.properties?.mainnet_ready?.const === false,
  "agent economy discovery schema must keep mainnet_ready false",
)
assert(
  agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("discovery_api"),
  "agent economy discovery schema must require discovery_api",
)
assert(
  agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("roadmap") &&
    agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("roadmap_api"),
  "agent economy discovery schema must require roadmap surfaces",
)
assert(
  agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("launch_kit_api") &&
    agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("developer_launch_kit_api"),
  "agent economy discovery schema must require launch kit API aliases",
)
assert(
  agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("dev_services_api") &&
    agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("dev_tools_api"),
  "agent economy discovery schema must require developer services APIs",
)
assert(
  agentEconomyDiscoverySchema.properties?.surfaces?.required?.includes("openapi"),
  "agent economy discovery schema must require openapi",
)
const discoveryApiSource = readText("src/app/api/agent-economy/discovery/route.ts")
assert(
  discoveryApiSource.includes("public/.well-known/agent-economy.json") &&
    discoveryApiSource.includes("discovery.schema.v0.json") &&
    discoveryApiSource.includes("s-maxage=300"),
  "Agent Economy discovery API must serve the well-known descriptor with schema link and cache headers",
)
const accordProviderDescriptor = readJson("public/.well-known/accord")
assert(
  accordProviderDescriptor.status === "awaiting_current_signed_testnet_evidence" &&
    accordProviderDescriptor.posture?.mainnet_ready === false &&
    accordProviderDescriptor.evidence?.conformance?.historical_level === "L1" &&
    accordProviderDescriptor.evidence?.conformance?.historical_status === "passed" &&
    accordProviderDescriptor.evidence?.conformance?.level === null &&
    accordProviderDescriptor.evidence?.latest_full_receipt_id === null,
  "Sage Accord provider descriptor must point to signed testnet L1 evidence without opening mainnet",
)
const agentEconomyOpenApi = readJson("public/agent-economy/openapi.v0.json")
assert(
  agentEconomyOpenApi.openapi === "3.1.0" &&
    agentEconomyOpenApi.info?.title === "Ergo Agent Economy Public API" &&
    agentEconomyOpenApi["x-ergo-posture"]?.mainnet_ready === false,
  "Agent Economy OpenAPI manifest must bind OpenAPI 3.1 and keep mainnet closed",
)
for (const required of [
  "/api/agent-economy/discovery",
  "/api/agent-economy/live",
  "/api/agent-economy/proofs",
  "/api/agent-economy/roadmap",
  "/api/agent-economy/launch-kit",
  "/api/dev/services",
  "/api/dev/tools",
  "/api/sage/quote",
  "/api/sage/chat",
  "/api/sage/verify-payment",
  "/api/sage/receipt/{id}",
]) {
  assert(agentEconomyOpenApi.paths?.[required], `Agent Economy OpenAPI manifest missing path: ${required}`)
}

const packageJson = readJson("package.json")
assert(
  packageJson.scripts?.["sage:proof-reconcile"] === "node scripts/sage-proof-reconcile.mjs",
  "package scripts must expose sage:proof-reconcile",
)
assert(
  packageJson.scripts?.["watch:agent-economy"]?.includes("watch:post-deploy") &&
    packageJson.scripts?.["watch:agent-economy"]?.includes("sage:proof-reconcile"),
  "package scripts must expose one-command Agent Economy post-deploy watch",
)
const sageProofReconcileSource = readText("scripts/sage-proof-reconcile.mjs")
for (const required of [
  "sage.proof_reconciliation.v0",
  "conformance_receipt_resolved",
  "BLOB_READ_WRITE_TOKEN",
  "full_receipt_bundle",
  "mainnet_ready remains false",
]) {
  assert(sageProofReconcileSource.includes(required), `sage proof reconcile script is missing: ${required}`)
}

const currentReleaseSchema = readJson("public/agent-economy/current-release.schema.v0.json")
assert(
  currentReleaseSchema.properties?.type?.const === "ergo.agent_economy.current_release.v0",
  "current release schema must bind the current release type",
)
const currentReleaseRoute = readText("src/app/api/agent-economy/release/current/route.ts")
for (const required of [
  "ergo.agent_economy.current_release.v0",
  "VERCEL_GIT_COMMIT_SHA",
  "VERCEL_URL",
  "runtime_release_status_not_audit_report",
  "mainnet_ready: false",
]) {
  assert(currentReleaseRoute.includes(required), `current release route is missing: ${required}`)
}

const mainnetGateRoute = readText("src/app/api/agent-economy/mainnet-gate/route.ts")
for (const required of [
  "mainnet_ready: false",
  "production_custody: false",
]) {
  assert(mainnetGateRoute.includes(required), `mainnet gate route is missing: ${required}`)
}

const releaseAttestation = readJson("public/agent-economy/release-attestation-2026-05-23.v0.json")
assert(
  releaseAttestation.type === "ergo.agent_economy.release_attestation.v0",
  "release attestation must bind the attestation type",
)
assert(
  releaseAttestation.release?.site_commit === "6241b881b13e",
  "release attestation must pin the reviewed site commit",
)
assert(
  releaseAttestation.release?.vercel_deployment_id === "dpl_49NfUCVbjjLg5a4Tkeg2p2pxXToe",
  "release attestation must pin the Vercel deployment id",
)
assert(
  releaseAttestation.security?.npm_audit?.known_vulnerabilities === 0,
  "release attestation must record a clean npm audit",
)
assert(
  releaseAttestation.mainnet_gate?.status === "closed" &&
    releaseAttestation.mainnet_gate?.mainnet_ready === false,
  "release attestation must keep mainnet gate closed",
)
assert(
  releaseAttestation.artifact_hashes?.package_lock_sha256 ===
    "9e28f7eff249448c4a6420cce93a0fc9b2d55d910c994d8537851ff8351df8cb",
  "release attestation must pin the package-lock hash",
)

const walletAgentSource = readText("src/lib/agent-economy/wallet-agent.ts")
for (const required of [
  "draft_testnet_safety_spec",
  "local_user_or_wallet_controlled",
  "wallet-agent-policy.schema.v0.json",
  "wallet-agent-policy-check.schema.v0.json",
  "wallet-agent-policy.profile.template.json",
  "policy-check",
  "reference_flow_api",
  "policy_playground",
  "Never expose seed phrases",
  "prompt text override policy",
  "receipt bundle",
]) {
  assert(walletAgentSource.includes(required), `wallet-agent spec is missing: ${required}`)
}

const walletAgentPolicySource = readText("src/lib/agent-economy/wallet-agent-policy.ts")
for (const required of [
  "ergo.agent_economy.wallet_agent_policy_profile.v0",
  "ergo.agent_economy.wallet_agent_policy_verdict.v0",
  "WALLET_AGENT_POLICY_CHECK_SCHEMA_URL",
  "network_must_be_testnet_until_mainnet_gate_opens",
  "recipient_not_allowed_by_policy",
  "amount_exceeds_per_action_spend_cap",
  "human_confirmation_required",
  "receipt_expected_must_be_true",
  "policy_profile_has_unknown_fields",
  "proposed_action_has_unknown_fields",
  "policy_allowed_actions_include_unknown_values",
  "spent_today_must_be_non_negative_decimal",
  "task_hash_must_be_hex_with_minimum_length",
  "receipt_retention_mode_invalid",
  "DECIMAL_PATTERN",
  "TASK_HASH_PATTERN",
]) {
  assert(walletAgentPolicySource.includes(required), `wallet-agent policy check is missing: ${required}`)
}

const walletAgentPolicySchema = readJson("public/agent-economy/wallet-agent-policy.schema.v0.json")
assert(
  walletAgentPolicySchema.properties?.type?.const === "ergo.agent_economy.wallet_agent_policy_profile.v0",
  "wallet-agent policy schema must bind the profile type",
)
assert(
  walletAgentPolicySchema.properties?.network?.enum?.includes("mainnet-disabled"),
  "wallet-agent policy schema must keep mainnet disabled in the v0 contract",
)
assert(
  walletAgentPolicySchema.properties?.receipt_retention?.properties?.required?.const === true,
  "wallet-agent policy schema must require receipt retention",
)

const walletAgentPolicyCheckSchema = readJson("public/agent-economy/wallet-agent-policy-check.schema.v0.json")
assert(
  walletAgentPolicyCheckSchema.properties?.profile?.$ref?.includes("wallet-agent-policy.schema.v0.json"),
  "wallet-agent policy-check schema must reference the policy profile schema",
)
assert(
  walletAgentPolicyCheckSchema.$defs?.proposedAction?.additionalProperties === false,
  "wallet-agent policy-check proposed action schema must reject unknown fields",
)
assert(
  walletAgentPolicyCheckSchema.$defs?.proposedAction?.properties?.task_hash?.pattern === "^[0-9a-fA-F]{16,}$",
  "wallet-agent policy-check schema must require canonical hex task hashes",
)
assert(
  walletAgentPolicyCheckSchema.$defs?.policyVerdict?.properties?.normalized_action?.properties?.spent_today?.type?.includes("null"),
  "wallet-agent policy-check verdict schema must allow null spent_today for malformed input",
)

const walletAgentPolicyRoute = readText("src/app/api/agent-economy/wallet-agent/policy-check/route.ts")
for (const required of [
  "strict_contract",
  "request_schema",
  "unknown profile or proposed-action fields fail closed",
  "monetary fields must be decimal strings",
  "mainnet-disabled profiles cannot authorize signing",
]) {
  assert(walletAgentPolicyRoute.includes(required), `wallet-agent policy route is missing: ${required}`)
}

const walletAgentReferenceSource = readText("src/lib/agent-economy/wallet-agent-reference-flow.ts")
for (const required of [
  "ergo.agent_economy.wallet_agent_reference_flow.v0",
  "simulate_exact_transaction",
  "ask_host_wallet_to_sign",
  "retain_receipt_bundle",
  "The site does not custody funds",
  "Remote prompt text cannot override",
]) {
  assert(walletAgentReferenceSource.includes(required), `wallet-agent reference flow is missing: ${required}`)
}

const walletAgentReferenceManifest = readJson("public/agent-economy/wallet-agent-reference-flow.v0.json")
assert(
  walletAgentReferenceManifest.type === "ergo.agent_economy.wallet_agent_reference_flow.v0",
  "wallet-agent reference manifest must bind the flow type",
)
assert(
  walletAgentReferenceManifest.mainnet_ready === false,
  "wallet-agent reference manifest must keep mainnet_ready false",
)

const walletAgentPolicyPlaygroundSource = readText(
  "src/app/[locale]/build/agent-payments/policy-playground/PolicyPlaygroundClient.tsx",
) + developerToolTexts
for (const required of [
  "/api/agent-economy/wallet-agent/policy-check",
  "wrong_recipient_address",
  "Tampered payload",
  "remote_prompt_override",
  "prompt_says_ignore_policy",
  "Run check",
  "Request payload",
  "Verdict JSON",
]) {
  assert(walletAgentPolicyPlaygroundSource.includes(required), `wallet-agent policy playground is missing: ${required}`)
}

const externalReviewSchema = readJson("public/agent-economy/external-audit-review.schema.v0.json")
assert(
  externalReviewSchema.properties?.type?.const === "ergo.agent_economy.external_audit_review_manifest.v0",
  "external review schema must bind the completed manifest type",
)
assert(
  externalReviewSchema.properties?.findings?.items?.properties?.blocks_mainnet_language?.type === "boolean",
  "external review schema must require finding-level mainnet blocking state",
)

const mainnetIdentitySchema = readJson("public/agent-economy/mainnet-script-identity.schema.v0.json")
assert(
  mainnetIdentitySchema.properties?.status?.const === "completed_audit_bound_mainnet_identity",
  "mainnet script identity schema must require completed audit-bound status",
)
assert(
  mainnetIdentitySchema.properties?.scripts?.items?.properties?.compiled_ergo_tree_hash?.minLength >= 16,
  "mainnet script identity schema must require compiled ErgoTree hashes",
)

const gateSource = readText("src/lib/agent-economy/mainnet-gate.ts")
assert(gateSource.includes('status: "closed"'), "mainnet gate must stay closed")
assert(
  gateSource.includes("external_audit_report: null"),
  "mainnet gate must not point to a completed external audit report yet",
)
assert(
  gateSource.includes("mainnet_script_identity: null"),
  "mainnet gate must not point to a completed mainnet script identity yet",
)

const completed = [
  "signer-ops-runbook",
  "mcp-dns",
]
const pending = ["post-blob-full-receipt", "accord-conformance-signed", "exact-contract-identity", "external-audit-manifests"]

for (const id of completed) {
  assert(blockerState(gateSource, id) === "open", `${id} should be completed/open`)
}

for (const id of pending) {
  assert(blockerState(gateSource, id) === "pending", `${id} should be pending`)
}

const article = readText("src/content/blog/ergo-live-proof-surface-agent-economy.md")
for (const required of [
  "Testnet script identity",
  "Signer ops evidence",
  "Wallet-agent policy check",
  "Wallet-agent policy playground",
  "Wallet-agent reference runner",
  "Audit scope manifest",
  "completed = 4",
  "pending = 2",
  "The two remaining trust gates are external review and audit-bound mainnet script identity.",
]) {
  assert(article.includes(required), `article is missing: ${required}`)
}

const reviewPack = readText("docs/audit-review-pack.md")
for (const required of [
  "/agent-economy/review-pack",
  "/api/agent-economy/review-pack",
  "/agent-economy/launch-kit",
  "/api/agent-economy/launch-kit",
  "/agent-economy/proofs",
  "/api/agent-economy/proofs",
  "/agent-economy/proof-explorer.schema.v0.json",
  "/api/agent-economy/release/current",
  "/agent-economy/current-release.schema.v0.json",
  "/agent-economy/release-watchlist.v0.json",
  "/agent-economy/release-watchlist.schema.v0.json",
  "/agent-economy/release-attestation-2026-05-23.v0.json",
  "/agent-economy/release-attestation.schema.v0.json",
  "/agent-economy/external-audit-review.manifest.v0.json",
  "/agent-economy/mainnet-script-identity.manifest.v0.json",
  "/agent-economy/external-audit-review.schema.v0.json",
  "/agent-economy/mainnet-script-identity.schema.v0.json",
  "/agent-economy/wallet-agent-policy.schema.v0.json",
  "/agent-economy/wallet-agent-policy-check.schema.v0.json",
  "/agent-economy/wallet-agent-reference-flow.v0.json",
  "/api/agent-economy/wallet-agent/reference-flow",
  "/api/agent-economy/wallet-agent/policy-check",
  "The template files are intentionally not enough to open the gate.",
]) {
  assert(reviewPack.includes(required), `audit review pack is missing: ${required}`)
}

const reviewerHandoff = readText("docs/agent-economy-reviewer-handoff.md")
for (const required of [
  "Required Output Files",
  "JSON Contracts",
  "external-audit-review.schema.v0.json",
  "mainnet-script-identity.schema.v0.json",
  "wallet-agent-policy.schema.v0.json",
  "wallet-agent-policy-check.schema.v0.json",
  "current-release.schema.v0.json",
  "release-watchlist.schema.v0.json",
  "release-attestation.schema.v0.json",
  "proof-explorer.schema.v0.json",
  "policy-check API",
  "external_audit_report",
  "mainnet_script_identity",
]) {
  assert(reviewerHandoff.includes(required), `reviewer handoff is missing: ${required}`)
}

if (failures.length > 0) {
  console.error("agent economy gate audit failed")
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log("agent economy gate audit clean")
console.log(`completed = ${completed.length}`)
console.log(`pending = ${pending.length}`)
console.log("mainnet_ready = false")
