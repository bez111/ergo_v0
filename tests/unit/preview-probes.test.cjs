const { test } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const load = require("jiti")(__filename, {
  alias: { "@": path.resolve(__dirname, "../../src"), "server-only": require.resolve("next/dist/compiled/server-only/empty") },
})
const { agentEconomySiteOrigin, agentEconomyProbeFetch } = load("@/lib/agent-economy/site-origin")
const { createAgentEconomyProbes } = load("@/lib/agent-economy/probes")
const deployment = "https://test-build.vercel.app"
const branch = "https://test-branch.vercel.app"
const privateCookie = "_vercel_jwt=test-only.jwt.value"
const requestFor = origin => new Request(origin + "/api/agent-economy/live", {
  headers: { cookie: "site_session=private; " + privateCookie + "; consent=yes", authorization: "Bearer test-only" },
})

function previewEnvironment(t) {
  const env = { VERCEL_ENV: "preview", VERCEL_URL: new URL(deployment).host, VERCEL_BRANCH_URL: new URL(branch).host,
    AGENT_ECONOMY_LIVE_BASE_URL: "https://configured.example" }
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key]
    process.env[key] = value
    t.after(() => { if (previous == null) delete process.env[key]; else process.env[key] = previous })
  }
}

test("preview probes send only the deployment session to the exact incoming deployment or branch origin", async t => {
  previewEnvironment(t)
  const calls = []
  t.mock.method(global, "fetch", async (url, init) => { calls.push({url, init}); return Response.json({ok:true}) })
  for (const origin of [deployment, branch]) {
    assert.equal(agentEconomySiteOrigin(origin + "/api"), origin)
    const get = agentEconomyProbeFetch(requestFor(origin))
    await get(origin + "/api/sage/activity", {signal: AbortSignal.timeout(1000)})
    const same = calls.at(-1).init
    assert.equal(same.headers.cookie, privateCookie)
    assert.deepEqual(Object.keys(same.headers), ["cookie"])
    assert.equal(same.redirect, "manual")
    assert.equal(same.cache, "no-store")
    for (const other of [origin === branch ? deployment : branch, origin + ".other.test", "https://registry.npmjs.org", origin.replace("https:", "http:"), origin + ":8443"]) {
      await get(other + "/resource", {signal: AbortSignal.timeout(1000)})
      assert.equal(calls.at(-1).init.headers, undefined, other)
    }
  }
  for (const caller of ["https://untrusted.test", branch.replace("https:", "http:"), branch + ":8443"]) {
    assert.equal(agentEconomySiteOrigin(caller), deployment)
    await agentEconomyProbeFetch(requestFor(caller))(deployment, {signal: AbortSignal.timeout(1000)})
    assert.equal(calls.at(-1).init.headers, undefined)
  }
  process.env.VERCEL_ENV = "production"
  assert.equal(agentEconomySiteOrigin(branch), "https://configured.example")
  await agentEconomyProbeFetch(requestFor(branch))(branch, {signal: AbortSignal.timeout(1000)})
  assert.equal(calls.at(-1).init.headers, undefined)
})

test("login redirects and unrelated HTML never count as a published portal page", async t => {
  previewEnvironment(t)
  let response = Response.redirect("https://vercel.com/login")
  const requests = t.mock.method(global, "fetch", async () => response.clone())
  const { probePage, probeJson } = createAgentEconomyProbes(requestFor(branch))
  const url = branch + "/agent-economy/proofs"
  const title = "Agent Economy Proof Explorer"
  const redirect = await probePage(url, title)
  assert.equal(redirect.ok, false)
  assert.equal(redirect.status, 302)
  assert.equal(requests.mock.callCount(), 1)
  assert.equal(requests.mock.calls[0].arguments[1].redirect, "manual")
  response = new Response("<title>Log In – Vercel</title>", { headers: { "Content-Type": "text/html" } })
  assert.equal((await probePage(url, title)).ok, false)
  const json = await probeJson(url)
  assert.equal(json.ok, false)
  assert.equal(json.error, "Invalid JSON from /agent-economy/proofs")
  response = new Response("<title>Agent Economy Proof Explorer | Ergo</title>", { headers: { "Content-Type": "text/html; charset=utf-8" } })
  assert.equal((await probePage(url, title)).ok, true)
})

test("both portal APIs include the preview session for internal proofs, omit it for third parties and prevent shared caching", async t => {
  previewEnvironment(t)
  const calls = []
  t.mock.method(global, "fetch", async (input, init) => {
    const url = new URL(input)
    const headers = new Headers(init.headers)
    calls.push({origin:url.origin, path:url.pathname, cookie:headers.get("cookie"), auth:headers.get("authorization"), redirect:init.redirect})
    if (url.pathname === "/agent-economy/proofs" || url.pathname === "/build/agent-payments/policy-playground") {
      const title = url.pathname.includes("proofs") ? "Agent Economy Proof Explorer" : "Wallet-Agent Policy Playground"
      return new Response(`<title>${title}</title>`, {headers:{"Content-Type":"text/html"}})
    }
    return Response.json({ok:true})
  })
  for (const api of ["live", "proofs"]) {
    calls.length = 0
    const response = await load(`@/app/api/agent-economy/${api}/route`).GET(requestFor(branch))
    assert.equal(response.headers.get("cache-control"), "private, no-store")
    assert.equal(response.status, 200)
    const local = calls.filter(c => c.origin === branch)
    const external = calls.filter(c => c.origin !== branch)
    assert.ok(local.length && external.length)
    assert.ok(local.every(c => c.cookie === privateCookie && c.redirect === "manual" && c.auth === null))
    assert.ok(external.every(c => c.cookie === null && c.auth === null))
    assert.ok(local.some(c => c.path === "/api/sage/activity"))
    assert.ok(!JSON.stringify(await response.json()).includes(privateCookie))
  }
})
