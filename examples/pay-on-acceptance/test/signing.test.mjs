// Real signatures: every person in these tests has only their own key.
import assert from "node:assert/strict"
import { test } from "node:test"
import * as ergo from "ergo-lib-wasm-nodejs"
import { mockHeaders } from "@fleet-sdk/mock-chain"
import { pay, refund } from "../job.mjs"
import { createSigner } from "../signing.mjs"
import { DEADLINE, RESULT, openJob } from "../simulation.mjs"

/** A signer whose transactions land in the given block. */
const signerIn = (block) => createSigner(ergo, mockHeaders(10, { fromHeight: block - 11, version: 4 }).reverse())
const keyOf = (person) => person.key.privateKey

function accepting(block = 60) {
  const job = openJob()
  const transaction = pay(job.box, RESULT, block - 1).toEIP12Object()
  return { ...job, signer: signerIn(block), payment: { transaction, box: job.box, result: RESULT } }
}

for (const [first, second, absent] of [[0, 1, 2], [2, 0, 1], [1, 2, 0]]) {
  test(`reviewers ${first + 1} and ${second + 1} accept without sharing their keys`, () => {
    const { signer, payment, reviewers, box } = accepting()
    const { mine, shared } = signer.promise(payment, keyOf(reviewers[second]))
    const half = signer.accept(payment, keyOf(reviewers[first]), shared)
    assert.equal(signer.verify(ergo.Transaction.from_json(half), [box]), false)

    const signed = signer.finish(payment, keyOf(reviewers[second]), {
      mine,
      half,
      first: reviewers[first].key.publicKey,
      absent: reviewers[absent].key.publicKey,
    })
    assert.equal(signer.verify(signed, [box]), true)
  })
}

test("the messages between the reviewers contain no secrets", () => {
  const { signer, payment, reviewers } = accepting()
  const { mine, shared } = signer.promise(payment, keyOf(reviewers[1]))
  const secret = Object.values(JSON.parse(mine).secretHints).flat().concat(Object.values(JSON.parse(mine).publicHints).flat())
    .find((hint) => hint.hint === "cmtWithSecret").secret
  assert.ok(secret)
  assert.ok(!shared.includes(secret))
  assert.ok(!shared.includes("cmtWithSecret"))
})

test("a promise is good for one signature only", () => {
  const { signer, payment, reviewers } = accepting()
  const [first, second, third] = reviewers
  const { mine, shared } = signer.promise(payment, keyOf(second))
  const finish = () =>
    signer.finish(payment, keyOf(second), {
      mine,
      half: signer.accept(payment, keyOf(first), shared),
      first: first.key.publicKey,
      absent: third.key.publicKey,
    })
  finish()
  assert.throws(finish, /has been used/)
})

test("a reviewer does not sign for a result that they have not seen", () => {
  const { signer, payment, reviewers } = accepting()
  assert.throws(() => signer.promise({ ...payment, result: "Something else" }, keyOf(reviewers[0])), /another result/)
})

test("nobody can sign a payment after the deadline", () => {
  const { signer, payment, reviewers } = accepting(DEADLINE + 1)
  const { shared } = signer.promise(payment, keyOf(reviewers[1]))
  assert.throws(() => signer.accept(payment, keyOf(reviewers[0]), shared))
})

test("the client signs a refund after the deadline, not before", () => {
  const { box, client, agent } = openJob()
  const transaction = refund(box, DEADLINE).toEIP12Object()
  assert.throws(() => signerIn(DEADLINE).sign(transaction, [box], keyOf(client)))
  assert.throws(() => signerIn(DEADLINE + 1).sign(transaction, [box], keyOf(agent)))
  const signer = signerIn(DEADLINE + 1)
  assert.equal(signer.verify(signer.sign(transaction, [box], keyOf(client)), [box]), true)
})
