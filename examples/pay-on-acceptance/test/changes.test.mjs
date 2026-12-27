// The contract with one rule missing or changed. The article explains the changes:
// https://www.ergoblockchain.org/blog/two-of-three-acceptance-contract-ergo
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, test } from "node:test"
import { compile } from "@fleet-sdk/compiler"
import { ErgoBox, OutputBuilder, SByte, SColl, TransactionBuilder } from "@fleet-sdk/core"
import { FEE, hash } from "../job.mjs"
import { DEADLINE, PRICE, RESULT, openJob, send } from "../simulation.mjs"

const source = readFileSync(new URL("../job-payment.es", import.meta.url), "utf8")
const ORIGINAL = compile(source).toHex()

function change(from, to) {
  assert.ok(source.includes(from), `the contract does not contain ${from}`)
  return compile(source.replace(from, to)).toHex()
}

/** Asks the network to spend boxes of this contract. Everybody in "who" signs. */
function attempt(contract, { outputs, who, jobs = 1, fee = FEE, block = 60 }) {
  const job = openJob({ block })
  const { transactionId, additionalRegisters } = job.box
  const boxes = Array.from({ length: jobs }, (_, index) =>
    new ErgoBox({ value: PRICE + FEE, ergoTree: contract, creationHeight: 50, assets: [], additionalRegisters }, transactionId, index))
  const transaction = new TransactionBuilder(job.chain.height)
    .from(boxes)
    .configureSelector((selector) => selector.ensureInclusion("all"))
    .to(outputs(job))
    .payFee(fee)
    .build()
  return send(job, transaction, who(job)) === "accepted"
}

const to = (person, value) => new OutputBuilder(value, person.address)
const pay = (job, value = PRICE) => to(job.agent, value).setAdditionalRegisters({ R4: SColl(SByte, hash(RESULT)) })
const reviewers = (...numbers) => (job) => numbers.map((number) => job.reviewers[number - 1])

describe("one job per transaction", () => {
  const twoJobs = { jobs: 2, outputs: (job) => [pay(job), to(job.reviewers[0], PRICE + FEE)], who: reviewers(1, 2) }

  test("the contract refuses one payment for two jobs", () => assert.equal(attempt(ORIGINAL, twoJobs), false))

  test("without the rule two reviewers keep the money of the second job", () => {
    assert.equal(attempt(change(/ &&\s+\/\/ hash of the accepted result\n.*one job per transaction/.exec(source)[0], ""), twoJobs), true)
  })
})

describe("a limit for the fee", () => {
  const generous = { outputs: (job) => [pay(job, PRICE / 10n)], who: reviewers(1, 2), fee: PRICE + FEE - PRICE / 10n }

  test("the contract refuses to give the money to the miners", () => assert.equal(attempt(ORIGINAL, generous), false))

  test("without the limit two reviewers can do it", () => {
    assert.equal(attempt(change("SELF.value - maxFee", "1000000L"), generous), true)
  })
})

describe("the first reviewer has to be one of the two", () => {
  const contract = change("atLeast(2, reviewers.map({ (key: GroupElement) => proveDlog(key) }))",
    "proveDlog(reviewers(0)) && atLeast(1, reviewers.slice(1, 3).map({ (key: GroupElement) => proveDlog(key) }))")
  const payment = (...numbers) => attempt(contract, { outputs: (job) => [pay(job)], who: reviewers(...numbers) })

  test("the first and another one can pay the agent", () => assert.deepEqual([payment(1, 2), payment(1, 3)], [true, true]))
  test("the other two cannot, and neither can the first alone", () => assert.deepEqual([payment(2, 3), payment(1)], [false, false]))
})

describe("the client and the agent can call the job off", () => {
  const contract = change("|| (sigmaProp(!inTime) && client)", "|| (sigmaProp(!inTime) && client) || (client && agent)")
  const split = (who) => attempt(contract, { outputs: (job) => [to(job.agent, PRICE / 2n), to(job.client, PRICE / 2n)], who })

  test("together they can split the money before the deadline", () => assert.equal(split((job) => [job.client, job.agent]), true))
  test("neither of them can do it alone", () => assert.deepEqual([split((job) => [job.client]), split((job) => [job.agent])], [false, false]))
  test("the rest stays as it was", () => {
    assert.equal(attempt(contract, { outputs: (job) => [pay(job)], who: reviewers(2, 3) }), true)
    assert.equal(attempt(contract, { outputs: (job) => [to(job.client, PRICE)], who: (job) => [job.client], block: DEADLINE + 1 }), true)
  })
})
