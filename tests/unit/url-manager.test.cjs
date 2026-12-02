const { test } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const ts = require("typescript")
require("next/dist/server/node-environment")
const { NextRequest } = require("next/server")
const { unstable_getResponseFromNextConfig } = require("next/experimental/testing/server")

const origin = "https://www.ergoblockchain.org"
// Test the site's default host. Blog metadata may read uploaded posts when a CMS is configured.
delete process.env.NEXT_PUBLIC_SITE_URL
delete process.env.BLOB_READ_WRITE_TOKEN

const load = require("jiti")(__filename, {
  alias: { "@": path.resolve(__dirname, "../../src"), "server-only": require.resolve("next/dist/compiled/server-only/empty") },
  extensions: [".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".json"],
  // The real blog route imports TSX components, even when only generating metadata.
  transform({ source, filename }) {
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    })
    return { code: outputText }
  },
  cache: false,
})
const { getCanonicalUrl, getAlternates } = load("@/lib/seo/metadata")
const { shouldNoIndex } = load("@/lib/seo/noindex-config")
const { proxy } = load("@/proxy")
const { docsPathHeader } = load("@/i18n/routing")
const nextConfig = load("../../next.config.ts").default

test("home and documentation canonicals use the public host and the effective locale", () => {
  assert.equal(getCanonicalUrl("/", "en"), origin + "/")
  assert.equal(getCanonicalUrl("/", "ru"), origin + "/ru")
  assert.equal(getCanonicalUrl("/docs/introduction", "en"), origin + "/docs/introduction")
  assert.equal(getCanonicalUrl("/docs/introduction", "ru"), origin + "/docs/introduction")
})

test("an English-only page keeps its English canonical and omits untranslated alternates", () => {
  assert.deepEqual(getAlternates("/legal/privacy", "ru"), { canonical: origin + "/legal/privacy" })
})

test("Next.js permanently redirects the legacy use-case URL to the current privacy page", async () => {
  const response = await unstable_getResponseFromNextConfig({ nextConfig, url: origin + "/use/use-cases/privacy" })
  assert.equal(response.status, 308)
  assert.equal(response.headers.get("location"), origin + "/use/privacy")
})

test("Next.js strips a trailing slash from the blog URL", async () => {
  const response = await unstable_getResponseFromNextConfig({ nextConfig, url: origin + "/blog/" })
  assert.equal(response.status, 308)
  assert.equal(response.headers.get("location"), origin + "/blog")
})

test("localized documentation bookmarks redirect to English while preserving query parameters", async () => {
  const url = origin + "/ru/docs/developers/anatomy/transactions/chained.md?ref=guide"
  const response = await unstable_getResponseFromNextConfig({ nextConfig, url })
  assert.equal(response.status, 308)
  assert.equal(response.headers.get("location"), origin + "/docs/developers/anatomy/transactions/chained?ref=guide")
  const canonical = proxy(new NextRequest(response.headers.get("location")))
  assert.equal(canonical.headers.get("location"), origin + "/docs/developers/data-model-apis/composing/chained-transaction?ref=guide")
})

test("a current document keeps its public URL and forwards its own path to metadata", () => {
  const request = new NextRequest(origin + "/docs/introduction?ref=guide")
  const response = proxy(request)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get("location"), null)
  assert.equal(response.headers.get("x-middleware-request-" + docsPathHeader), "/docs/introduction")
  assert.equal(response.headers.get("x-middleware-rewrite"), origin + "/en/docs/introduction?ref=guide")
})

test("site indexing rules include hubs and exclude utility URLs and designated deep docs", () => {
  for (const route of ["/", "/blog", "/docs", "/fr/docs/developers/cryptographic-primitives"]) {
    assert.equal(shouldNoIndex(route), false, route)
  }
  for (const route of ["/api/health", "/_next/static/chunk.js", "/docs/introduction/roadmap", "/ru/docs/introduction/roadmap"]) {
    assert.equal(shouldNoIndex(route), true, route)
  }
})

test("the blog sets the first-page canonical and excludes later pages and unknown parameters from indexing", async () => {
  const { generateMetadata } = load("@/app/[locale]/blog/page.tsx")
  for (const [params, index] of [[{}, true], [{ page: "1" }, true], [{ page: "2" }, false], [{ ref: "example" }, false]]) {
    const metadata = await generateMetadata({ searchParams: Promise.resolve(params) })
    assert.equal(metadata.alternates.canonical, origin + "/blog")
    assert.equal(metadata.robots.index, index, JSON.stringify(params))
    assert.equal(metadata.robots.follow, true)
  }
})
