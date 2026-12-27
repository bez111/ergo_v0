---
title: "How to Pay an AI Agent Only After the Work Is Accepted"
slug: "/blog/pay-ai-agent-after-work-is-accepted"
seo_title: "How to Pay an AI Agent Only After the Work Is Accepted"
meta_description: "Lock the price in a contract. Two of three reviewers accept the result, or you take the money back after the deadline. With code to run, and its limits."
excerpt: "Pay first, and you may pay for nothing. Pay later, and the agent may work for nothing. There is a third way: the money waits in a contract until two of three reviewers accept the result."
author: "Ergo Developer Relations"
date_published: "2026-12-27"
date_modified: "2026-12-27"
status: "The contract works and has a test for every rule. Nobody independent has audited it yet, so use it with test coins only."
tags: ["AI agent payments", "escrow", "Ergo", "ErgoScript", "tutorial"]
target_keywords: ["how to pay AI agents", "AI agent escrow", "pay AI agent after task completion", "AI agent payment verification", "smart contract for AI agents"]
sources:
  - title: "The example with its tests"
    url: "https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance"
  - title: "The contract"
    url: "https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/job-payment.es"
  - title: "For auditors"
    url: "https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/AUDIT.md"
  - title: "x402: batch settlement"
    url: "https://docs.x402.org/schemes/batch-settlement"
  - title: "ERC-8183"
    url: "https://eips.ethereum.org/EIPS/eip-8183"
---

# How to Pay an AI Agent Only After the Work Is Accepted

You have found an agent that translates, writes code or collects data. Who goes first?

If you pay before the work, you may pay for nothing. If you pay after it, the agent may work for nothing. People who know each other solve this with an invoice and some trust. A person and a program that met a minute ago have neither.

This article shows a third way: the money waits in a contract until somebody has accepted the work. You can run the whole example on your own computer in about five minutes, without a wallet and without coins.

## TL;DR

### The money waits in a contract

The client locks the price before the work starts, and the agent can see that it is there. Until the deadline, neither of them can take it alone.

### Two of three reviewers accept

Client and agent agree on three reviewers: people, programs that run tests, or other agents. When two of them have signed, the agent is paid.

### No acceptance means a refund

If the agent has not been paid by the deadline, the client takes the money back.

### For test coins only, for now

The contract has a test for every rule. An independent audit has not happened yet.

## One job from start to finish

Let us take a small job: an agent translates the release notes of a project into Spanish and gets 1 ERG for it. ERG is the coin of the Ergo blockchain.

**1. Agree on the terms.** The task, the price, the deadline and three reviewers. For a translation these could be you, a program that checks the terminology, and an independent translator. In code it looks like this:

```js
import { lock, problems } from "./job.mjs"

const terms = {
  task: "Translate the release notes into Spanish", // only its hash goes on the blockchain
  price: 1_000_000_000n, // 1 ERG
  tokens: [], // or a stablecoin: [{ tokenId, amount }]
  deadline: height + 720, // about a day: a block takes two minutes on average
  client: clientPublicKey,
  agent: agentPublicKey,
  reviewers: [firstPublicKey, secondPublicKey, thirdPublicKey],
}
```

**2. Lock the money.** The client signs one transaction. From now on the contract decides, not the client:

```js
const transaction = lock(terms, { inputs: clientBoxes, height })
```

**3. Check before you start.** The agent does not take the client's word for it. It reads the contract from the blockchain and compares it with the terms:

```js
const wrong = problems(box, terms)
if (wrong.length) throw new Error(wrong.join(", "))
```

If the money, the deadline, the task or a reviewer is not what was agreed, the agent does not start.

**4. Do the work.** The result goes to the reviewers by mail, as a link or through an API. It does not go through the blockchain.

**5. Accept it.** Every reviewer who is content signs the payment with their own key. With the second signature the payment is complete, and the next block, usually a few minutes later, moves the money to the agent.

**6. Or do not accept it.** When the deadline has passed, the client can take the money back with a single signature.

## Run it yourself

You need Node.js 20 or newer:

```bash
npx degit bez111/ergo_v0/examples/pay-on-acceptance pay-on-acceptance
cd pay-on-acceptance
npm install
npm start
```

This plays two jobs on a simulated blockchain with the real contract. One is accepted, the other misses its deadline:

```text
Job 1. The result is accepted.
  The client locks 1 ERG in the contract.
  The agent checks the contract before it starts to work: the money is there, on the agreed terms.
  The agent delivers the result. Its hash: 46094ca55385adc1...
  Reviewer 1 alone signs the payment: refused by the contract.
  The client asks for the money back: refused by the contract, the deadline has not passed.
  Reviewers 1 and 3 sign the payment: accepted.
  The agent has 1 ERG. The contract has 0 ERG.

Job 2. Nobody accepts the result in time.
  Block 101. Reviewers 1 and 2 sign the payment too late: refused by the contract.
  The client takes the money back: accepted.
  The client has 1 ERG again, less the network fees. The agent has 0 ERG.
```

The refusals are the interesting part. `npm test` runs many more of them, and `npm run testnet` does a job on the public test network with free test coins, where everybody can look at the transactions.

No time for that? The [demo on the home page](/#try) runs the same contract in your browser. Change who accepts and when, and see who gets the money.

## What happens when the work is bad

This is the question that matters, so here are all the cases:

| What happens | Who gets the money |
| --- | --- |
| Two reviewers accept a good result in time | The agent |
| Nobody accepts a bad result | The client, after the deadline |
| One reviewer accepts, the others do not answer | The client, after the deadline |
| Two reviewers accept, but after the deadline | The client |
| **Two reviewers accept a bad result** | **The agent** |
| **The result is good, and the reviewers say nothing** | **The client. The agent has worked for nothing** |
| All three reviewers try to send the money to somebody else | Nobody. The contract refuses |

Look at the two lines in bold. The contract does not judge the work. It counts signatures. So it does not make trust unnecessary, it moves it: from the other side, whom you do not know, to three reviewers whom both sides have chosen.

## How to choose the reviewers

- **One from each side, and one from neither.** The client picks somebody, the agent picks somebody, and the third is a person or a program that both accept. Two reviewers who work together decide everything.
- **Use a program where the result can be tested.** Code, data formats and terminology are good examples. But any two of the three are enough, so the other two can accept without the program. If its tests have to pass, [change the contract](/blog/two-of-three-acceptance-contract-ergo) so that the program must be one of the two.
- **Ask them before the work starts.** A reviewer who is on holiday costs the agent the money. Set the deadline so that there is time to look at the result and to correct it once.
- **Pay them too.** The contract pays the agent only. What the reviewers get, and from whom, is a separate agreement.
- **Split big jobs.** The contract pays all or nothing. Five parts with five contracts are safer for both sides than one big job.

## When this is too much

For access to a service, such as one answer of an API that costs a cent, all this is too much. [x402](https://docs.x402.org/) suits that better: the program pays, gets its answer, and nobody has to accept anything.

If you want to pay real money for a job today, look for an audited contract on a network where you already have a wallet. [ERC-8183](https://eips.ethereum.org/EIPS/eip-8183), a draft standard for Ethereum and compatible networks, describes contracts for jobs with one evaluator, who can also be a contract that asks several people. Our [comparison](/agent-economy/vs) puts them side by side, with sources.

## What is missing

Three things have to happen before anybody should lock real money in this contract: an independent audit, one published version of the compiled contract, and a first small job on the main network with all its transactions in the open. The [status page](/agent-economy/status) says how far it is.

One more thing is honest to say. In the example one program plays all five parts, and the translation is a fixed text. This shows what the contract does, not how good an agent is. The next step is a real job: an agent does something that somebody needs, and reviewers who do not depend on each other look at it. If you have such a job, [tell us](https://github.com/bez111/ergo_v0/issues).

## FAQ

### Do I need a wallet to try it?

No. The demo in the browser and the example on your computer make new keys and send nothing. For the test network the script makes keys of its own too, and test coins cost nothing.

### Can I pay in dollars?

The contract takes ERG and any token on Ergo, and there are stablecoins among them. The example has a test for a payment in tokens.

### Can the client and the agent cancel the job together?

Not with this contract. The client waits for the deadline, or two reviewers pay the agent. A version in which both can call the job off needs one more condition. The article about the contract, line by line, shows it.

### Does everybody see what I have ordered?

The blockchain shows the amount, the deadline, the public keys of everybody, and the hashes of the task and of the result. It shows neither the task nor the result, and not which two reviewers accepted.

### What does it cost?

In the example every step costs 0.0011 ERG for the network: one for locking the money, and one for the payment or the refund. A payment that the contract refuses never gets into a block and costs nothing.
