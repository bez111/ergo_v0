/* Offline integration test. All storage, chain and signer I/O ends at these fakes. */
const { test } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const root = path.resolve(__dirname, "../..")
const load = require("jiti")(__filename, {
  alias: { "@": path.join(root, "src"), "server-only": require.resolve("next/dist/compiled/server-only/empty") },
})
const { mock } = require("node:test")
const notes = new Map()
const blobs = new Map()
const receiver = "9".repeat(51)
const reserve = "11".repeat(32)
let settlements = 0
let failCheckpoint = false
let failFinalSave = false
const txFor = id => id.slice(0, 62) + "ab"
let lastRedeem
Object.assign(process.env, {
  SAGE_WALLET_ADDRESS: receiver, SAGE_RESERVE_BOX_ID: reserve, SAGE_NETWORK: "testnet",
  BLOB_READ_WRITE_TOKEN: "offline", SAGE_PAYMENT_HMAC_KEY: "offline-payment-test".repeat(3),
  SAGE_RECEIPT_ED25519_PRIVATE_KEY: "22".repeat(32),
})
global.fetch = async () => { throw new Error("Unexpected network access in offline integration test") }
function fakeModule(id, exports) {
  const resolved = load.resolve(id)
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports }
}
fakeModule("@vercel/blob", {
  get: async key => blobs.has(key) ? { stream: new Response(blobs.get(key)).body } : null,
  put: async (key, body, { allowOverwrite }) => {
    const data = JSON.parse(body)
    if (data.type === "sage.receipt_bundle.v1") {
      if (failCheckpoint && !allowOverwrite || failFinalSave && data.status === "settled_on_chain") throw new Error("storage offline")
    }
    if (!allowOverwrite && blobs.has(key)) throw new Error("already exists")
    blobs.set(key, body)
  },
})
fakeModule("@/lib/sage/payments/wallet", {
  getSageWalletConfig: () => ({ network: "testnet", address: receiver, reserveBoxId: reserve }),
  getSageAgent: () => ({}),
})
fakeModule("@/lib/sage/payments/note-ops", {
  buildSageNoteOps: () => ({
    checkNote: async id => ({
      boxId: id, taskHash: notes.get(id), reserveBoxId: reserve, isExpired: false,
      value: BigInt(1000000), currentBlock: 100, expiryBlock: 220,
    }),
    redeemNote: async request => {
      settlements++
      lastRedeem = request
      return { submitted: true, txId: txFor(request.noteBoxId) }
    },
  }),
})
const { buildSageQuote } = load("@/lib/sage/payments/agreement")
const { verifyPaymentToken } = load("@/lib/sage/payments/token")
const { publicSageReceipt } = load("@/lib/sage/receipts/bundle")
const { validateSageReceiptBundle } = load("@/lib/sage/receipts/conformance")
const { loadReceiptBundle } = load("@/lib/sage/receipts/storage")
const { lookupPublicReceipt } = load("@/lib/sage/receipts/lookup")
const { POST } = load("@/app/api/sage/verify-payment/route")
const accord = load("@/app/api/sage/accord/route")
const question = "SYNTHETIC Private Question. 42?"
async function verify(quote, noteBoxId) {
  const res = await POST(new Request("https://offline.invalid", {
    method: "POST", headers: { "x-forwarded-for": noteBoxId.slice(0, 8) },
    body: JSON.stringify({ quote, question, noteBoxId }),
  }))
  return { status: res.status, data: await res.json() }
}

test("private quote, concurrent retries, key rotation and historical redaction", async () => {
  const id = "33".repeat(32)
  const quote = await buildSageQuote({ question })
  assert.notEqual((await buildSageQuote({ question })).taskHash, quote.taskHash)
  notes.set(id, quote.taskHash)
  assert.equal((await verify({ ...quote, price: "0" }, id)).status, 400)
  assert.equal((await verify({ ...quote, authorization: undefined }, id)).status, 400)
  const responses = await Promise.all([verify(quote, id), verify(quote, id)])
  for (const response of responses) assert.equal(response.status, 200)
  assert.equal(settlements, 1)
  assert.match(lastRedeem.taskOutput, /^[a-f0-9]{64}$/)
  assert.notEqual(lastRedeem.taskOutput, quote.authorization)
  const original = (await loadReceiptBundle(id)).bundle
  const receipt = await (await lookupPublicReceipt(id)).json()
  assert.equal(receipt.status, "settled_on_chain")
  assert.equal(receipt.id, txFor(id))
  assert.equal(validateSageReceiptBundle(receipt).ok, true)
  const text = JSON.stringify(receipt).toLowerCase()
  for (const secret of [question, "synthetic private question", quote.authorization, "authorization", "storage"]) {
    assert.equal(text.includes(secret.toLowerCase()), false, secret)
  }
  assert.equal(JSON.stringify(Array.from(blobs.values())).includes(quote.authorization), false)
  process.env.SAGE_RECEIPT_ED25519_PRIVATE_KEY = "44".repeat(32)
  assert.deepEqual((await (await lookupPublicReceipt(id)).json()).accord, receipt.accord)
  const invalid = structuredClone(receipt)
  invalid.accord.verification_receipt_json.signature.signature = "0x" + "00".repeat(64)
  assert.equal(validateSageReceiptBundle(invalid).checks.find(check => check.id === "signature.verification.valid").result, "fail")
  const legacy = structuredClone(original)
  delete legacy.privacy
  legacy.task.question = question
  legacy.task.canonical_question = question.toLowerCase()
  legacy.accord.agreement_json.task.input_ref = "inline:" + question
  legacy.accord.verification_receipt_json.metadata.canonical_question = question
  legacy.accord.settlement_receipt_json.tx.proof = question
  legacy.quote.extra = question
  legacy.note = question
  const legacyPublic = publicSageReceipt(legacy)
  blobs.set("sage/receipts/v1/" + original.id + ".json", JSON.stringify(legacy))
  assert.deepEqual(await (await lookupPublicReceipt(original.id)).json(), legacyPublic)
  blobs.set("sage/receipts/v1/" + original.id + ".json", JSON.stringify(original))
  assert.equal(legacyPublic.completeness, "legacy_hashes_only")
  assert.ok(!JSON.stringify(legacyPublic).toLowerCase().includes("synthetic private question"))
  assert.equal(legacyPublic.accord.verification_receipt_hash, legacy.accord.verification_receipt_hash)
  assert.equal(legacyPublic.accord.agreement_json, null)
  const response = await accord.POST(new Request("https://offline.invalid", { method: "POST", headers: {
    "x-accord-agreement-id": original.accord.agreement_json.agreement_id,
    "x-accord-payment": JSON.stringify({ receipt_id: id }),
  } }))
  assert.equal(response.status, 200)
})

test("storage failure before and after redemption preserves payment and bounded entitlement", async () => {
  const id = "77".repeat(32)
  const quote = await buildSageQuote({ question })
  notes.set(id, quote.taskHash)
  const initial = settlements
  failCheckpoint = true
  assert.equal((await verify(quote, id)).status, 503)
  assert.equal(settlements, initial)
  failCheckpoint = false
  failFinalSave = true
  const first = await verify(quote, id)
  assert.equal(first.status, 200)
  assert.equal(first.data.receiptId, id)
  assert.equal(first.data.settlementTxId, null)
  const firstPayload = verifyPaymentToken(first.data.paymentToken).payload
  assert.equal(firstPayload.receiptId, id)
  const clock = mock.method(Date, "now", () => firstPayload.issuedAt + 12 * 60_000)
  try {
    const retry = await verify(quote, id)
    assert.equal(retry.status, 200)
    assert.equal(retry.data.paymentToken, first.data.paymentToken)
    assert.equal(settlements, initial + 1)
    clock.mock.mockImplementation(() => firstPayload.issuedAt + 31 * 60_000)
    assert.equal((await verify(quote, id)).status, 410)
  } finally {
    clock.mock.restore()
    failFinalSave = false
  }
})

test("a confirmed spend repairs the stored settlement after a lost write without another redemption", async () => {
  const id = "88".repeat(32)
  const txId = txFor(id)
  const quote = await buildSageQuote({ question })
  notes.set(id, quote.taskHash)
  failFinalSave = true
  const initial = await verify(quote, id)
  assert.equal(initial.data.receiptId, id)
  const checkpoint = (await loadReceiptBundle(id)).bundle
  const attempts = settlements
  failFinalSave = false
  let paidAddress = "unrelated"
  const network = mock.method(global, "fetch", async url => {
    if (String(url).endsWith("/boxes/" + id)) return Response.json({
      boxId: id, spentTransactionId: txId, address: receiver, value: 1000000,
      additionalRegisters: { R4: "fixture", R5: "fixture", R6: "fixture" },
    })
    if (String(url).endsWith("/transactions/" + txId)) return Response.json({
      id: txId, timestamp: Date.now(), inputs: [{ boxId: id }],
      outputs: [{ address: paidAddress, value: 1000000 }],
    })
    throw new Error("Unexpected test request")
  })
  try {
    assert.equal((await verify(quote, id)).data.settlementTxId, null)
    paidAddress = receiver
    const recovered = await verify(quote, id)
    assert.equal(recovered.data.receiptId, txId)
    assert.equal(recovered.data.settlementTxId, txId)
    assert.equal(settlements, attempts)
    const final = (await loadReceiptBundle(id)).bundle
    assert.equal(final.id, txId)
    assert.deepEqual(final.accord.verification_receipt_json, checkpoint.accord.verification_receipt_json)
    assert.equal(validateSageReceiptBundle(final).ok, true)
  } finally {
    network.mock.restore()
  }
})

test("the same tab recovers its private quote without persisting the question", async () => {
  const { loadBuyerQuote, saveBuyerQuote } = load("@/lib/sage/payments/browser-quote")
  const { isSageReceiptPath } = load("@/lib/sage/receipts/path")
  const session = new Map()
  global.sessionStorage = { setItem: (key, value) => session.set(key, value), getItem: key => session.get(key) }
  const quote = await buildSageQuote({ question })
  await saveBuyerQuote(question, quote, true)
  assert.deepEqual(await loadBuyerQuote(question), quote)
  assert.equal(await loadBuyerQuote("different task"), null)
  assert.ok(!JSON.stringify(Array.from(session.values())).includes(question))
  assert.equal(isSageReceiptPath("/ru/r/sage/a0000000?from=demo"), true)
  assert.equal(isSageReceiptPath("/api/sage/receipt/alias-id"), true)
  assert.equal(isSageReceiptPath("/agent-economy/sage-widget"), false)
})

test("all published historical receipts resolve by transaction and box while offline", async () => {
  const { historicalPayments } = load("@/lib/sage/receipts/historical")
  assert.equal(historicalPayments.length, 3)
  for (const archived of historicalPayments) {
    for (const id of [archived.id, archived.noteBoxId]) {
      const response = await lookupPublicReceipt(id)
      assert.equal(response.status, 200)
      const receipt = await response.json()
      assert.equal(receipt.chain.settlement_tx_id, archived.id)
      assert.equal(receipt.chain.note_box_id, archived.noteBoxId)
      assert.equal(receipt.chain.payment_nano_erg, "1000000")
      assert.equal(receipt.completeness, archived.hashes ? "legacy_hashes_only" : "chain_proof_only")
      assert.equal(receipt.task.question, null)
      assert.equal(receipt.accord.verification_receipt_json, null)
      assert.equal(receipt.accord.settlement_receipt_json, null)
    }
  }
})

test("current proof APIs report a verified historical attestation separately from current L1", async () => {
  const { historicalPayments } = load("@/lib/sage/receipts/historical")
  const evidence = require("../../public/evidence/sage/latest-evidence.json")
  const signed = require("../../public/evidence/sage/conformance-l1-2026-05-21.signed.json")
  const { verifiedSageEvidence } = load("@/lib/sage/receipts/conformance")
  let artifact = signed
  const origin = "https://offline.invalid"
  const network = mock.method(global, "fetch", async url => {
    const pathname = new URL(url).pathname
    if (pathname.endsWith("/latest-evidence.json")) return Response.json(evidence)
    if (pathname.endsWith(".signed.json")) return Response.json(artifact)
    if (pathname.startsWith("/api/sage/receipt/")) return lookupPublicReceipt(pathname.split("/").pop())
    if (pathname.includes("/activity")) return Response.json({ ok: true, events: [], total: 0 })
    return Response.json({}, { status: 503 })
  })
  try {
    assert.equal(await verifiedSageEvidence(origin, evidence), true)
    const request = new Request(origin)
    const proofs = await (await load("@/app/api/agent-economy/proofs/route").GET(request)).json()
    assert.equal(proofs.summary.full_receipt_count, 0)
    assert.equal(proofs.summary.latest_full_receipt_id, null)
    assert.equal(proofs.summary.conformance_receipt_resolved, false)
    assert.equal(proofs.proofs.filter(p => p.kind === "receipt_bundle").length, historicalPayments.length)
    assert.equal(proofs.proofs.find(p => p.kind === "conformance_evidence").identifiers.evidence_level, "L1")
    const live = await (await load("@/app/api/agent-economy/live/route").GET(request)).json()
    assert.equal(live.summary.latest_full_receipt_id, null)
    assert.equal(live.summary.published_evidence_level, "L1")
    assert.equal(live.summary.accord_conformance_level, null)
    assert.equal(live.summary.accord_conformance_receipt_resolved, false)
    artifact = { ...signed, target: "changed" }
    assert.equal(await verifiedSageEvidence(origin, evidence), false)
  } finally {
    network.mock.restore()
  }
})
