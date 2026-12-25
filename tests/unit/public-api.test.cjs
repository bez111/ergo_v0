/* Newsletter, developer tools, faucet and status endpoints. All network access ends at the fakes below. */
const { test, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const root = path.resolve(__dirname, "../..")
process.env.BEEHIIV_API_KEY = "offline"
process.env.BEEHIIV_PUBLICATION_ID = "pub_offline"
const load = require("jiti")(__filename, {
  alias: { "@": path.join(root, "src"), "server-only": require.resolve("next/dist/compiled/server-only/empty") },
})
const { siteConfig } = load("@/config/site-config")
let calls
let answer
beforeEach(() => { calls = []; answer = () => { throw new Error("offline") } })
global.fetch = async (url, init) => { calls.push({ url: String(url), init }); return answer(String(url), init) }

let client = 0
const post = body => new Request("https://attacker.invalid", {
  method: "POST", headers: { "x-forwarded-for": `10.1.0.${++client}` },
  body: typeof body === "string" ? body : JSON.stringify(body),
})
const json = async response => ({ status: response.status, body: await response.json() })

test("newsletter tells the visitor's mistakes apart from ours", async t => {
  const { POST } = load("@/app/api/newsletter/subscribe/route")
  const logged = t.mock.method(console, "error", () => {}).mock
  const subscribe = async (body = { email: " Reader@Example.com ", utmSource: "website" }) => json(await POST(post(body)))

  for (const body of ["null", "{", { email: 5 }, { email: "nope" }, { email: `${"a".repeat(250)}@b.co` }]) {
    assert.equal((await subscribe(body)).status, 400)
  }
  assert.equal(calls.length, 0)

  answer = () => Response.json({ data: { id: "sub" } }, { status: 201 })
  assert.deepEqual((await subscribe()).body.success, true)
  assert.equal(JSON.parse(calls[0].init.body).email, "reader@example.com")
  assert.ok(calls[0].init.signal, "the provider call has a timeout")

  const refusal = message => () => Response.json({ status: 400, errors: [{ message, code: "x" }] }, { status: 400 })
  answer = refusal("Email is invalid")
  assert.equal((await subscribe()).status, 400)
  answer = refusal("Subscription already exists")
  assert.equal((await subscribe()).body.success, true)
  answer = () => new Response("<html>bad gateway</html>", { status: 502 })
  assert.equal((await subscribe()).status, 502)
  answer = () => { throw new Error("reader@example.com could not connect") }
  assert.equal((await subscribe()).status, 502)
  assert.doesNotMatch(JSON.stringify(logged.calls.map(call => call.arguments)), /reader@example\.com/)

  siteConfig.beehiivApiKey = ""
  assert.equal((await subscribe()).status, 503)
})

test("developer tools validate input and never call the host that the caller names", async () => {
  const { POST } = load("@/app/api/dev/tools/route")
  const run = async body => json(await POST(post(body)))
  const id = "ab".repeat(32)
  for (const body of ["null", "[]", "{", {}, { action: "nope" }, { action: "address", input: 5 },
    { action: "box", input: id, network: "__proto__" }, { action: "tx", input: "short" }]) {
    const { status, body: result } = await run(body)
    assert.equal(status, 400, JSON.stringify(body))
    assert.equal(result.ok, false)
  }
  assert.equal(calls.length, 0)
  assert.equal((await run({ action: "hash", input: "abc" })).body.blake2b256, "bddd813c634239723171ef3fee98579b94964e3bb1cb3e427262c8c068d52319")

  answer = () => Response.json({ id })
  const { body } = await run({ action: "tx", input: id, network: "mainnet" })
  assert.equal(body.explorer_url, `https://explorer.ergoplatform.com/transactions/${id}`)
  answer = () => new Response("", { status: 404 })
  assert.equal((await run({ action: "receipt", input: id })).body.ok, false)
  assert.deepEqual([...new Set(calls.map(call => new URL(call.url).hostname))].sort(), ["api-testnet.ergoplatform.com", "api.ergoplatform.com"])

  answer = () => { throw new Error("internal detail") }
  assert.deepEqual(await run({ action: "box", input: id }), { status: 502, body: { ok: false, error: "tool failed" } })
})

test("the faucet answers malformed requests and explains that payouts are off", async () => {
  const { POST } = load("@/app/api/dev/faucet/route")
  for (const body of ["null", { address: null }, { address: {} }, { address: "x" }]) {
    assert.equal((await POST(post(body))).status, 400)
  }
  const address = "3WwbzW6u8hKWBcL1W7kNVMr25s2UHfSBnYtwSHvrRQt7DdPuoXrt"
  for (let i = 0; i < 4; i++) {
    const request = new Request("https://offline.invalid", { method: "POST", headers: { "x-forwarded-for": "10.9.9.9" }, body: JSON.stringify({ address }) })
    assert.equal((await POST(request)).status, 503, "a disabled faucet must not blame a rate limit")
  }
})

test("repeated status requests share one set of probes", async () => {
  answer = () => Response.json({ ok: true })
  for (const route of ["dev/services", "agent-economy/live", "agent-economy/proofs"]) {
    calls = []
    const { GET } = load(`@/app/api/${route}/route`)
    const requests = Array.from({ length: 5 }, (_, i) => GET(new Request(`https://attacker.invalid/?x=${i}`)))
    const [first] = await Promise.all((await Promise.all(requests)).map(response => response.json()))
    assert.equal(first.ok, true, route)
    const count = calls.length
    await GET(new Request("https://attacker.invalid/?x=again"))
    assert.equal(calls.length, count, route)
    assert.ok(count < 40, `${route} made ${count} requests`)
    assert.ok(calls.every(call => !call.url.includes("attacker.invalid")), route)
  }
})

test("signer health claims settlement only for this wallet on this network", async () => {
  const { GET } = load("@/app/api/sage/signer-health/route")
  Object.assign(process.env, { SAGE_SIGNER_URL: "https://signer.invalid/sign", SAGE_WALLET_ADDRESS: "3Wsage", SAGE_NETWORK: "testnet" })
  const healthy = { ok: true, service: "sage-signer", network: "testnet", signer_address: "3Wsage", signing_available: true }
  const mode = async change => {
    answer = () => Response.json({ ...healthy, ...change })
    return (await (await GET()).json()).settlement_mode
  }
  assert.equal(await mode({}), "settlement_available")
  assert.equal(await mode({ signing_available: undefined }), "settlement_available")
  for (const change of [{ signer_address: "3Wother" }, { signer_address: undefined }, { network: "mainnet" },
    { network: undefined }, { signing_available: false }, { ok: false }, { service: "other" }]) {
    assert.equal(await mode(change), "verify_only_fallback", JSON.stringify(change))
  }
  delete process.env.SAGE_WALLET_ADDRESS
  assert.equal(await mode({}), "verify_only_fallback")
})

test("the activity feed serves the sandboxed widget and names events correctly", async () => {
  const { GET } = load("@/app/api/sage/activity/route")
  process.env.SAGE_WALLET_ADDRESS = "3Wsage"
  const note = { boxId: "n", address: "3Wsage", value: 5, additionalRegisters: { R4: "", R5: "", R6: "" } }
  const plain = { boxId: "p", address: "3Wsage", value: 9 }
  answer = () => Response.json({ total: 3, items: [
    { id: "s", inputs: [note], outputs: [plain] }, { id: "i", inputs: [plain], outputs: [note] }, { id: "t", inputs: [], outputs: [plain] },
  ] })
  const response = await GET(new Request("https://offline.invalid/?limit=5"))
  assert.equal(response.headers.get("access-control-allow-origin"), "*")
  assert.deepEqual((await response.json()).events.map(event => event.type), ["settlement", "issuance", "transfer"])
  for (const [limit, expected] of [["-3", "1"], ["abc", "8"], ["900", "25"], ["", "8"]]) {
    await GET(new Request(`https://offline.invalid/?limit=${limit}`))
    assert.equal(new URL(calls.at(-1).url).searchParams.get("limit"), expected)
  }
})

test("the rate limiter forgets idle clients and reports when to retry", () => {
  const { createRateLimiter, retryAfterSeconds } = load("@/lib/rate-limit")
  const check = createRateLimiter({ max: 2, windowMs: 1_000 })
  assert.deepEqual([check("a", 5_000), check("a", 5_100), check("a", 5_200)].map(r => r.allowed), [true, true, false])
  assert.equal(retryAfterSeconds(check("a", 5_300), 5_300), 1)
  assert.equal(check("b", 5_300).allowed, true)
  assert.equal(check("a", 6_050).allowed, true)
})
