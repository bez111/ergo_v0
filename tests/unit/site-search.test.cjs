const { test } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const root = path.resolve(__dirname, "../..")
const load = require("jiti")(__filename, { alias: { "@": path.join(root, "src") } })
const { buildSiteSearchIndex } = load("@/lib/site-search/index")
const { searchSite } = load("@/lib/site-search/match")
const index = buildSiteSearchIndex()
const top = (query, count = 3) => searchSite(query, index).slice(0, count).map(item => item.href)

test("the page about a subject comes first", () => {
  assert.equal(top("wallet")[0], "/wallet")
  assert.equal(top("storage rent")[0], "/learn/glossary/storage-rent")
  assert.equal(top("how to buy erg")[0], "/questions/how-to-buy-erg")
  assert.match(top("nautilus")[0], /nautilus/)
  assert.ok(top("x402", 5).some(href => href.startsWith("/blog/")), "blog posts are part of the search")
})

test("typing mistakes and split names still find the subject", () => {
  assert.ok(top("autolikos").includes("/docs/introduction/autolykos"))
  assert.ok(top("ergoscipt")[0].includes("ergoscript"))
  assert.equal(top("sigma usd")[0], "/learn/glossary/sigmausd")
})

test("unrelated words find nothing instead of random pages", () => {
  for (const query of ["cats", "zzzxxyyqqq", "", "   ", "?!", "()[]\\"]) assert.deepEqual(searchSite(query, index), [], query)
})

test("accents and letter case do not matter", () => {
  const items = [{ title: "Кошельки", href: "/wallet", section: "", type: "page", tags: ["кошелёк"] }]
  for (const query of ["КОШЕЛЁК", "кошелек", "кошельк"]) assert.equal(searchSite(query, items).length, 1, query)
})

test("every result points to one page of this site", () => {
  const seen = new Set()
  for (const { title, href, section, type } of index) {
    assert.ok(title && section && type && href.startsWith("/"), href)
    assert.ok(!seen.has(`${href} ${title}`), `${href} is listed twice`)
    seen.add(`${href} ${title}`)
  }
})
