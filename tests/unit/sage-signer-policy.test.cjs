/* The signer policy decides from the bytes under the signature. No key material or network is involved. */
const { test, before } = require("node:test")
const assert = require("node:assert/strict")
const { ErgoAddress, ErgoBox, FEE_CONTRACT, Network, OutputBuilder, SByte, SColl, SInt } = require("@fleet-sdk/core")
const { ErgoAgentPay } = require("ergo-agent-pay")

const selfTree = "0008cd02" + "79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"
const strangerTree = "0008cd02" + "c6047f9441ed7d6d3045406e95c07cd85c778e4b8cef3ca7abac09b95c709ee5"
const address = tree => ErgoAddress.fromErgoTree(tree, Network.Testnet).toString(Network.Testnet)
const token = "ab".repeat(32)
const policy = { selfTree, maxSpend: 10_000_000n, allowedTrees: new Set() }
let signer

before(async () => {
  global.fetch = async url => { throw new Error(`Unexpected network access: ${url}`) }
  signer = await import("../../scripts/sage-signer/policy.mjs")
})

function box({ value, assets = [], additionalRegisters = {}, index = 0 }) {
  const candidate = { ergoTree: selfTree, creationHeight: 1, value: BigInt(value), assets, additionalRegisters }
  const transactionId = "11".repeat(32)
  const { boxId } = new ErgoBox(candidate, transactionId, index)
  return {
    boxId, transactionId, index, ergoTree: selfTree, address: address(selfTree), creationHeight: 1,
    value: String(value), assets: assets.map(a => ({ ...a, amount: String(a.amount) })), additionalRegisters,
  }
}
const output = (ergoTree, value, assets = []) => ({ ergoTree, value: String(value), assets, creationHeight: 100, additionalRegisters: {} })
const fee = output(FEE_CONTRACT, 1_100_000)
const tx = (outputs, inputs = [box({ value: 5_000_000_000 })]) => ({ inputs, dataInputs: [], outputs })
const check = (transaction, overrides) => signer.assertWithinPolicy(transaction, { ...policy, ...overrides })
const refuses = (transaction, message, overrides) =>
  assert.throws(() => check(transaction, overrides), { name: "PolicyViolation", message })

/** Build the redemption with the same library that the site uses, then send it through JSON as the site does. */
async function redemption() {
  const note = box({
    value: 1_000_000,
    additionalRegisters: {
      R4: SColl(SByte, Buffer.from("22".repeat(32), "hex")).toHex(),
      R5: SInt(400_000).toHex(),
      R6: SColl(SByte, Buffer.from("33".repeat(32), "hex")).toHex(),
    },
  })
  let sent
  const agent = new ErgoAgentPay({
    address: address(selfTree), network: "testnet",
    signer: async unsignedTx => { sent = JSON.parse(JSON.stringify({ unsignedTx })); throw new Error("captured") },
  })
  Object.assign(agent.network, {
    getBox: async () => note, getHeight: async () => 100,
    getUnspentBoxes: async () => [box({ value: 50_000_000, index: 1 })],
  })
  await agent.redeemNote({ noteBoxId: note.boxId, taskOutput: "44".repeat(32), receiverAddress: address(selfTree) }).catch(() => {})
  assert.ok(sent, "the signer callback received a transaction")
  return sent.unsignedTx
}

test("a real Note redemption passes, with and without a whitelist", async () => {
  const unsigned = await redemption()
  assert.equal(unsigned.inputs.length, 2)
  assert.ok(unsigned.outputs.every(o => o.address === undefined), "the site sends scripts, never addresses")
  assert.equal(check(unsigned), 1_100_000n)
  assert.equal(check(unsigned, { allowedTrees: new Set([selfTree]) }), 1_100_000n)
})

test("the cap follows the script, whatever address is displayed", () => {
  const payment = output(strangerTree, 4_000_000_000)
  refuses(tx([payment, fee]), /cap is 10000000/)
  refuses(tx([{ ...payment, address: address(selfTree) }, fee]), /cap is 10000000/)
  assert.equal(check(tx([output(strangerTree, 5_000_000), fee])), 6_100_000n)
})

test("the whitelist applies to outputs that omit an address", () => {
  const allowedTrees = new Set([selfTree])
  refuses(tx([output(strangerTree, 1_000_000), fee]), /outside the whitelist/, { allowedTrees })
  assert.equal(check(tx([output(strangerTree, 1_000_000), fee]), { allowedTrees: new Set([strangerTree]) }), 2_100_000n)
})

test("amounts and scripts that cannot be read exactly are refused", () => {
  for (const value of ["-1", "", " 5 ", "0x10", "1.5", "0", true, null, {}, 1e30, "9223372036854775808"]) {
    refuses(tx([{ ...output(strangerTree, 1), value }, fee]), /positive whole number/)
  }
  refuses(tx([{ value: "1000000" }]), /hex script/)
  for (const broken of [null, undefined, {}, { inputs: [], outputs: [fee] }, { inputs: [box({ value: 1e6 })], outputs: "x" }]) {
    refuses(broken, /non-empty list/)
  }
})

test("wallet tokens can neither leave nor be burned", () => {
  const inputs = [box({ value: 5_000_000_000, assets: [{ tokenId: token, amount: 77n }] })]
  const change = amount => output(selfTree, 4_998_900_000, amount ? [{ tokenId: token, amount: String(amount) }] : [])
  assert.equal(check(tx([change(77), fee], inputs)), 1_100_000n)
  refuses(tx([change(0), output(strangerTree, 1_000_000, [{ tokenId: token, amount: "77" }]), fee], inputs), /sends tokens/)
  refuses(tx([change(76), fee], inputs), /return every wallet token/)
  refuses(tx([change(0), fee], [{ ...inputs[0], assets: [] }]), /do not match the box id/)
})

test("the bearer check rejects every malformed header without throwing", () => {
  const secret = "t".repeat(64)
  assert.equal(signer.bearerMatches(`Bearer ${secret}`, secret), true)
  for (const header of [undefined, "", "Bearer ", secret, `bearer ${secret}`, `Bearer ${secret}x`, `Bearer ${"x".repeat(63)}\u00e9`]) {
    assert.equal(signer.bearerMatches(header, secret), false)
  }
})

test("a malformed setting stops the signer at startup", () => {
  assert.equal(signer.wholeNumber("CAP", undefined, "5"), 5n)
  assert.equal(signer.wholeNumber("BREAKER", "0", "5", 0n), 0n)
  for (const raw of ["lots", "-1", "0", "1e3"]) assert.throws(() => signer.wholeNumber("CAP", raw, "5"), /CAP must be a whole number/)
  assert.deepEqual([...signer.scriptsFor([address(selfTree)], Network.Testnet)], [selfTree])
  assert.throws(() => signer.scriptsFor([address(selfTree)], Network.Mainnet), /another network/)
  assert.throws(() => signer.scriptsFor(["nope"], Network.Testnet), /Invalid address/)
})
