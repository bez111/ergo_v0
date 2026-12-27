/**
 * Projects for AI agents on the Ergo blockchain. What each of them does and how far it is stands in the messages under
 * "projectsPage.items". Every line there was checked against the project's code, its site or the blockchain on the
 * date below. Look again before changing the date.
 */
export const projectsChecked = "2026-12-26"

export interface AgentProject {
  slug: string
  name: string
  stage: "main" | "test" | "development" | "library"
  url: string
  code: string
  /** The author of this site also makes this project. */
  ours?: true
  /** The first payment that has gone through it. */
  payment?: string
}

const transaction = (id: string) => `https://explorer.ergoplatform.com/en/transactions/${id}`

export const agentProjects: AgentProject[] = [
  {
    slug: "agenticaihome",
    name: "AgenticAiHome",
    stage: "main",
    url: "https://agenticaihome.pages.dev/",
    code: "https://github.com/agenticaihome/agenticaihome",
    payment: transaction("e9f4dab8f64655027c8f1757b5f1235132283f1eae306ee5b4976f8f91361026"),
  },
  {
    slug: "use-x402",
    name: "ergo-use-x402",
    stage: "main",
    url: "https://docs.ergoplatform.com/eco/ergo-use-x402/",
    code: "https://github.com/cannonQ/ergo-use-x402",
    payment: transaction("86717a05aa0fa2fd676932e5481450ed6689c8d0cb9e757d5698f0ad4cd41128"),
  },
  {
    slug: "celaut",
    name: "Celaut",
    stage: "development",
    url: "https://docs.ergoplatform.com/eco/celaut/",
    code: "https://github.com/celaut-project/nodo",
  },
  {
    slug: "accord",
    name: "Accord Protocol",
    stage: "test",
    url: "https://accordprotocol.ai/",
    code: "https://github.com/accord-protocol/accord-protocol",
    ours: true,
  },
  {
    slug: "game-of-prompts",
    name: "Game of Prompts",
    stage: "development",
    url: "https://docs.ergoplatform.com/eco/game-of-prompts/",
    code: "https://github.com/game-of-prompts/app",
  },
  {
    slug: "basis",
    name: "Basis",
    stage: "development",
    url: "https://github.com/BetterMoneyLabs/basis-tracker",
    code: "https://github.com/BetterMoneyLabs/basis-tracker",
  },
  {
    slug: "ergo-mcp",
    name: "Ergo MCP",
    stage: "library",
    url: "https://github.com/Degens-World/Ergo-MCP",
    code: "https://github.com/Degens-World/Ergo-MCP",
  },
  {
    slug: "ergo-agent-sdk",
    name: "Ergo Agent SDK",
    stage: "library",
    url: "https://ergo-agent-sdk.readthedocs.io/",
    code: "https://github.com/a-shannon/ergo-agent-sdk",
  },
  {
    slug: "reputation-system",
    name: "Sigma Reputation System",
    stage: "library",
    url: "https://docs.ergoplatform.com/eco/reputation-system/",
    code: "https://github.com/reputation-systems/sigma-reputation-system",
  },
]
