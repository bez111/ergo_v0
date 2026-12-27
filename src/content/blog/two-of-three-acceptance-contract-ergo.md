---
title: "A Two-of-Three Acceptance Contract on Ergo, Line by Line"
slug: "/blog/two-of-three-acceptance-contract-ergo"
seo_title: "A Two-of-Three Acceptance Contract on Ergo, Line by Line"
meta_description: "28 lines of ErgoScript pay an AI agent when two of three reviewers accept the work. What each rule is for, what breaks without it, and how to change it."
excerpt: "28 lines of ErgoScript hold the money for a job. This article explains every rule, takes two of them away to show what they stop, and changes two others. All of it is in the tests."
author: "Ergo Developer Relations"
date_published: "2026-12-27"
date_modified: "2026-12-27"
status: "The contract works and has a test for every rule. Nobody independent has audited it yet, so use it with test coins only."
tags: ["ErgoScript", "smart contracts", "escrow", "eUTXO", "AI agent payments", "tutorial"]
target_keywords: ["ErgoScript escrow contract", "two of three multisig contract", "AI agent escrow smart contract", "eUTXO double satisfaction", "threshold signature contract"]
sources:
  - title: "The contract"
    url: "https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/job-payment.es"
  - title: "Its tests"
    url: "https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/test/contract.test.mjs"
  - title: "The changed contracts"
    url: "https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/test/changes.test.mjs"
  - title: "For auditors"
    url: "https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/AUDIT.md"
  - title: "Data in boxes on Ergo"
    url: "https://www.ergoblockchain.org/docs/developers/data-model-apis/registers"
---

# A Two-of-Three Acceptance Contract on Ergo, Line by Line

A client orders a job from an AI agent. The money waits in a contract. When two of three reviewers accept the result, the agent gets it. If the agent has not been paid by the deadline, the client takes it back. [Another article](/blog/pay-ai-agent-after-work-is-accepted) shows how to use this contract. This one looks inside.

You need no knowledge of Ergo to follow it. If you want to try things on the way, open the contract in the [playground](/build/playground?example=pay-on-acceptance), which compiles it in your browser, or download the [example](https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance) with its tests.

## The whole contract

```scala
{
  // Pay on acceptance: the agent is paid when two of three reviewers accept the result.
  // If they do not accept it by the deadline, the client takes the money back.
  //
  // R4  SigmaProp           client, gets the refund
  // R5  SigmaProp           agent, gets the payment
  // R6  Coll[GroupElement]  public keys of the reviewers
  // R7  Int                 last block in which the result can be accepted
  // R8  Coll[Byte]          hash of the job description
  val client    = SELF.R4[SigmaProp].get
  val agent     = SELF.R5[SigmaProp].get
  val reviewers = SELF.R6[Coll[GroupElement]].get
  val inTime    = HEIGHT <= SELF.R7[Int].get
  val maxFee    = 1100000L  // 0.0011 ERG for the miners

  // The reviewers can only approve this payment. They cannot send the money anywhere else.
  val payment   = OUTPUTS(0)
  val paysAgent =
    payment.propositionBytes == agent.propBytes &&
    payment.value >= SELF.value - maxFee &&
    payment.tokens == SELF.tokens &&
    payment.R4[Coll[Byte]].get.size == 32 &&  // hash of the accepted result
    INPUTS(0).id == SELF.id                   // one job per transaction

  val accepted = atLeast(2, reviewers.map({ (key: GroupElement) => proveDlog(key) }))

  (sigmaProp(inTime && paysAgent) && accepted) || (sigmaProp(!inTime) && client)
}
```

Coins on Ergo lie in boxes, as in Bitcoin. Every box has a script that answers one question: may this transaction spend me? The last line is the answer. Either it is not too late, the payment goes to the agent and two reviewers have signed. Or it is too late, and the client has signed.

## The terms are in the box, not in the code

A box on Ergo has registers, R4 to R9, for data of any kind. The contract reads the terms from there: who the client and the agent are, the keys of the reviewers, the deadline, and the hash of the task.

So the code is the same for every job. Compiled, it has 122 bytes, and its BLAKE2b-256 hash is `0ac8784835a94963b0d4bf386fc35be444710d99a2a27f334e9f10e6363afc67`. An agent that finds these bytes on the blockchain knows the rules without reading them again. What is left to check are the terms, and the function `problems` in the example does that.

## Two of three

```scala
val accepted = atLeast(2, reviewers.map({ (key: GroupElement) => proveDlog(key) }))
```

`proveDlog(key)` is true for whoever has the private key. `atLeast(2, ...)` asks for any two of them. On Ergo this is part of the language, so the contract needs no counter, no list of votes and no second transaction.

There is a side effect that suits reviewers: the proof shows that two of the three keys have signed, and not which two. The two who have signed know it, of course.

## Only to the agent

```scala
payment.propositionBytes == agent.propBytes &&
payment.value >= SELF.value - maxFee &&
payment.tokens == SELF.tokens &&
```

The reviewers say yes or no. They do not decide where the money goes. The first output of the transaction has to belong to the agent, hold all the tokens, and hold all the ERG except at most 0.0011 for the network.

Why the limit for the fee? The fee is paid from the locked money. Without a limit, two reviewers could not steal the money, but they could give it away to the miners. We took the limit out and tried it: with two signatures the transaction that leaves the agent 0.1 ERG of 1 goes through.

## One job per transaction

```scala
INPUTS(0).id == SELF.id
```

This line looks unimportant, and it is the one that is easiest to forget.

A transaction on Ergo can spend many boxes at once, and every box checks the transaction for itself. Imagine two jobs of 1 ERG for the same agent. Two reviewers build one transaction that spends both boxes and pays the agent once. Each contract asks: is there a payment of 1 ERG to the agent? For both of them the answer is yes, and it is the same payment. The other 1 ERG is free to go anywhere.

The line stops this. Only the box that comes first in the transaction may be spent by a payment, so there can be only one. We tried this too: without the line the transaction goes through, with it the contract refuses.

If you write contracts for Ergo, Cardano or another blockchain of this kind, look for this mistake first. It is known as double satisfaction.

## The result stays on record

```scala
payment.R4[Coll[Byte]].get.size == 32
```

The payment carries 32 bytes: the hash of the accepted result. A contract cannot know whether it is the right hash. But the reviewers sign the whole transaction, and with it these bytes. If there is a quarrel later, everybody can compare a file with the hash that two reviewers have signed.

## The deadline

```scala
val inTime = HEIGHT <= SELF.R7[Int].get
```

`HEIGHT` is the number of the block that includes the transaction. Up to the block in R7 only a payment is possible, from the next one on only a refund. There is no block in which both are possible, and none in which neither is.

It is the block that counts, not the moment of the signature. A payment that is signed in time but reaches the network late is void, so reviewers should not wait for the last block.

## Try to break it

Everything in this table is a test in the example, run in the reference interpreter of Ergo:

| Somebody tries to | The contract |
| --- | --- |
| pay with one reviewer, or with the agent's signature | refuses |
| pay with one reviewer and the client | refuses |
| pay in the block after the deadline, with all three reviewers | refuses |
| send the money to a reviewer, with all three reviewers | refuses |
| keep back a part of the ERG or one token | refuses |
| pay without the hash of the result | refuses |
| close two jobs with one payment | refuses |
| take the money back in the last block before the deadline | refuses |
| take the money back after the deadline, as the client | allows it |
| do the same as the agent or as a reviewer | refuses |

## What it does not check

The contract trusts what is written in the box, and it cannot know who wrote it:

- **A reviewer who is listed twice decides alone.** Two of three keys are enough, and that reviewer has two of them.
- **With fewer than two keys nobody can pay the agent.** The client gets the money back after the deadline.
- **If the keys of the reviewers are missing, the money is lost for everybody**, the client included.

The library writes the box correctly, and `problems(box, terms)` finds all of this before the agent starts to work. If you write your own code for it, check these cases first. The page [for auditors](https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/AUDIT.md) lists everything that the contract promises and relies on.

## Two signatures, no shared keys

Two people have to sign one transaction, and neither should see the key of the other. They do it in three steps:

```js
const { mine, shared } = signer.promise(payment, secondKey) // second reviewer, sends "shared"
const half = signer.accept(payment, firstKey, shared) // first reviewer, sends "half"
const signed = signer.finish(payment, secondKey, { mine, half, first, absent }) // second reviewer
```

What they send each other is text without secrets, so it can go by chat or by mail. One warning: `mine` is good for one signature. Two signatures made from the same promise give away the private key. If the first reviewer does not answer, throw it away and start again. The library refuses to use a promise twice, but it cannot remember that after a restart.

## Change it

Two changes suggest themselves. Both have tests in `test/changes.test.mjs`.

**The program has to be one of the two.** Any two of three means that two people can accept code whose tests fail. If the checking program has to agree every time, make it the first reviewer and replace the line with `atLeast`:

```scala
val accepted = proveDlog(reviewers(0)) &&
  atLeast(1, reviewers.slice(1, 3).map({ (key: GroupElement) => proveDlog(key) }))
```

Now the first reviewer has a veto. If the program breaks down, nobody can pay the agent, so think about who runs it.

**The client and the agent can call it off.** In the original both have to wait for the deadline, even if they agree that the job is over. One more condition at the end lets them split the money as they like:

```scala
(sigmaProp(inTime && paysAgent) && accepted) || (sigmaProp(!inTime) && client) || (client && agent)
```

A changed contract is a new contract with another hash. The agent has to compare it with the new bytes, and the tests have to be run again. They are short, so start there.

## What is still missing

An audit by somebody independent. Until then this is for test coins. If you want to check it, [start here](https://github.com/bez111/ergo_v0/blob/main/examples/pay-on-acceptance/AUDIT.md). If you find a mistake, [tell us](https://github.com/bez111/ergo_v0/issues).
