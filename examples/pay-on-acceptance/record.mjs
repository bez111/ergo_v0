// npm run record: runs the contract for every choice that a visitor of ergoblockchain.org can make in the demo
// and writes the answers to recorded.json, together with the output of "npm start". "npm test" checks that the
// file is up to date.
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { OutputBuilder, SByte, SColl, TransactionBuilder } from "@fleet-sdk/core"
import { hex } from "@fleet-sdk/crypto"
import { story } from "./demo.mjs"
import { CONTRACT, FEE, hash, pay, refund } from "./job.mjs"
import { DEADLINE, PRICE, RESULT, openJob, send } from "./simulation.mjs"

const elsewhere = (job) =>
  new TransactionBuilder(job.chain.height)
    .from([job.box])
    .to(new OutputBuilder(PRICE, job.reviewers[0].address).setAdditionalRegisters({ R4: SColl(SByte, hash(RESULT)) }))
    .payFee(FEE)
    .build()

/** One answer for every group of reviewers: the bits of the index say who has signed, from nobody (0) to all three (7). */
const everyGroup = (block, transaction) =>
  Array.from({ length: 8 }, (_, group) => {
    const job = openJob({ block })
    return send(job, transaction(job), job.reviewers.filter((_, index) => group & (1 << index))) === "accepted"
  })

const answers = (block) => {
  const job = openJob({ block })
  return {
    pay: everyGroup(block, (job) => pay(job.box, RESULT, job.chain.height)),
    elsewhere: everyGroup(block, elsewhere),
    refund: send(job, refund(job.box, job.chain.height), [job.client]) === "accepted",
  }
}

export const recording = () => ({
  source: readFileSync(new URL("./job-payment.es", import.meta.url), "utf8").trimEnd(),
  ergoTree: CONTRACT,
  fingerprint: hex.encode(hash(hex.decode(CONTRACT))),
  beforeDeadline: answers(DEADLINE),
  afterDeadline: answers(DEADLINE + 1),
  story: story(),
})

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("./recorded.json", import.meta.url), JSON.stringify(recording(), null, 2) + "\n")
}
