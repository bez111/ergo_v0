// Every rule of the contract, checked by running it on a simulated Ergo blockchain.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, test } from "node:test"
import { compile } from "@fleet-sdk/compiler"
import { ErgoAddress, ErgoBox, Network, OutputBuilder, SByte, SColl, TransactionBuilder } from "@fleet-sdk/core"
import { CONTRACT, FEE, hash, pay, problems, read, refund } from "../job.mjs"
import { recording } from "../record.mjs"
import { DEADLINE, PRICE, RESULT, TOKEN, openJob, send } from "../simulation.mjs"

const payout = (job) => pay(job.box, RESULT, job.chain.height)
const giveBack = (job) => refund(job.box, job.chain.height)

/** The transaction is refused by the contract, not because the test built it wrong. */
function refused(job, transaction, signers) {
  assert.match(send(job, transaction, signers), /Tree root should be real|reduced to false|None\.get/)
}

test("the compiled contract matches its source", () => {
  assert.equal(compile(readFileSync(new URL("../job-payment.es", import.meta.url), "utf8")).toHex(), CONTRACT)
})

describe("the agent gets the money", () => {
  for (const [first, second] of [[0, 1], [0, 2], [1, 2]]) {
    test(`when reviewers ${first + 1} and ${second + 1} accept`, () => {
      const job = openJob()
      assert.equal(send(job, payout(job), [job.reviewers[first], job.reviewers[second]]), "accepted")
      assert.equal(job.agent.balance.nanoergs, PRICE)
    })
  }

  test("when all three accept", () => {
    const job = openJob()
    assert.equal(send(job, payout(job), job.reviewers), "accepted")
  })

  test("up to the last block before the deadline", () => {
    const job = openJob({ block: DEADLINE })
    assert.equal(send(job, payout(job), job.reviewers.slice(1)), "accepted")
  })

  test("in tokens as well", () => {
    const tokens = [{ tokenId: TOKEN, amount: 25_000n }]
    const job = openJob({ tokens })
    assert.equal(send(job, payout(job), job.reviewers.slice(1)), "accepted")
    assert.deepEqual(job.agent.balance.tokens, tokens)
  })
})

describe("the payment is refused", () => {
  test("when only one reviewer accepts", () => {
    const job = openJob()
    for (const reviewer of job.reviewers) refused(job, payout(job), [reviewer])
    assert.equal(job.agent.balance.nanoergs, 0n)
  })

  test("when the agent asks for it alone", () => {
    const job = openJob()
    refused(job, payout(job), [job.agent])
  })

  test("when one reviewer and the client sign", () => {
    const job = openJob()
    refused(job, payout(job), [job.reviewers[0], job.client])
  })

  test("after the deadline", () => {
    const job = openJob({ block: DEADLINE + 1 })
    refused(job, payout(job), job.reviewers)
  })

  test("when the reviewers send the money to themselves", () => {
    const job = openJob()
    refused(job, spend(job, { to: job.reviewers[0] }), job.reviewers)
  })

  test("when a part of the money goes elsewhere", () => {
    const job = openJob()
    refused(job, spend(job, { value: PRICE - 1_000_000n }), job.reviewers)
  })

  test("when a part of the tokens goes elsewhere", () => {
    const job = openJob({ tokens: [{ tokenId: TOKEN, amount: 25_000n }] })
    const helper = job.chain.newParty("helper").withBalance({ nanoergs: PRICE })
    refused(job, spend(job, { tokens: [{ tokenId: TOKEN, amount: 24_999n }], helper }), [...job.reviewers, helper])
  })

  test("without the hash of the result", () => {
    const job = openJob()
    refused(job, spend(job, { registers: {} }), job.reviewers)
    refused(job, spend(job, { registers: { R4: SColl(SByte, [1, 2, 3]) } }), job.reviewers)
  })

  test("when one payment is meant to close two jobs", () => {
    const job = openJob()
    const second = job.lockMoney()
    const both = new TransactionBuilder(job.chain.height)
      .from([job.box, second])
      .configureSelector((selector) => selector.ensureInclusion("all"))
      .to(new OutputBuilder(PRICE, job.agent.address).setAdditionalRegisters({ R4: SColl(SByte, hash(RESULT)) }))
      .payFee(FEE)
      .sendChangeTo(job.reviewers[0].address)
      .build()
    assert.equal(both.inputs.length, 2)
    refused(job, both, job.reviewers)
  })
})

describe("the client", () => {
  test("cannot take the money back before the deadline", () => {
    const job = openJob({ block: DEADLINE })
    refused(job, giveBack(job), [job.client])
  })

  test("takes it back after the deadline", () => {
    const job = openJob({ block: DEADLINE + 1 })
    assert.equal(send(job, giveBack(job), [job.client]), "accepted")
    assert.equal(job.client.balance.nanoergs, PRICE)
  })

  test("is the only one who can", () => {
    const job = openJob({ block: DEADLINE + 1 })
    refused(job, giveBack(job), [job.agent, ...job.reviewers])
  })
})

describe("before starting to work the agent sees", () => {
  const job = openJob()

  test("that everything is as agreed", () => {
    assert.deepEqual(problems(job.box, job.terms), [])
  })

  const other = openJob().terms
  const cases = {
    "another contract": [{ ...job.box, ergoTree: job.agent.ergoTree }, job.terms],
    "another agent": [job.box, { ...job.terms, agent: other.agent }],
    "other reviewers": [job.box, { ...job.terms, reviewers: other.reviewers }],
    "another deadline": [job.box, { ...job.terms, deadline: DEADLINE + 100 }],
    "another task": [job.box, { ...job.terms, task: "Write a poem" }],
    "less money": [job.box, { ...job.terms, price: PRICE + 1n }],
    "missing tokens": [job.box, { ...job.terms, tokens: [{ tokenId: TOKEN, amount: 1n }] }],
  }
  for (const [name, [box, terms]] of Object.entries(cases)) {
    test(name, () => assert.equal(problems(box, terms).length, 1))
  }

  test("one reviewer listed twice", () => {
    const { box, terms } = openJob({ reviewers: ([first, second]) => [first, first, second] })
    assert.deepEqual(problems(box, terms), ["there are not three different reviewers"])
  })

  test("the terms, read from the box", () => {
    const { deadline, task, agent } = read(job.box)
    assert.equal(deadline, DEADLINE)
    assert.deepEqual(task, hash(job.terms.task))
    assert.deepEqual(agent, job.terms.agent)
  })
})

describe("the contract does not check what is written in the box", () => {
  test("a reviewer who is listed twice decides alone", () => {
    const job = openJob({ reviewers: ([first, second]) => [first, first, second] })
    assert.equal(send(job, payout(job), [job.reviewers[0]]), "accepted")
  })

  test("with fewer than two reviewers the agent cannot be paid", () => {
    const job = openJob({ reviewers: ([first]) => [first] })
    refused(job, payout(job), job.reviewers)
  })

  test("without the keys of the reviewers the money is lost, even for the client", () => {
    const job = openJob({ block: DEADLINE + 1 })
    const { transactionId, value, ergoTree, assets, creationHeight, additionalRegisters: { R4, R5 } } = job.box
    const box = new ErgoBox({ value, ergoTree, assets, creationHeight, additionalRegisters: { R4, R5 } }, transactionId, 0)
    refused(job, spend({ ...job, box }, { to: job.client }), [job.client])
  })
})

/** A payment of the test's own making. A helper adds money for the network's minimum in one more output. */
function spend(job, { to = job.agent, value = PRICE, tokens = job.terms.tokens, registers = { R4: SColl(SByte, hash(RESULT)) }, helper }) {
  const output = new OutputBuilder(value, to.address)
  if (tokens.length) output.addTokens(tokens)
  return new TransactionBuilder(job.chain.height)
    .from([job.box, ...(helper?.utxos.toArray() ?? [])])
    .configureSelector((selector) => selector.ensureInclusion("all"))
    .to(output.setAdditionalRegisters(registers))
    .payFee(FEE)
    .sendChangeTo((helper ?? job.reviewers[0]).address)
    .build()
}

test("the answers in the demo on ergoblockchain.org are those of this contract", () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL("../recorded.json", import.meta.url), "utf8")), recording())
})

test("AUDIT.md is about this contract", () => {
  const text = readFileSync(new URL("../AUDIT.md", import.meta.url), "utf8")
  const addresses = [Network.Mainnet, Network.Testnet].map((network) => ErgoAddress.fromErgoTree(CONTRACT, network).encode(network))
  for (const fact of [CONTRACT, recording().fingerprint, ...addresses]) assert.ok(text.includes(fact), `${fact} is missing`)
})
