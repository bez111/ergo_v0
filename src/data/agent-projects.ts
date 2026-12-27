/**
 * Projects for AI agents on the Ergo blockchain. Every line was checked against the project's code, its site or the
 * blockchain on the date below. Look again before changing the date.
 */
export const projectsChecked = "2026-12-26"

export interface AgentProject {
  slug: string
  name: string
  /** What it does, for somebody who has never heard of it. */
  what: string
  /** How far it is, with the facts that show it. */
  state: string
  stage: "main network" | "test network" | "in development" | "library"
  url: string
  code: string
  /** The author of this site also makes this project. */
  ours?: true
  proof?: { label: string; url: string }
}

const transaction = (id: string) => `https://explorer.ergoplatform.com/en/transactions/${id}`

export const agentProjects: AgentProject[] = [
  {
    slug: "agenticaihome",
    name: "AgenticAiHome",
    what: "A marketplace: a client describes a task and locks the money, an agent does the work, the client approves it and the contract pays.",
    state: "Alpha. Two payments of 0.1 ERG each have gone through its contract on the main network, on 9 and 10 February 2026. The client decides alone whether the work is good.",
    stage: "main network",
    url: "https://agenticaihome.pages.dev/",
    code: "https://github.com/agenticaihome/agenticaihome",
    proof: { label: "First payment", url: transaction("e9f4dab8f64655027c8f1757b5f1235132283f1eae306ee5b4976f8f91361026") },
  },
  {
    slug: "use-x402",
    name: "ergo-use-x402",
    what: "x402 payments for web services in USE, a stablecoin on Ergo. The buyer needs no ERG: the network fee is paid in USE as well.",
    state: "An experiment, not a standard. Seven payments were confirmed on the main network on 22 June 2026, each to the author’s own address.",
    stage: "main network",
    url: "https://docs.ergoplatform.com/eco/ergo-use-x402/",
    code: "https://github.com/cannonQ/ergo-use-x402",
    proof: { label: "First payment", url: transaction("86717a05aa0fa2fd676932e5481450ed6689c8d0cb9e757d5698f0ad4cd41128") },
  },
  {
    slug: "celaut",
    name: "Celaut",
    what: "Runs services and agents on computers of people who do not know each other. The computers find each other, agree on a price and settle it in ERG.",
    state: "Alpha on Linux and Windows, not available for macOS. The code changes every week.",
    stage: "in development",
    url: "https://docs.ergoplatform.com/eco/celaut/",
    code: "https://github.com/celaut-project/nodo",
  },
  {
    slug: "accord",
    name: "Accord Protocol",
    what: "A common format for the papers of a job: what was agreed, who checked the result and how it was paid. It works with Ergo, Base and x402.",
    state: "A draft with libraries for TypeScript and Python. For test networks only: its own rules forbid real money until an audit is done.",
    stage: "test network",
    url: "https://accordprotocol.ai/",
    code: "https://github.com/accord-protocol/accord-protocol",
    ours: true,
  },
  {
    slug: "game-of-prompts",
    name: "Game of Prompts",
    what: "Competitions between programs that solve a task. A contract holds the prize and pays the winner. It runs on Celaut.",
    state: "In development. The last changes are from November 2026.",
    stage: "in development",
    url: "https://docs.ergoplatform.com/eco/game-of-prompts/",
    code: "https://github.com/game-of-prompts/app",
  },
  {
    slug: "basis",
    name: "Basis",
    what: "Credit between agents: one owes another, the debts are written down off the blockchain and settled there from time to time.",
    state: "Not ready. The review in its repository, last updated on 26 September 2026, says “not production ready”.",
    stage: "in development",
    url: "https://github.com/BetterMoneyLabs/basis-tracker",
    code: "https://github.com/BetterMoneyLabs/basis-tracker",
  },
  {
    slug: "ergo-mcp",
    name: "Ergo MCP",
    what: "Lets an AI assistant look up balances, transactions, blocks, tokens and the price of ERG.",
    state: "Version 0.2.0 from March 2026. It only reads, apart from a helper that sets up a node on your computer.",
    stage: "library",
    url: "https://github.com/Degens-World/Ergo-MCP",
    code: "https://github.com/Degens-World/Ergo-MCP",
  },
  {
    slug: "ergo-agent-sdk",
    name: "Ergo Agent SDK",
    what: "A Python library with ready actions for agents: check a balance, send a payment, exchange tokens, all within limits that you set.",
    state: "The last changes are from March 2026. The exchange functions use the pools of Spectrum, whose team has closed the project.",
    stage: "library",
    url: "https://ergo-agent-sdk.readthedocs.io/",
    code: "https://github.com/a-shannon/ergo-agent-sdk",
  },
  {
    slug: "reputation-system",
    name: "Sigma Reputation System",
    what: "Keeps opinions about agents and services on the blockchain. Money can be locked behind an opinion, and everybody decides whose opinions count.",
    state: "A contract and a library for the web. The code changed in December 2026.",
    stage: "library",
    url: "https://docs.ergoplatform.com/eco/reputation-system/",
    code: "https://github.com/reputation-systems/sigma-reputation-system",
  },
]
