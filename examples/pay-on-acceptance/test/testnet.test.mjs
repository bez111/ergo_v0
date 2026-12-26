// "npm run testnet" against a small stand-in for the test network. It answers like the real explorer does
// and, like the real network, takes a transaction only when the contract and the signatures are in order.
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, before, beforeEach, test } from "node:test"
import { fileURLToPath } from "node:url"
import { ErgoAddress } from "@fleet-sdk/core"
import { mockHeaders, mockUTxO } from "@fleet-sdk/mock-chain"
import * as ergo from "ergo-lib-wasm-nodejs"
import { createSigner } from "../signing.mjs"

const script = fileURLToPath(new URL("../testnet.mjs", import.meta.url))
let server, network, folder

function newNetwork() {
  const boxes = new Map() // not spent yet
  const included = new Set()
  let headers = mockHeaders(10, { fromHeight: 704_300, version: 4 }).reverse()
  let waiting = []
  let questions = 0
  return {
    boxes,
    headers: () => headers,
    faucet(address, value) {
      const box = mockUTxO({ ergoTree: ErgoAddress.decode(address).ergoTree, value, creationHeight: 704_300 })
      boxes.set(box.boxId, box)
    },
    balance: (address) => [...boxes.values()].filter((box) => box.ergoTree === ErgoAddress.decode(address).ergoTree)
      .reduce((sum, box) => sum + BigInt(box.value), 0n),
    // A new block after every third question about the blocks.
    tick() {
      if (++questions % 3) return
      const [last] = headers
      headers = [{ ...last, id: `${last.height + 1}`.padStart(64, "0"), parentId: last.id, height: last.height + 1 }, ...headers.slice(0, 9)]
      for (const transaction of waiting) {
        for (const input of transaction.inputs) boxes.delete(input.boxId)
        for (const [index, box] of transaction.outputs.entries()) boxes.set(box.boxId, { ...box, transactionId: transaction.id, index })
        included.add(transaction.id)
      }
      waiting = []
    },
    isIncluded: (id) => included.has(id),
    submit(json) {
      const transaction = JSON.parse(json)
      const inputs = transaction.inputs.map(({ boxId }) => boxes.get(boxId))
      assert.ok(inputs.every(Boolean), "an input does not exist or is spent")
      assert.ok(createSigner(ergo, headers).verify(ergo.Transaction.from_json(json), inputs), "a contract or a signature refuses")
      waiting.push(transaction)
      return { id: transaction.id }
    },
  }
}

const routes = [
  [/^\/api\/v1\/blocks\/headers\?limit=10$/, () => {
    network.tick()
    return { items: network.headers(), total: network.headers()[0].height }
  }],
  [/^\/api\/v1\/boxes\/unspent\/byAddress\/(\w+)\?limit=100$/, ([, address]) => {
    const { ergoTree } = ErgoAddress.decode(address)
    const items = [...network.boxes.values()].filter((box) => box.ergoTree === ergoTree).map((box) => ({
      ...box,
      value: Number(box.value),
      additionalRegisters: Object.fromEntries(Object.entries(box.additionalRegisters).map(([name, serializedValue]) => [name, { serializedValue }])),
    }))
    return { items, total: items.length }
  }],
  [/^\/api\/v1\/transactions\/(\w{64})$/, ([, id]) => (network.isIncluded(id) ? { id, numConfirmations: 1 } : undefined)],
]

before(async () => {
  server = createServer(async (request, response) => {
    const reply = (status, body) => response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body))
    if (request.method === "POST" && request.url === "/api/v1/mempool/transactions/submit") {
      const body = (await request.toArray()).join("")
      try { return reply(200, network.submit(body)) } catch (error) { return reply(400, { status: 400, reason: error.message }) }
    }
    for (const [route, answer] of routes) {
      const match = request.url.match(route)
      if (!match) continue
      const body = answer(match)
      return body ? reply(200, body) : reply(404, { status: 404, reason: "Not found" })
    }
    reply(500, { reason: `No such address: ${request.url}` })
  })
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready))
})
after(() => server.close())
beforeEach((context) => {
  network = newNetwork()
  folder = mkdtempSync(join(tmpdir(), "pay-on-acceptance-"))
  context.after(() => rmSync(folder, { recursive: true, force: true }))
})

function run(...options) {
  const env = { ...process.env, ERGO_EXPLORER_API: `http://127.0.0.1:${server.address().port}`, JOB_FOLDER: folder, POLL_SECONDS: "0.02" }
  const program = spawn(process.execPath, [script, ...options], { env })
  let output = ""
  for (const stream of [program.stdout, program.stderr]) stream.on("data", (data) => { output += data })
  return new Promise((done) => program.on("close", (code) => done({ code, output })))
}

/** The first run creates the keys and asks for test coins. Returns the addresses of the client and the agent. */
async function firstRun(...options) {
  const { code, output } = await run(...options)
  assert.equal(code, 0, output)
  assert.match(output, /Get test coins/)
  const client = output.match(/the client's address: (\w+)/)[1]
  network.faucet(client, 500_000_000n)
  return client
}

test("two reviewers accept the result and the agent is paid", async () => {
  await firstRun()
  const { code, output } = await run()
  assert.equal(code, 0, output)
  assert.match(output, /Two of three reviewers accept it/)
  const agent = output.match(/addresses\/(\w+)/)[1]
  assert.equal(network.balance(agent), 100_000_000n)

  const again = await run()
  assert.equal(again.code, 0, again.output)
  assert.equal(network.balance(agent), 100_000_000n, "a second start must not pay twice")
})

test("nobody accepts the result and the client gets the money back", async () => {
  const client = await firstRun("late")
  const { code, output } = await run("late")
  assert.equal(code, 0, output)
  assert.match(output, /The client takes the money back/)
  // Two transactions, 0.0011 ERG each.
  assert.equal(network.balance(client), 500_000_000n - 2n * 1_100_000n)
})

test("the keys of the test run are readable by their owner only", async () => {
  await firstRun()
  const { mode } = await import("node:fs").then(({ statSync }) => statSync(join(folder, "testnet-keys.json")))
  assert.equal(mode & 0o777, 0o600)
  assert.match(readFileSync(join(folder, "testnet-keys.json"), "utf8"), /Never send real money/)
})
