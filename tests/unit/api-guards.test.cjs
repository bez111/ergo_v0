/* Requests that a public endpoint must turn away, or answer without inventing data. No network. */
const { test, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const root = path.resolve(__dirname, "../..")
const load = require("jiti")(__filename, {
  alias: { "@": path.join(root, "src"), "server-only": require.resolve("next/dist/compiled/server-only/empty") },
})
const env = { ...process.env }
global.fetch = async url => { throw new Error(`Unexpected network access: ${url}`) }
afterEach(() => { process.env = { ...env } })

const get = (url, headers = {}) => new Request(`https://offline.invalid${url}`, { headers })
const post = (body, headers = {}) =>
  new Request("https://offline.invalid", { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) })

test("secret checks accept only the exact secret and never throw", () => {
  const { requestHasSecret, secretsMatch } = load("@/lib/security/secrets")
  const secret = "s".repeat(32)
  assert.equal(secretsMatch(secret, secret), true)
  for (const wrong of [undefined, null, 1, {}, "", "S".repeat(32), secret + "x"]) assert.equal(secretsMatch(wrong, secret), false)
  assert.equal(secretsMatch("", ""), false)
  assert.equal(requestHasSecret(get("/", { authorization: `Bearer ${secret}` }), "x-token", secret), true)
  assert.equal(requestHasSecret(get("/", { "x-token": secret }), "x-token", secret), true)
  assert.equal(requestHasSecret(get("/", { authorization: secret }), "x-token", secret), false)
})

test("health reports liveness and keeps process details behind the token", async () => {
  const { GET } = load("@/app/api/health/route")
  const basic = await (await GET(get("/api/health"))).json()
  assert.deepEqual(Object.keys(basic), ["ok", "status", "service", "timestamp"])
  process.env.NODE_ENV = "production"
  assert.equal((await GET(get("/api/health?detail=1"))).status, 404)
  process.env.OBSERVABILITY_TOKEN = "t".repeat(32)
  assert.equal((await GET(get("/api/health?detail=1", { authorization: "Bearer nope" }))).status, 404)
  const detail = await (await GET(get("/api/health?detail=1", { authorization: `Bearer ${"t".repeat(32)}` }))).json()
  assert.ok(detail.memoryBytes.rss > 0)
  assert.equal(detail.checks, undefined)
})

test("metrics stay private in production and hold measured values only", async () => {
  const { GET } = load("@/app/api/metrics/route")
  process.env.NODE_ENV = "production"
  assert.equal((await GET(get("/api/metrics"))).status, 404)
  process.env.OBSERVABILITY_TOKEN = "t".repeat(32)
  const text = await (await GET(get("/api/metrics", { "x-observability-token": "t".repeat(32) }))).text()
  assert.match(text, /ergo_process_cpu_seconds_total/)
  assert.doesNotMatch(text, /active_connections|cache_hit_rate/)
})

test("IndexNow refuses a bad body or secret before it contacts a search engine", async () => {
  const { POST } = load("@/app/api/indexnow/route")
  process.env.INDEXNOW_TRIGGER_SECRET = "i".repeat(32)
  for (const body of ["null", "[]", "{", "7"]) assert.notEqual((await POST(post(body))).status, 500, body)
  for (const secret of [undefined, 7, "wrong"]) assert.equal((await POST(post({ urls: ["x"], secret }))).status, 401)
  const elsewhere = await POST(post({ urls: ["https://example.com/"], secret: "i".repeat(32) }))
  assert.equal(elsewhere.status, 400)
})
