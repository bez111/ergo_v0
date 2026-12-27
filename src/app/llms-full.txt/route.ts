import { ergoProtocolFacts, maximumSupplyErg } from "@/lib/protocol-facts"
import { agentProjects, projectsChecked } from "@/data/agent-projects"
import { glossaryTerms } from "@/data/glossary"
import { EXAMPLE_CODE } from "@/config/example"
import { textResponse } from "@/lib/text-response"
import recorded from "../../../examples/pay-on-acceptance/recorded.json"
import messages from "../../../messages/en/agent-economy.json"

export const revalidate = 86400 // 24h

const SITE = "https://www.ergoblockchain.org"

const about: Record<string, { what: string; state: string }> = messages.projectsPage.items
const projects = agentProjects
  .map(({ slug, name, url, ours }) => `- [${name}](${url})${ours ? " (made by the author of this site)" : ""}: ${about[slug].what} ${about[slug].state}`)
  .join("\n")

const glossary = glossaryTerms
  .map((term) => {
    const lines = [`### ${term.term}`, `${SITE}/learn/glossary/${term.slug}`, "", term.definition]
    if (term.keyPoints?.length) lines.push("", ...term.keyPoints.map((point) => `- ${point}`))
    for (const { question, answer } of term.faq?.slice(0, 2) ?? []) lines.push("", `${question} ${answer}`)
    return lines.join("\n")
  })
  .join("\n\n")

export async function GET() {
  return textResponse(`# Ergo Blockchain: pay an AI agent only when the work is accepted

> The money for a job waits in a contract on the Ergo blockchain. The agent gets it when two of three reviewers accept the result. If they do not accept it before the deadline, the client takes the money back.

Short version: ${SITE}/llms.txt
Last updated: ${projectsChecked}

This site is about paying AI agents on the Ergo blockchain. The main site of Ergo, with wallets, exchanges and news, is https://ergoplatform.org. The main documentation is https://docs.ergoplatform.com.

Ergo is a proof-of-work blockchain that has run since July 2019. It has nothing to do with the AI model of the same name that Amazon released in December 2026.

State: the contract and the example have tests for every rule. Nobody independent has audited them yet, so they are for the test network only, not for real money. Credit between agents is not ready: it depends on Basis, which calls itself not ready for production.

## The contract

This is the whole contract (ErgoScript, ${EXAMPLE_CODE}/job-payment.es):

\`\`\`
${recorded.source.trim()}
\`\`\`

What each side can do:

- The client locks the money and takes it back after the deadline, not earlier.
- The agent checks the contract before it starts to work. It is paid when two of the three reviewers have signed, and cannot take the money without them.
- A reviewer signs with an own key. One reviewer alone decides nothing. All three together can only pay the agent, they cannot send the money anywhere else.
- The proof on the blockchain shows that two of the three have accepted. It does not show which two.

What the contract does not do:

- It does not judge the work. Two reviewers who act together decide for everybody.
- It does not pay for a part of the work. Split a big job into several small ones.
- It does not pay after the deadline, even if the work was good and the reviewers were late.

## Use it

Run a whole job on a simulated blockchain, without a wallet and without coins (Node.js 20 or newer):

\`\`\`
npx degit bez111/ergo_v0/examples/pay-on-acceptance pay-on-acceptance
cd pay-on-acceptance
npm install
npm start
\`\`\`

The client locks the money:

\`\`\`js
import { lock, problems, pay, refund } from "./job.mjs"

const terms = {
  task: "Translate the release notes into Spanish", // only its hash goes on the blockchain
  price: 1_000_000_000n, // 1 ERG
  tokens: [], // or a stablecoin: [{ tokenId, amount }]
  deadline: height + 720, // about a day
  client: clientPublicKey,
  agent: agentPublicKey,
  reviewers: [firstPublicKey, secondPublicKey, thirdPublicKey],
}
const transaction = lock(terms, { inputs: clientBoxes, height })
\`\`\`

The agent checks the box on the blockchain before it starts:

\`\`\`js
const wrong = problems(box, terms)
if (wrong.length) throw new Error(wrong.join(", "))
\`\`\`

Two reviewers accept the result, each on an own computer. See signing.mjs and the README in ${EXAMPLE_CODE}.

Pages: how it works ${SITE}/agent-economy, quickstart ${SITE}/build/quickstart, status ${SITE}/agent-economy/status.

## When to use something else

- Access to a service, such as an API call: x402. The client pays for each request or from a deposit. The protocol does not judge the result.
- A job on Ethereum or a compatible network: ERC-8183. One evaluator decides: the client, another address, or a contract that asks several people.
- Comparison with sources: ${SITE}/agent-economy/vs

## Projects for agents on Ergo

Checked on ${projectsChecked}. Page: ${SITE}/agent-economy/projects

${projects}

## How Ergo works

- Coin: ERG. There will never be more than ${maximumSupplyErg} ERG (source: ${ergoProtocolFacts.maximumSupply.source}, checked on ${ergoProtocolFacts.maximumSupply.checkedOn}).
- Start: 1 July 2019, without an ICO, without coins for investors and without a premine.

### Boxes (eUTXO)
Coins lie in separate boxes, like in Bitcoin. A box holds ERG, tokens, data in registers R4 to R9, and the condition for spending it. A transaction uses up whole boxes and makes new ones. Two transactions that use different boxes do not get in each other's way, and the cost is known before sending. A contract that calls itself again in the middle of a payment is not possible here, but mistakes in the logic of a contract are.

### ErgoScript
The language of the conditions. A script answers one question: may this box be spent in this transaction? It has no endless loops. Signatures, "k of n" signatures and rings are part of the language.

### Sigma protocols
Proofs that somebody knows a secret, without showing the secret. They can be joined with "and", "or" and "k of n". The proof then shows that the condition is met, not who has met it.

### Mining (Autolykos v2)
Proof of work that needs a lot of memory: about 7.5 GB in late 2026, slowly growing. It is mined with graphics cards. A block comes every two minutes on average.

### Storage rent
After about four years without a transaction, miners may take a fee from a box: 0.00125 ERG per byte, about 0.14 ERG for a simple box. If there is less in the box, they may take all of it. Any transaction starts the four years anew.

### NiPoPoWs
Short proofs that a chain has a certain amount of work behind it. A phone can check them without downloading the whole chain.

### Oracle pools
Several data providers publish a value, for example the price of ERG, and a contract joins their answers into one.

All protocol figures with sources: ${SITE}/api/protocol-facts

## Glossary (${glossaryTerms.length} terms)

${glossary}

## Addresses for programs

- Sitemap: ${SITE}/sitemap.xml
- Blog: ${SITE}/blog/rss.xml and ${SITE}/blog/feed.json
- Search index: ${SITE}/api/search.json
- MCP server and tools: ${SITE}/agents/mcp
- Sage, a demo that sells answers for test coins: ${SITE}/agent-economy/live
- Publisher: ${ergoProtocolFacts.publisher.name}, ${ergoProtocolFacts.publisher.source}
`)
}
