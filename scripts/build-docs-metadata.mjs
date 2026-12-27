import { existsSync } from "node:fs"
import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const root = fileURLToPath(new URL("../src/app/[locale]/docs/", import.meta.url))
const output = new URL("../src/lib/seo/docs-metadata.json", import.meta.url)
const records = {}

// JSX text and inline emphasis/links are content. Ignore icons, attributes,
// comments and computed expressions so implementation details never leak into snippets.
function textOf(node) {
  if (ts.isJsxText(node) || ts.isStringLiteral(node)) return node.text
  if (ts.isJsxExpression(node) && node.expression) return textOf(node.expression)
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) return node.children.map(textOf).join("")
  return ""
}

function clean(value) {
  const entities = { amp: "&", quot: '"', apos: "'", "#39": "'", lt: "<", gt: ">", nbsp: " " }
  return value.replace(/&(amp|quot|apos|#39|lt|gt|nbsp);/g, (_, name) => entities[name]).replace(/\s+/g, " ").trim()
}

function label(slug) {
  return slug.split("-").map(word => word[0]?.toUpperCase() + word.slice(1)).join(" ")
}

function snippet(text) {
  if (text.length <= 180) return text
  const firstSentence = text.match(/^.{38,178}?[.!?](?=\s)/u)
  if (firstSentence) return firstSentence[0]
  return text.slice(0, 179).replace(/\s+\S*$/, "").replace(/[,;:]$/, "") + "…"
}

async function collect(directory) {
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name, "en"))) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      await collect(file)
      continue
    }
    if (entry.name !== "page.tsx") continue
    const route = ["/docs", ...path.relative(root, directory).split(path.sep).filter(Boolean)].join("/")
    const segments = route.split("/")
    // Interactive pages keep their text in client.tsx next to a small server page.
    const client = path.join(directory, "client.tsx")
    const source = ts.createSourceFile(file, await readFile(existsSync(client) ? client : file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    let title = "", lead = ""
    const headings = []
    function visit(node) {
      if (ts.isJsxElement(node)) {
        const tag = node.openingElement.tagName.getText(source)
        if (["h1", "h2", "p", "div"].includes(tag)) {
          const text = clean(textOf(node))
          if (tag === "h1" && !title) title = text
          if (tag === "h2" && text) headings.push(text)
          const proseDiv = tag === "div" && node.children.every(child =>
            !ts.isJsxElement(child) || ["em", "strong", "b", "code", "span", "a", "Link"].includes(child.openingElement.tagName.getText(source)))
          if ((tag === "p" || proseDiv) && !lead && title && text.length >= 35) lead = text
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
    title ||= label(segments.at(-1))
    const context = label(segments.at(-2) || "Ergo")
    const description = lead || (headings.length ? title + ". Topics include " + headings.slice(0, 3).join(", ") + "." : title + " in the Ergo " + context + " documentation.")
    records[route] = { title, description: snippet(description) }
  }
}

await collect(root)
// Disambiguate identically titled reference pages in different topic branches.
const groups = Map.groupBy(Object.keys(records), route => records[route].title)
for (const routes of groups.values()) {
  if (routes.length < 2) continue
  for (const route of routes) {
    const parts = route.split("/").filter(Boolean)
    const others = routes.filter(other => other !== route).map(other => other.split("/"))
    const qualifier = [...parts.slice(0, -1).reverse(), parts.at(-1)].find(part => others.every(other => !other.includes(part)))
    records[route].title += " — " + (qualifier ? label(qualifier) : parts.slice(1).map(label).join(" / "))
  }
}
const data = JSON.stringify(records, null, 2) + "\n"
if (await readFile(output, "utf8").catch(() => "") !== data) await writeFile(output, data)
console.log(`Indexed metadata for ${Object.keys(records).length} documentation pages.`)
