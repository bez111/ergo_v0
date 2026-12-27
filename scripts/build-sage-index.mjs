#!/usr/bin/env node
/**
 * Sage RAG index builder.
 *
 * Reads canonical site sources (blog posts + curated key-page snippets)
 * and writes a flat JSON corpus to src/lib/sage/index.json. The runtime
 * (src/lib/sage/retrieve.ts) does BM25 over this file at request time.
 *
 * Run with:  node scripts/build-sage-index.mjs
 * Or via:    npm run sage:index   (added to package.json scripts)
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join, resolve } from "node:path"
import matter from "gray-matter"
import ts from "typescript"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, "..")
const BLOG_DIR = join(ROOT, "src/content/blog")
const OUT_DIR = join(ROOT, "src/lib/sage")
const OUT_FILE = join(OUT_DIR, "index.json")

// The list of projects is data in TypeScript; without its types it is a plain module.
const { outputText } = ts.transpileModule(readFileSync(join(ROOT, "src/data/agent-projects.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { agentProjects, projectsChecked } = await import(`data:text/javascript,${encodeURIComponent(outputText)}`)
const { projectsPage } = JSON.parse(readFileSync(join(ROOT, "messages/en/agent-economy.json"), "utf8"))

const MAX_WORDS_PER_CHUNK = 450
const CHUNK_OVERLAP_WORDS = 60

function chunkText(text, maxWords = MAX_WORDS_PER_CHUNK, overlap = CHUNK_OVERLAP_WORDS) {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length <= maxWords) return [words.join(" ")]
  const chunks = []
  const step = maxWords - overlap
  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + maxWords)
    if (slice.length < 30) break
    chunks.push(slice.join(" "))
    if (i + maxWords >= words.length) break
  }
  return chunks
}

function stripMarkdown(md) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_~]+/g, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim()
}

function stripAuthoringMeta(md) {
  const cuts = ["## Article JSON-LD draft", "## Source notes"]
  let out = md
  for (const heading of cuts) {
    const idx = out.indexOf(heading)
    if (idx >= 0) out = out.slice(0, idx).trimEnd()
  }
  return out
}

const docs = []

// ---------------------------------------------------------------- blog posts
for (const file of readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"))) {
  const raw = readFileSync(join(BLOG_DIR, file), "utf8")
  const { data, content } = matter(raw)
  const slug = file.replace(/\.md$/, "")
  const url = `/blog/${slug}`
  const title = data.title || data.seo_title || slug
  const tags = Array.isArray(data.tags) ? data.tags.join(", ") : ""

  const cleanText = stripMarkdown(stripAuthoringMeta(content))
  const chunks = chunkText(cleanText)

  for (const [i, chunk] of chunks.entries()) {
    docs.push({
      id: `blog:${slug}:${i}`,
      type: "blog",
      url,
      title,
      tags,
      content: chunk,
    })
  }
}

// ---------------------------------------------------------- curated snippets
//
// Hand-picked text from the most-referenced pages so Sage can answer
// "what is the agent economy?" / "how do Notes work?" without us having
// to crawl JSX. We keep this list small and intentional — anything that
// belongs in a long blog post should be a blog post.
const CURATED = [
  {
    id: "page:agent-economy",
    type: "page",
    url: "/agent-economy",
    title: "How an agent is paid for accepted work",
    tags: "pay an agent, escrow, acceptance, reviewers, deadline, refund, agent economy",
    content:
      "A client and an agent agree on a job: the task, the price, the deadline and three reviewers. The client locks the money in a contract on the Ergo blockchain. The agent checks the contract, does the work and sends the result to the reviewers. When two of the three sign, the contract pays the agent, usually within minutes. If two signatures have not come by the deadline, the client takes the money back. Nobody in between holds the money. The reviewers can only pay the agent, they cannot send the money anywhere else. A reviewer can be the client, another person, a program that runs tests, or another agent. The contract does not judge the work, does not pay for a part of it, and does not pay after the deadline, even if the work was good and the reviewers were late. The blockchain shows the amount, the deadline, the keys of everybody and the hashes of the task and the result. It does not show the task, the result, or which two reviewers accepted. The contract is for the test network only: nobody independent has audited it yet.",
  },
  {
    id: "page:build-quickstart",
    type: "page",
    url: "/build/quickstart",
    title: "Quickstart: run a whole paid job on your computer",
    tags: "quickstart, example, code, npx degit, job.mjs, ErgoScript, test network, pay-on-acceptance",
    content:
      "The example is a small folder: npx degit bez111/ergo_v0/examples/pay-on-acceptance pay-on-acceptance, then cd pay-on-acceptance, npm install and npm start. It needs Node.js 20 or newer, no wallet and no coins. npm start shows one job that is accepted and paid and one that misses its deadline. npm test checks every rule of the contract. npm run testnet does the same job on the public test network with free test coins, npm run testnet late shows a job that nobody accepts. job-payment.es is the contract, less than 30 lines of ErgoScript. job.mjs has the functions lock, problems, pay and refund. Before the agent starts to work it calls problems(box, terms) and starts only if the list is empty. signing.mjs lets two reviewers sign one payment, each with an own key on an own computer. The contract takes ERG and any token on Ergo, for example the stablecoin USE. Each step of the example costs 0.0011 ERG.",
  },
  {
    id: "page:agent-status",
    type: "page",
    url: "/agent-economy/status",
    title: "What works today and what does not",
    tags: "status, audit, real money, main network, roadmap, ready",
    content:
      "What can be used now: the contract, with a test for every rule; a demo on the home page that runs the real contract in the browser; and a whole job on your own computer, with a script for the test network. Every job uses the same compiled contract, and the page names its fingerprint. There has been no independent audit yet: AUDIT.md in the folder of the example says what the contract promises, what it relies on and how to check it. What has to happen before real money: first an independent audit of the contract and the library, then one published version of the compiled contract, then a small first job on the main network with all its transactions in the open. Sage, the assistant on this site, is something else: it takes test coins for harder questions, you pay first there, it does not use this contract, and it has its own evidence and its own material for auditors. Not ready: credit between agents, because Basis, the project it depends on, says about itself that it is not production ready; and a register of agents, jobs and reputation, which so far contains only templates and our own examples.",
  },
  {
    id: "page:agent-architecture",
    type: "page",
    url: "/agent-economy/architecture",
    title: "Beyond one payment: what agents need to work for each other",
    tags: "architecture, agreement, receipt, limits, credit, reputation, verification, settlement, Accord, Basis",
    content:
      "One job passes seven stations: order, agreement, money locked, work, check, payment and receipt. The contract on the home page takes care of three of them: the locked money, the check by two of three reviewers, and the payment. The agreement is a draft format called Accord Protocol, for test networks only. Receipts were written by Sage on the test network in May 2026. Limits for an agent with a wallet are a draft of rules with a check that can be tried. Programs find services, prices and receipts through a server for the Model Context Protocol (MCP) and open addresses. Credit between agents depends on Basis, a project of others that calls itself not ready for production. For reputation this site has only drafts; the Sigma Reputation System, made by others, is a contract and a library for it. The next step is real work: an agent does a job that somebody needs, and people and programs that do not depend on each other check the result.",
  },
  {
    id: "page:agent-compare",
    type: "page",
    url: "/agent-economy/vs",
    title: "x402, MPP, AP2, ERC-8183 and this contract compared",
    tags: "compare, x402, MPP, AP2, ERC-8183, Stripe, Ethereum, evaluator, escrow",
    content:
      "x402 is for access to a service, such as an API call: the client pays with each request, or makes a deposit from which many requests are settled at once. The protocol does not judge the result: what is left of a deposit can come back, what was used does not. MPP, made by Stripe and Tempo, is for many small payments in a row. AP2 is a signed proof of what a person has allowed an agent to buy; it moves no money itself. ERC-8183 is a draft standard for contracts on Ethereum and compatible networks that hold the money for a job: one evaluator accepts or rejects, which can be the client, another address or a contract that asks several people, and after a rejection the client gets the money back at once. The contract on Ergo is for jobs that several reviewers should judge: two of three accept, the proof does not show which two, every job has a box of its own, and if the agent has not been paid by the deadline, the client takes the money back. For real money today, look for an audited contract, for example among those that follow ERC-8183: the one on Ergo is not audited yet.",
  },
  {
    id: "page:agent-projects",
    type: "page",
    url: "/agent-economy/projects",
    title: `Projects for AI agents on Ergo, checked on ${projectsChecked}`,
    tags: `projects, ecosystem, ${agentProjects.map(({ name }) => name).join(", ")}`,
    content: agentProjects.map(({ slug, name, ours }) => `${name}${ours ? " (made by the author of this site)" : ""}: ${projectsPage.items[slug].what} ${projectsPage.items[slug].state}`).join(" "),
  },
  {
    id: "page:build-agent-payments",
    type: "page",
    url: "/build/agent-payments",
    title: "Credit between agents: how it could work",
    tags: "credit, ErgoScript, Fleet SDK, Notes, Reserves, Trackers, Acceptance Predicates, prototype",
    content:
      "This is an idea with code, a prototype for the test network, and not ready for real money. A Reserve is a box that holds the collateral and the rules for issuing credit. A Note is a promise against a Reserve that can be passed on; it carries a value, an expiry and conditions for one task. A Tracker is a single box that prevents a Note from being paid out twice. An Acceptance Predicate is the condition inside the Note: it can ask for the hash of the task, the signature of a reviewer, a deadline, or several of these at once.",
  },
  {
    id: "page:why-ergo-for-agents",
    type: "page",
    url: "/",
    title: "Why pay agents on the Ergo blockchain",
    tags: "Ergo, why Ergo, eUTXO, ErgoScript, fee, threshold signatures",
    content:
      "There are four reasons. Two of three is built in: signatures by some members of a group are part of the contract language, and the proof shows that two of the three accepted, not which two. Every job has a box of its own, so there is no common pool of money that one mistake could empty. The fee is known before sending: in the example every step costs 0.0011 ERG, and a payment that the contract refuses costs nothing. Nobody can freeze the money: there is no company in between, and the network has run since July 2019. There are also drawbacks: Ergo is a small network, ERG is less common than other coins, and there are fewer stablecoins and wallets than on Ethereum.",
  },
  {
    id: "page:eutxo-vs-account",
    type: "page",
    url: "/technology/eutxo-model",
    title: "eUTXO vs account model",
    tags: "eUTXO, Ethereum, Bitcoin, state model",
    content:
      "Ergo uses an extended UTXO (eUTXO) state model. On Ethereum every transaction changes one shared state. On Ergo coins and data lie in separate boxes: a transaction uses up some boxes and makes new ones. A contract cannot be called again in the middle of a payment, because nothing is shared while the transaction runs; mistakes in the logic of a contract are still possible. The fee depends on the transaction itself and is known before it is sent. Transactions that use different boxes do not get in each other's way. If two transactions want the same box, only one of them gets in.",
  },
  {
    id: "page:accord-protocol",
    type: "page",
    url: "/agent-economy/projects",
    title: "Accord Protocol overview",
    tags: "Accord, ChainCash, agreement, receipts, open source",
    content:
      "Accord Protocol is a common format for the papers of a job: what was agreed, who checked the result and how it was paid. It is made by the author of this site and works with Ergo, Base and x402. There are libraries for TypeScript and Python, contracts for Reserves, Notes and Trackers, tools for LangChain and an MCP server. It is a draft for test networks only: its own rules forbid real money until an audit is done.",
  },
  {
    id: "page:demos-overview",
    type: "page",
    url: "/demos",
    title: "Demos: experiments with payments between agents",
    tags: "demos, testnet, agent API payment, MCP, x402",
    content:
      "The demos are small examples with code: an agent pays for an API call, an agent gives another one a limited budget, a tool of an MCP server charges a small fee, and an x402 request asks for an agreement in the Accord format. They use sample data or test coins, never real money. The code is in the accord-protocol repository.",
  },
  {
    id: "page:agent-payment-quickstart",
    type: "page",
    url: "/build/agent-payments/quickstart",
    title: "Put Sage on your site",
    tags: "Sage widget, quickstart, payment intent, Ergo testnet, receipt bundle",
    content:
      "Sage is a chat that answers questions and takes test coins for the harder ones. To add it to a site: install @ergoblockchain/sage-widget, ask Sage for a price, hand the payment intent to the wallet of the visitor, let the wallet create the Note on the Ergo test network, and let Sage check the id of the new box. Then Sage streams the answer and publishes the receipt at /api/sage/receipt/<id>. The widget never signs and never holds keys.",
  },
  {
    id: "page:babel-fees",
    type: "page",
    url: "/technology/babel-fees",
    title: "Babel Fees explained",
    tags: "Babel Fees, gas, fee abstraction",
    content:
      "Babel Fees are Ergo's native solution to part of the gas-bootstrapping problem. Normally a new wallet must hold the chain's native token (ERG) to pay miner fees. With Babel Fees, an agent can cover fees through a supported token-to-ERG path by spending a Babel box that accepts the agent's token and provides ERG fee coverage at terms set by the box owner. This is not an any-token guarantee: it depends on available Babel boxes, liquidity and accepted tokens. This matters for autonomous agents because fresh agents otherwise need an out-of-band ERG funding step before they can transact at all.",
  },
  {
    id: "page:sage-widget",
    type: "page",
    url: "/agent-economy/sage-widget",
    title: "Sage Widget embed surface",
    tags: "Sage widget, npm, React, vanilla, receipts, agent payments",
    content:
      "The Sage widget is the embeddable surface for Ergo agent-payment proof flows. The published @ergoblockchain/sage-widget v0.3.0 package was released through npm Trusted Publishing via GitHub Actions, so releases do not depend on local OTP prompts or long-lived npm tokens. v0.3.0 adds portable SagePaymentIntent JSON, wallet launcher hooks for host-owned wallet flows, a React SagePaymentWidget component, a vanilla mountSagePaymentWidget function, typed clients for quote, verify, chat stream, receipt bundle, and activity feed, tenant metadata, receipt callbacks, and status snapshots. The site exposes a live host-side demo for quote, Note box verification, receipt linking, and optional paid answer streaming. The canonical Sage host is testnet live proof: it can produce full_receipt_bundle receipts with Agreement JSON, Verification Receipt JSON, and Settlement Receipt JSON. The widget does not sign wallet transactions; it shows quote fields, emits intent JSON, accepts a Note box id, verifies through Sage, streams the answer, and links the public receipt API.",
  },
  {
    id: "page:agent-economy-launch-kit",
    type: "page",
    url: "/agent-economy/launch-kit",
    title: "Agent Economy developer launch kit",
    tags: "developer launch kit, agent economy, Sage, policy-check, receipts, discovery, MCP, widget",
    content:
      "The Agent Economy Developer Launch Kit is the shortest path for a developer to try the live Ergo agent-economy surfaces. It exposes a human page at /agent-economy/launch-kit, a machine-readable manifest at /api/agent-economy/launch-kit, discovery descriptors at /.well-known/agent-economy.json and /api/agent-economy/discovery, the OpenAPI contract at /agent-economy/openapi.v0.json, the Sage provider descriptor at /.well-known/accord, and JSON Schemas at /agent-economy/developer-launch-kit.schema.v0.json and /agent-economy/discovery.schema.v0.json. The launch kit points builders to /api/agent-economy/live for live status, /agent-economy/proofs and /api/agent-economy/proofs for the proof explorer, agents.ergoblockchain.org/policy-playground for wallet-agent policy denial checks, /api/sage/receipt/<id> for full receipt bundles, /build/services for hashing and inspectors, mcp.ergoblockchain.org for MCP health and tool access, and @ergoblockchain/sage-widget v0.3.0 for React and vanilla embedding. It explicitly keeps public language testnet-first and says mainnet remains blocked until external review and audit-bound mainnet script identity are published.",
  },
  {
    id: "page:agent-economy-proof-explorer",
    type: "page",
    url: "/agent-economy/proofs",
    title: "Agent Economy proof explorer",
    tags: "proof explorer, Sage receipt bundle, Accord conformance, MCP health, audit gate, agent economy",
    content:
      "The Agent Economy Proof Explorer is the human and machine-readable evidence board for Ergo's testnet agent economy. The human page at /agent-economy/proofs renders /api/agent-economy/proofs. The API collects full Sage receipt bundles from /api/sage/receipt/<id>, signed Accord conformance evidence from /evidence/sage/latest-evidence.json, public MCP health from mcp.ergoblockchain.org/health, @ergoblockchain/sage-widget npm state, recent Sage wallet activity, and the closed mainnet gate. The proof explorer is intentionally testnet-first: it shows what developers can verify now while preserving the rule that mainnet readiness requires external review and audit-bound mainnet script identity.",
  },
  {
    id: "page:agent-economy-review-pack",
    type: "page",
    url: "/agent-economy/review-pack",
    title: "Agent Economy external review pack",
    tags: "audit, external review, mainnet gate, evidence pack, Sage, Accord",
    content:
      "The Agent Economy Review Pack is the reviewer handoff for the hosted Sage and Accord testnet proof. It exposes a human page and /api/agent-economy/review-pack as the machine-readable source for review scope, evidence, repositories, local commands, allowed language, forbidden claims, and mainnet gate rules. The pack is not an audit report and does not open mainnet readiness. It tells reviewers to inspect the full Sage receipt bundle, signed Accord L1 conformance evidence, provider signing key, observed testnet script identity, signer operations evidence, MCP endpoint, @ergoblockchain/sage-widget v0.3.0, and mainnet gate API. Completed external artifacts should satisfy /agent-economy/external-audit-review.schema.v0.json and /agent-economy/mainnet-script-identity.schema.v0.json, and reviewers should follow docs/agent-economy-reviewer-handoff.md. It keeps real-funds mainnet custody, third-party wallet internals, tenant deployments, exchange integrations, and unpublished production signer setup out of scope until separate review.",
  },
  {
    id: "page:wallet-agent-safety-spec",
    type: "page",
    url: "/agent-economy/wallet-agent",
    title: "Wallet-agent safety spec",
    tags: "wallet agent, local signing, policy, simulation, agent payments, receipts",
    content:
      "The Wallet-Agent Safety Spec defines how a local Ergo wallet agent should operate before any autonomous payment flow. It is a testnet-first safety boundary, not custody software and not mainnet readiness evidence. A wallet agent should parse user intent, apply local policy caps and allowlists, treat remote quotes as untrusted input, simulate the exact transaction, require human confirmation when policy says so, sign only locally inside the user wallet or local process, broadcast only the simulated transaction, and store or link a receipt bundle. The machine-readable source is /api/agent-economy/wallet-agent. The policy profile schema is /agent-economy/wallet-agent-policy.schema.v0.json, the policy-check request/verdict schema is /agent-economy/wallet-agent-policy-check.schema.v0.json, and the profile template is /agent-economy/wallet-agent-policy.profile.template.json. The policy-check API at /api/agent-economy/wallet-agent/policy-check returns a deterministic allow or deny verdict for a proposed testnet action before a wallet is asked to sign. The spec forbids exposing seed phrases or private keys to remote pages, granting unbounded LLM signing authority, letting prompt text override local policy, treating a remote quote as proof of safety, or making mainnet readiness claims before external review and audit-bound script identity exist.",
  },
  {
    id: "page:wallet-agent-reference-runner",
    type: "page",
    url: "/build/agent-payments/wallet-agent-runner",
    title: "Wallet-agent reference runner",
    tags: "wallet agent, reference runner, local policy, host-owned wallet, Sage payment intent, receipt retention",
    content:
      "The Wallet-Agent Reference Runner is the practical developer path for host-owned local wallet agents on Ergo testnet. It shows how to load a wallet-agent policy profile, receive a Sage payment intent, normalize the intent into a proposed action, call /api/agent-economy/wallet-agent/policy-check, stop immediately after a denied verdict, simulate one exact transaction, ask the host-owned wallet to sign only that transaction, broadcast it, verify the Note or receipt, and retain the receipt bundle. The machine-readable reference flow is /api/agent-economy/wallet-agent/reference-flow and the public manifest is /agent-economy/wallet-agent-reference-flow.v0.json. The runner is not wallet software, not a remote signer, not custody infrastructure, and not mainnet readiness evidence.",
  },
  {
    id: "page:wallet-agent-policy-playground",
    type: "page",
    url: "/build/agent-payments/policy-playground",
    title: "Wallet-agent policy playground",
    tags: "wallet agent, policy-check, playground, developer tool, allow deny verdict",
    content:
      "The Wallet-Agent Policy Playground lets developers test the wallet-agent policy-check API interactively. A developer can change amount, spent_today, fee, recipient allowlist state, reserve allowlist state, expiry height delta, task hash, human confirmation, and receipt expectation, then inspect the live allow or deny verdict returned by /api/agent-economy/wallet-agent/policy-check. The playground demonstrates both allowed and blocked verdicts, including wrong recipient, wrong reserve, over cap amount, fee limit, stale expiry, invalid task hash, missing receipt, and human confirmation requirements. The policy check also rejects unknown profile/action fields, unknown allowed actions, malformed decimal strings, negative spend, invalid receipt-retention modes, and mainnet-disabled actions. It is not a wallet connection, not a signer, not a broadcaster, and not custody infrastructure.",
  },
  {
    id: "page:no-stripe-comparison",
    type: "page",
    url: "/blog/agents-cant-use-stripe",
    title: "Why agents can't use Stripe",
    tags: "Stripe, payment rails, agent commerce",
    content:
      "Traditional payment rails (Stripe, card networks, ACH) are built around persistent human identities, merchant accounts, chargebacks, and legal recourse. They work well when a human authorizes each transaction. Autonomous agents are different: they may be ephemeral processes acting under delegated authority, transacting hundreds of times per minute, paying counterparties that are themselves agents (not registered merchants). For agent-to-agent settlement, you need three things existing rails don't provide: machine-readable terms (price, deadline, verifier signature embedded in the payment), bounded delegated authority (an agent should hold the smallest possible spending power for the task), and trustless work verification (settlement only when the work is done, without a shared dispute server).",
  },
]

docs.push(...CURATED)

// --------------------------------------------------------- write the corpus
mkdirSync(OUT_DIR, { recursive: true })
const generatedAt = getStableGeneratedAt(docs)
const payload = {
  generatedAt,
  documentCount: docs.length,
  docs,
}
writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2))

console.log(
  `[sage:index] ${docs.length} chunks (${docs.filter((d) => d.type === "blog").length} blog, ${docs.filter((d) => d.type === "page").length} curated) → ${OUT_FILE}`,
)

function getStableGeneratedAt(nextDocs) {
  if (!existsSync(OUT_FILE)) return new Date().toISOString()

  try {
    const previous = JSON.parse(readFileSync(OUT_FILE, "utf8"))
    if (
      previous?.generatedAt &&
      previous?.documentCount === nextDocs.length &&
      JSON.stringify(previous.docs) === JSON.stringify(nextDocs)
    ) {
      return previous.generatedAt
    }
  } catch {
    // Fall through and stamp a new index when the previous file is unreadable.
  }

  return new Date().toISOString()
}
