/* Blog CMS storage against an in-memory stand-in for Vercel Blob. */
const { test, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const root = path.resolve(__dirname, "../..")
const load = require("jiti")(__filename, {
  alias: { "@": path.join(root, "src"), "server-only": require.resolve("next/dist/compiled/server-only/empty") },
})
process.env.BLOB_READ_WRITE_TOKEN = "offline"
const blobs = new Map()
let outage = false
const resolved = load.resolve("@vercel/blob")
require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports: {
  get: async key => {
    if (outage) throw new Error("storage offline")
    return blobs.has(key) ? { stream: new Response(blobs.get(key)).body } : null
  },
  put: async (key, body) => { blobs.set(key, body); return { url: `https://blob.invalid/${key}` } },
} }
const { getBlogCmsArticle, getBlogCmsIndex, saveBlogCmsArticle } = load("@/lib/blog-cms/storage")
const { parseBlogMarkdown } = load("@/lib/blog-cms/markdown")
const INDEX = "cms/blog/v1/index.json"
const save = (slug, extra = {}) => {
  const markdown = `---\ntitle: ${slug}\ndate: 2026-01-02\n---\nText of ${slug}.`
  return saveBlogCmsArticle({ markdown, parsed: parseBlogMarkdown(markdown, slug), status: "published", ...extra })
}
beforeEach(() => { blobs.clear(); outage = false })

test("an outage while saving never replaces the list of articles", async t => {
  t.mock.method(console, "error", () => {})
  await save("one")
  await save("two")
  const before = blobs.get(INDEX)
  outage = true
  await assert.rejects(save("three"), /storage offline/)
  assert.equal(blobs.get(INDEX), before)
  assert.deepEqual((await getBlogCmsIndex()).entries, [], "readers get an empty list, not an error")
  await assert.rejects(getBlogCmsArticle("one"), /storage offline/)

  outage = false
  blobs.set(INDEX, "{}")
  await assert.rejects(save("three"), /no entries list/)
  blobs.set(INDEX, before)
  await save("three")
  assert.deepEqual((await getBlogCmsIndex()).entries.map(entry => entry.slug).sort(), ["one", "three", "two"])
})

test("readers see published articles, never drafts", async () => {
  await save("public")
  await save("secret", { status: "draft" })
  assert.equal((await getBlogCmsArticle("public")).body.trim(), "Text of public.")
  assert.equal(await getBlogCmsArticle("secret"), null)
  assert.equal(await getBlogCmsArticle("unknown"), null)
  assert.ok(await getBlogCmsArticle("secret", { includeDrafts: true }))
})

test("a new hero picture gets a new address, the same picture keeps it", async () => {
  const hero = text => ({ hero: { alt: "", jpg: Buffer.from(text), webp: Buffer.from(text) } })
  const first = await save("post", hero("a"))
  const second = await save("post", hero("b"))
  assert.notEqual(first.hero.jpgUrl, second.hero.jpgUrl)
  assert.equal((await save("post", hero("b"))).hero.jpgUrl, second.hero.jpgUrl)
  assert.equal((await save("post")).hero.jpgUrl, second.hero.jpgUrl, "an edit without a picture keeps the hero")
})

test("front matter is data, never code", () => {
  for (const language of ["js", "javascript"]) {
    assert.throws(() => parseBlogMarkdown(`---${language}\n{ title: (globalThis.frontMatterRan = true) }\n---\nText`), /must be YAML/)
  }
  assert.equal(globalThis.frontMatterRan, undefined)
  assert.equal(parseBlogMarkdown("---\ntitle: Fine\n---\nText").title, "Fine")
})

test("JSON-LD keeps a closing script tag inside the data", () => {
  const { serializeJsonLd } = load("@/lib/seo/json-ld")
  const data = { name: "</script><script>alert(1)</script><!--" }
  assert.doesNotMatch(serializeJsonLd(data), /</)
  assert.deepEqual(JSON.parse(serializeJsonLd(data)), data)
})
