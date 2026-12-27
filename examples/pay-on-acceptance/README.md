# Pay an AI agent only when the work is accepted

The client locks the money in a contract on the Ergo blockchain. The agent gets it when two of three reviewers
accept the result. If they do not accept it by the deadline, the client takes the money back. Nobody in between
holds the money, and the reviewers cannot send it anywhere else.

```
npx degit bez111/ergo_v0/examples/pay-on-acceptance pay-on-acceptance
cd pay-on-acceptance
npm install
npm start
```

`npm start` plays two jobs on a simulated blockchain, without a wallet and without coins. Node.js 20 or newer is needed.

| Command | What it does |
| --- | --- |
| `npm start` | One accepted job and one that misses the deadline |
| `npm test` | Every rule of the contract, and everything that has to be refused |
| `npm run testnet` | The same job on the public test network, with free test coins |
| `npm run testnet late` | A job on the test network that nobody accepts |

## The files

| File | What is in it |
| --- | --- |
| `job-payment.es` | The contract: less than 30 lines of ErgoScript |
| `job.mjs` | Lock the money, check the contract, pay the agent, give the money back |
| `signing.mjs` | How two reviewers sign one payment, each with their own key on their own computer |
| `testnet.mjs` | The whole job on the test network |
| `simulation.mjs` | The simulated blockchain for the demo and the tests |
| `AUDIT.md` | For auditors: what the contract promises, what it relies on, and how to check it |

## Use it in your project

The client and the agent agree on the terms, and the client locks the money:

```js
import { lock, problems, pay, refund } from "./job.mjs"

const terms = {
  task: "Translate the release notes into Spanish", // only its hash goes on the blockchain
  price: 1_000_000_000n, // 1 ERG
  tokens: [], // or a stablecoin: [{ tokenId, amount }]
  deadline: height + 720, // about a day: a block takes two minutes on average
  client: clientPublicKey,
  agent: agentPublicKey,
  reviewers: [firstPublicKey, secondPublicKey, thirdPublicKey],
}
const transaction = lock(terms, { inputs: clientBoxes, height })
```

The agent looks at the box on the blockchain before it starts to work:

```js
const wrong = problems(box, terms)
if (wrong.length) throw new Error(wrong.join(", "))
```

Two reviewers accept the result. What they send to each other contains no keys:

```js
const payment = { transaction: pay(box, result, height).toEIP12Object(), box, result }

const { mine, shared } = signer.promise(payment, secondKey) // second reviewer, sends "shared"
const half = signer.accept(payment, firstKey, shared) // first reviewer, sends "half"
const signed = signer.finish(payment, secondKey, { mine, half, first, absent }) // second reviewer
```

A reviewer can be a person, a program that runs tests, or another agent. The signature proves that two of the three
have accepted. It does not show which two.

`mine` is good for one signature. If the first reviewer does not answer, or anything else goes wrong, throw it away and
start again with a new promise: two signatures made from the same one give away the private key.

## What the contract does not do

- It does not judge the work. Two reviewers do, so choose them well: two who act together decide for everybody.
- It does not pay for a part of the work. Split a big job into several small ones.
- It does not pay after the deadline. Leave the reviewers enough time.
- If the reviewers stay silent, the client gets the money back and the agent has worked for nothing.
  The agent has to look at who the reviewers are before it starts.

## Before you use real money

The contract has tests but no independent audit. Use it on the test network, and have it audited before you put
real money into it. [`AUDIT.md`](AUDIT.md) is where an auditor can start.
