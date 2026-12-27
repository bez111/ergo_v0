# For auditors

Nobody independent has audited this contract yet. This page says what there is to check, what the contract
promises, what it relies on, and how to repeat our own checks. If you find a mistake in the contract or on this
page, please [open an issue](https://github.com/bez111/ergo_v0/issues), or use the
[security contact](https://www.ergoblockchain.org/legal/security) if it could cost somebody money.

## What there is to check

| | |
| --- | --- |
| Contract | [`job-payment.es`](job-payment.es), 28 lines of ErgoScript |
| Library | [`job.mjs`](job.mjs) builds the three transactions, [`signing.mjs`](signing.mjs) lets two reviewers sign one of them |
| Version | 1.0.0 in [`package.json`](package.json) |
| Compiled contract | 122 bytes, the same for every job: the terms are in the registers, not in the code |
| Fingerprint (BLAKE2b-256) | `0ac8784835a94963b0d4bf386fc35be444710d99a2a27f334e9f10e6363afc67` |

Not part of it: Sage, the chat on ergoblockchain.org. It does not use this contract and has
[material of its own](https://www.ergoblockchain.org/agent-economy/review-pack).

The compiled contract (ErgoTree):

```
197805040005c0a38601044004000404d802d601e4c6a70704d602b2a5730000eb02ea02d1ed90a37201edededed93c27202d0e4c6a7050892c1720299c1a7730193db63087202db6308a793b1e4c67202040e730293c5b2a4730300c5a7987304ade4c6a70613d9010307cd7203ea02d191a37201e4c6a70408
```

Its address on the main network:

```
5AjbrSkFJK9kY4K54RaDgWfo1Hg9ogAf3usX6h2tvUf4dYbr1j1vXo7r4fVRMRHx8ztRD8E6XXCiHwpa5AgaXfSL9zUZCzpaycGoqCKTp6YUXMUK4QJKbsudFtXZbyBegarzuBVMEuSq66CaPkFdAz9uGfEKn19XmWgYHM8DKgyFr
```

and on the test network:

```
SgbxRy6zjktLknmoFiywwKJsbu5v1FADnjDaC5JABe66YyCvukFQ33riF1LMCCe69nzje14gu4hqZwoJEc9bYAfZndRCaqhf1kdGfyZM4UTBLttVAXr2hXAYgt3tuJDbTiu4AnGmDkh4EeB115oBVFPVXqN3rLSmKDTHF9QX1ap9g
```

All jobs share this address. Every job is a separate box there.

## What the contract promises

For a box that was filled as [`moneyBox`](job.mjs) does it, with three different keys in R6:

1. **Two of three.** Before the deadline the money moves only with the signatures of two reviewers. One reviewer, the
   agent, the client, or one reviewer together with the client cannot move it.
2. **Only to the agent.** Even all three reviewers together can only pay the agent. The first output gets all the
   tokens and all the ERG except at most 0.0011 ERG for the miners.
3. **The deadline.** The payment has to be in a block up to the one in R7. The client can take the money back only in
   a later block. There is no block in which both are possible.
4. **Only the client gets a refund.** After the deadline the client's signature is enough, and no other is.
5. **One job, one payment.** A transaction can close one job by payment. Two equal jobs cannot be closed with one
   payment to the agent.
6. **The result stays on record.** The payment carries 32 bytes in R4 of its first output. The reviewers sign the whole
   transaction, so they sign these bytes too.
7. **Who voted is not shown.** The proof shows that two of the three keys have signed, not which two.

`test/contract.test.mjs` has a test for the first six, most of them about what has to be refused.
`test/signing.test.mjs` does the same with real signatures of people who do not share their keys.

## What it relies on

- **What is written in the box.** The contract does not check R4 to R8 when the money is locked. A reviewer who is listed
  twice decides alone. With fewer than two keys nobody can pay the agent. If one of R4 to R7 is missing, the money is lost
  for everybody. The agent finds this out with `problems(box, terms)` before it starts to work, and the client creates
  the box with `lock`.
- **The reviewers.** Two reviewers who act together decide for everybody. The contract cannot know whether three keys belong
  to three different people, or whether anybody still has them.
- **The bytes in R4 and R8.** They are meant to be the hashes of the result and the task. The contract checks only that the
  first has 32 bytes, and does not look at the second.
- **The miners.** A payment that is not in a block by the deadline is void. Somebody who controls most of the mining
  power could hold it back until then.
- **Ergo itself:** the interpreter of ErgoScript, `atLeast`, and the libraries in `package.json`.
- **One promise, one signature.** In `signing.mjs` the second reviewer makes a promise, and then signs with it. Two signatures
  made from one promise give away the private key. A signer refuses to use a promise twice, but it remembers this only
  as long as the program runs.

## What it does not do

- It does not judge the work, pay for a part of it, or wait for late reviewers.
- The client cannot get the money back early, even if everybody agrees that the job is off. Two reviewers can still pay
  the agent, and after the deadline the client gets the money back.
- After about four years without a transaction miners may charge storage rent for any box on Ergo. A deadline should be
  much closer than that.

## Repeat our checks

Node.js 20 or newer:

```
npx degit bez111/ergo_v0/examples/pay-on-acceptance pay-on-acceptance
cd pay-on-acceptance
npm ci
npm test
```

The tests compile `job-payment.es` and compare the result with the bytes above, run the contract in the reference
interpreter of Ergo (sigmastate-js 0.4.6) on a simulated blockchain, and check real signatures with the engine that
Ergo wallets use (ergo-lib-wasm 0.28.0). They also check that this page names the right bytes, fingerprint and addresses.

What we have not done: a formal proof, a review by somebody else, or a job on the main network. Jobs on the test network
are listed on the [status page](https://www.ergoblockchain.org/agent-economy/status) as soon as there are any.
