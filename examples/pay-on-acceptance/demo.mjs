// npm start: two jobs on a simulated Ergo blockchain. One result is accepted, the other one is not.
import { fileURLToPath } from "node:url"
import { hex } from "@fleet-sdk/crypto"
import { hash, pay, problems, refund } from "./job.mjs"
import { DEADLINE, RESULT, TASK, openJob, send } from "./simulation.mjs"

const erg = (nanoErg) => `${Number(nanoErg) / 1e9} ERG`
const answer = (reply) => (reply === "accepted" ? "accepted" : "refused by the contract")

export function story() {
  const job = openJob()
  const { client, agent, reviewers, box, terms, chain, contract } = job
  const [first, , third] = reviewers
  const inTime = [
    "Job 1. The result is accepted.",
    `  The client locks ${erg(terms.price)} in the contract.`,
    `  The agent checks the contract before it starts to work: ${problems(box, terms).join(", ") || "the money is there, on the agreed terms"}.`,
    `  The agent delivers the result. Its hash: ${hex.encode(hash(RESULT)).slice(0, 16)}...`,
    `  Reviewer 1 alone signs the payment: ${answer(send(job, pay(box, RESULT, chain.height), [first]))}.`,
    `  The client asks for the money back: ${answer(send(job, refund(box, chain.height), [client]))}, the deadline has not passed.`,
    `  Reviewers 1 and 3 sign the payment: ${answer(send(job, pay(box, RESULT, chain.height), [first, third]))}.`,
    `  The agent has ${erg(agent.balance.nanoergs)}. The contract has ${erg(contract.balance.nanoergs)}.`,
  ]

  const late = openJob({ block: DEADLINE + 1 })
  const tooLate = [
    "Job 2. Nobody accepts the result in time.",
    `  Block ${DEADLINE + 1}. Reviewers 1 and 2 sign the payment too late: ${answer(send(late, pay(late.box, RESULT, late.chain.height), late.reviewers.slice(0, 2)))}.`,
    `  The client takes the money back: ${answer(send(late, refund(late.box, late.chain.height), [late.client]))}.`,
    `  The client has ${erg(late.client.balance.nanoergs)} again, less the network fees. The agent has ${erg(late.agent.balance.nanoergs)}.`,
  ]

  return [
    `Task: "${TASK}"`,
    `Deadline: block ${DEADLINE}. Two of three reviewers have to accept the result.`,
    "", ...inTime, "", ...tooLate,
  ].join("\n")
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(story())
  console.log('\nNext: "npm test" runs every rule of the contract, "npm run testnet" does the same on the public test network.')
}
