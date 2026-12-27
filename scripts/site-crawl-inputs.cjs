// Use the same search inventory and documentation policy as the rendered site.
const path = require("node:path")
const load = require("jiti")(__filename, { alias: { "@": path.resolve(__dirname, "../src") } })
const { buildSiteSearchIndex } = load("@/lib/site-search/index")
// Only the addresses are needed here, so the texts can stay as keys.
const texts = Object.assign(key => key, { raw: () => ({}) })
const targets = new Set(buildSiteSearchIndex(texts, "en").map(entry => entry.href))
const { shouldNoIndex } = load("@/lib/seo/noindex-config")
const documents = require("../src/lib/seo/docs-metadata.json")
const indexableDocs = Object.fromEntries(Object.keys(documents).map(route => [route, !shouldNoIndex(route)]))
process.stdout.write(JSON.stringify({ search: [...targets].sort(), indexableDocs }))
