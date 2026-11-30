// Use the same search inventory and documentation policy as the rendered site.
const path = require("node:path")
const load = require("jiti")(__filename, { alias: { "@": path.resolve(__dirname, "../src") } })
const { buildDocsSearchIndex } = load("@/lib/docs-search-index")
const targets = new Set(buildDocsSearchIndex(key => key, "en").map(entry => entry.href))
const { shouldNoIndex } = load("@/lib/seo/noindex-config")
const documents = require("../src/lib/seo/docs-metadata.json")
const indexableDocs = Object.fromEntries(Object.keys(documents).map(route => [route, !shouldNoIndex(route)]))
process.stdout.write(JSON.stringify({ search: [...targets].sort(), indexableDocs }))
