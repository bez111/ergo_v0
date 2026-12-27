// npm run testnet: a real job on the public test network of Ergo, with test coins.
//   npm run testnet         two reviewers accept the result, the agent is paid
//   npm run testnet late    nobody accepts it, the client takes the money back after the deadline
// The script can be stopped and started again at any time: it goes on where it stopped.
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { setTimeout as sleep } from "node:timers/promises"
import { ErgoAddress, Network } from "@fleet-sdk/core"
import { ErgoHDKey, generateMnemonic } from "@fleet-sdk/wallet"
import * as ergo from "ergo-lib-wasm-nodejs"
import { FEE, lock, pay, problems, refund } from "./job.mjs"
import { createSigner } from "./signing.mjs"
import * as network from "./explorer.mjs"

const late = process.argv.includes("late")
const pause = Number(process.env.POLL_SECONDS ?? 20) * 1000
const folder = process.env.JOB_FOLDER ?? "."
const PRICE = 100_000_000n // 0.1 test ERG
const TASK = "Translate the release notes into Spanish"
const RESULT = "Notas de la version: pagos mas rapidos y tres errores corregidos."

const say = (...lines) => console.log(lines.join("\n"))
const erg = (nanoErg) => `${Number(nanoErg) / 1e9} test ERG`
const file = (name) => ({
  path: `${folder}/testnet-${name}.json`,
  read() { return existsSync(this.path) ? JSON.parse(readFileSync(this.path, "utf8")) : undefined },
  write(value) { writeFileSync(this.path, JSON.stringify(value, null, 2) + "\n", { mode: 0o600 }); return value },
})

// In real life these keys belong to five different people or programs on five different computers.
const keys = file("keys")
const words = keys.read() ?? keys.write({
  warning: "Keys for the test network. Never send real money to them.",
  client: generateMnemonic(),
  agent: generateMnemonic(),
  reviewers: [generateMnemonic(), generateMnemonic(), generateMnemonic()],
})
const [client, agent, ...reviewers] = [words.client, words.agent, ...words.reviewers].map((phrase) => ErgoHDKey.fromMnemonicSync(phrase))
const addressOf = (key) => ErgoAddress.fromPublicKey(key.publicKey, Network.Testnet).encode(Network.Testnet)

const saved = file(late ? "late-job" : "job")
let job = saved.read() ?? {}
const save = (changes) => { job = saved.write({ ...job, ...changes }) }
const termsFor = (deadline) => ({
  task: TASK, price: PRICE, deadline,
  client: client.publicKey, agent: agent.publicKey, reviewers: reviewers.map((key) => key.publicKey),
})

async function now() {
  const headers = await network.lastBlocks()
  return { height: headers[0].height, signer: createSigner(ergo, headers) }
}

async function confirmed(id) {
  let shown
  while (!(await network.isConfirmed(id))) {
    const { height } = await now()
    if (height !== shown) say(`   Waiting for the next block. The last one is ${shown = height}. Blocks come every few minutes.`)
    await sleep(pause)
  }
}

// 1. The client locks the money.
if (!job.lock) {
  const { height, signer } = await now()
  const inputs = await network.boxesOf(addressOf(client))
  const balance = inputs.reduce((sum, box) => sum + BigInt(box.value), 0n)
  if (balance < PRICE + 3n * FEE) {
    say(
      `The client has ${erg(balance)} and needs a little more than ${erg(PRICE)}.`,
      "",
      "Get test coins, they cost nothing:",
      "  1. Open https://testnet.ergofaucet.org and choose ERG (Testnet).",
      `  2. Paste the client's address: ${addressOf(client)}`,
      "  3. Wait a few minutes and run this command again.",
    )
    process.exit(0)
  }
  const terms = termsFor(height + (late ? 3 : 100))
  const transaction = lock(terms, { inputs, height }).toEIP12Object()
  const signed = signer.sign(transaction, transaction.inputs, client.privateKey)
  const id = signed.id().to_str()
  const { boxId, value, assets, ergoTree, additionalRegisters, creationHeight } = JSON.parse(signed.to_json()).outputs[0]
  const box = { boxId, transactionId: id, index: 0, value: String(value), assets, ergoTree, additionalRegisters, creationHeight }
  await network.send(signed)
  save({ deadline: terms.deadline, lock: id, box })
}
const { box, deadline } = job
say(`1. The client locks ${erg(PRICE)} until block ${deadline}.`, `   ${network.linkTo(job.lock)}`)
await confirmed(job.lock)

// 2. The agent looks at the contract before it starts to work.
const wrong = problems(box, termsFor(deadline))
if (wrong.length) throw new Error(`The agent does not start: ${wrong.join(", ")}.`)
say("2. The agent checks the contract: the money is there, on the agreed terms. It starts to work.")

if (!late) {
  // 3. Two reviewers accept the result. Each of them uses only their own key.
  if (!job.payment) {
    const { height, signer } = await now()
    const payment = { transaction: pay(box, RESULT, height).toEIP12Object(), box, result: RESULT }
    const [first, second, third] = reviewers
    const { mine, shared } = signer.promise(payment, second.privateKey)
    const half = signer.accept(payment, first.privateKey, shared)
    const signed = signer.finish(payment, second.privateKey, { mine, half, first: first.publicKey, absent: third.publicKey })
    await network.send(signed)
    save({ payment: signed.id().to_str() })
  }
  say("3. The agent delivers the result. Two of three reviewers accept it.", `   ${network.linkTo(job.payment)}`)
  await confirmed(job.payment)
  say(`4. Done. The agent has got ${erg(PRICE)}: https://testnet.ergoplatform.com/addresses/${addressOf(agent)}`)
} else {
  // 3. Nobody accepts the result. After the deadline the client takes the money back.
  if (!job.refund) {
    say(`3. Nobody accepts the result. The client waits for block ${deadline}.`)
    let current = await now()
    for (let shown; current.height < deadline; current = await now()) {
      if (current.height !== shown) say(`   Block ${shown = current.height}.`)
      await sleep(pause)
    }
    const signed = current.signer.sign(refund(box, current.height).toEIP12Object(), [box], client.privateKey)
    await network.send(signed)
    save({ refund: signed.id().to_str() })
  }
  say("4. The deadline has passed. The client takes the money back.", `   ${network.linkTo(job.refund)}`)
  await confirmed(job.refund)
  say(`5. Done. The client has ${erg(PRICE)} again.`)
}
say("", "Both transactions are public: anybody can open the links.", `Delete ${saved.path} to run another job.`)
