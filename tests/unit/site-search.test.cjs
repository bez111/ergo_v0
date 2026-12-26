const { test } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { createTranslator } = require("next-intl")
const root = path.resolve(__dirname, "../..")
const load = require("jiti")(__filename, { alias: { "@": path.join(root, "src") } })
const { buildSiteSearchIndex } = load("@/lib/site-search/index")
const { searchSite } = load("@/lib/site-search/match")

const languages = fs.readdirSync(path.join(root, "messages"))
const messagesOf = (locale) => {
  const dir = path.join(root, "messages", locale)
  return Object.assign({}, ...fs.readdirSync(dir).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))))
}
const translatorOf = (locale) => createTranslator({
  locale,
  messages: messagesOf(locale),
  onError: (error) => { throw error },
})
const indexes = Object.fromEntries(languages.map((locale) => [locale, buildSiteSearchIndex(translatorOf(locale), locale)]))
const find = (query, locale = "en", count = 3) => searchSite(query, indexes[locale]).slice(0, count).map((item) => item.href)

test("the page about a subject comes first", () => {
  assert.equal(find("wallet")[0], "/wallet")
  assert.equal(find("mining")[0], "/miners")
  assert.equal(find("storage rent")[0], "/technology/storage-rent")
  assert.equal(find("oracle pools")[0], "/technology/oracle-pools")
  assert.equal(find("how to buy erg")[0], "/use/get-erg")
  assert.ok(find("how to buy erg").includes("/questions/how-to-buy-erg"))
  assert.equal(find("ergo vs bitcoin")[0], "/compare/ergo-vs-bitcoin")
  assert.equal(find("rosen bridge")[0], "/ecosystem/rosen-bridge")
  assert.match(find("nautilus")[0], /nautilus/)
  assert.ok(find("x402", "en", 8).some((href) => href.startsWith("/blog/")), "blog posts are part of the search")
})

test("visitors find pages in their own language and by the English name", () => {
  const mining = {
    de: "Mining", en: "mining", es: "minería", fr: "minage", it: "mining", ja: "マイニング", "ko-kr": "채굴",
    "pt-br": "mineração", ru: "майнинг", tr: "madencilik", "zh-cn": "挖矿", "zh-tw": "挖礦",
  }
  for (const locale of languages) {
    assert.equal(find(mining[locale], locale)[0], "/miners", locale)
    assert.equal(find("mining", locale)[0], "/miners", locale)
  }
  assert.equal(find("сравнение с bitcoin", "ru")[0], "/compare/ergo-vs-bitcoin")
  assert.ok(find("кошельки", "ru").includes("/wallet"))
  assert.ok(find("кошелёк", "ru").includes("/wallet"))
  assert.ok(find("майнер", "ru", 5).includes("/miners"))
  assert.equal(find("как купить erg", "ru")[0], "/use/get-erg")
  assert.equal(find("wie kann ich ERG kaufen", "de")[0], "/use/get-erg")
})

test("every suggested search leads somewhere in every language", () => {
  for (const locale of languages) {
    const suggestions = messagesOf(locale).interfaceLabels.popularSearches.split(", ")
    assert.equal(suggestions.length, 10, locale)
    for (const query of suggestions) assert.ok(find(query, locale).length > 0, `${locale}: ${query}`)
  }
})

test("typing mistakes and split names still find the subject", () => {
  assert.ok(find("autolikos").includes("/docs/introduction/autolykos"))
  assert.ok(find("ergoscipt")[0].includes("ergoscript"))
  assert.match(find("sigma usd")[0], /sigmausd/)
})

test("unrelated words find nothing instead of random pages", () => {
  for (const query of ["cats", "zzzxxyyqqq", "", "   ", "?!", "()[]\\"]) assert.deepEqual(searchSite(query, indexes.en), [], query)
})

test("accents and letter case do not matter", () => {
  const items = [{ title: "Кошельки", href: "/wallet", section: "", type: "page", tags: ["кошелёк"] }]
  for (const query of ["КОШЕЛЁК", "кошелек", "кошельк"]) assert.equal(searchSite(query, items).length, 1, query)
})

test("every result names one page of this site", () => {
  for (const locale of languages) {
    const seen = new Set()
    for (const { title, href, section, type } of indexes[locale]) {
      assert.ok(title && section && type && href.startsWith("/"), `${locale} ${href}`)
      assert.ok(!seen.has(`${href} ${title}`), `${locale}: ${href} is listed twice`)
      seen.add(`${href} ${title}`)
    }
  }
})
