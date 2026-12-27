import { ergoProtocolFacts, maximumSupplyErg } from "@/lib/protocol-facts"
import { projectsChecked } from "@/data/agent-projects"
import { textResponse } from "@/lib/text-response"

export const revalidate = 86400 // 24h

const SITE = "https://www.ergoblockchain.org"
const EXAMPLE = "https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance"

export async function GET() {
  return textResponse(`# Ergo Blockchain: pay an AI agent only when the work is accepted

> The money for a job waits in a contract on the Ergo blockchain. The agent gets it when two of three reviewers accept the result. If they do not accept it before the deadline, the client takes the money back.

This site is about paying AI agents on the Ergo blockchain. The main site of Ergo, with wallets, exchanges and news, is https://ergoplatform.org. The main documentation is https://docs.ergoplatform.com.

Ergo is a proof-of-work blockchain that has run since July 2019. It has nothing to do with the AI model of the same name that Amazon released in December 2026.

Last updated: ${projectsChecked}. The same text with the contract, code and a glossary: ${SITE}/llms-full.txt

## What works and what does not

- The contract and the example have tests for every rule. Nobody independent has audited them yet, so they are for the test network only, not for real money.
- Credit between agents is not ready: it depends on Basis, which calls itself not ready for production.
- Sage, the assistant on this site, sells answers for test coins. It is a separate demo and does not use this contract yet.

## Pay an agent for accepted work

- [How it works](${SITE}/agent-economy): who can do what, a job step by step, and what the contract does not do
- [Quickstart](${SITE}/build/quickstart): download the example and run a whole job without a wallet
- [Example](${EXAMPLE}): the contract, a JavaScript library, tests and a script for the test network
- [Comparison](${SITE}/agent-economy/vs): x402, MPP, AP2 and ERC-8183 next to this contract, with sources
- [Status](${SITE}/agent-economy/status): what works today, what has to happen before real money
- [Projects](${SITE}/agent-economy/projects): who else builds for agents on Ergo, checked on ${projectsChecked}

## Tools for developers

- [Contract playground](${SITE}/build/playground): write ErgoScript and compile it in the browser
- [Contract examples](${SITE}/patterns): short contracts with explanations
- [Libraries and services](${SITE}/build/services): test coins, block explorers, checks for transactions
- [Tools for agents](${SITE}/agents/mcp): an MCP server and the addresses of the programming interfaces
- [Fleet SDK](https://github.com/fleet-sdk/fleet): the JavaScript library that the example uses to build transactions

## Facts about Ergo

- Coin: ERG. There will never be more than ${maximumSupplyErg} ERG (source: ${ergoProtocolFacts.maximumSupply.source}, checked on ${ergoProtocolFacts.maximumSupply.checkedOn})
- Start: 1 July 2019, without an ICO, without coins for investors and without a premine
- Mining: proof of work with the Autolykos v2 algorithm, a block every two minutes on average
- Contracts: ErgoScript, on a model of separate boxes with coins (eUTXO), like in Bitcoin but with contracts
- All protocol figures with sources: ${SITE}/api/protocol-facts

## Guides to Ergo

- [First steps](${SITE}/start)
- [Wallets](${SITE}/wallet)
- [How Ergo works](${SITE}/technology): eUTXO, ErgoScript, sigma protocols, storage rent, NiPoPoWs, oracles
- [Mining](${SITE}/miners)
- [Glossary](${SITE}/learn/glossary)
- [Questions](${SITE}/questions)
- [Blog](${SITE}/blog)

## Community

- Discord: https://discord.gg/ergo-platform-668903786361651200
- Telegram: https://t.me/ergoplatform
- Forum: https://www.ergoforum.org
- [Official addresses](${SITE}/legal/official-domains): how to tell a real Ergo link from a fake one

## Optional

- Sitemap: ${SITE}/sitemap.xml
- News feed: ${SITE}/blog/rss.xml
- Search index: ${SITE}/api/search.json
- Sage on the test network: ${SITE}/agent-economy/live
- Publisher: ${ergoProtocolFacts.publisher.name}, ${ergoProtocolFacts.publisher.source}
`)
}
