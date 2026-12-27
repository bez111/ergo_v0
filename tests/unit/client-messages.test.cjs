const { test } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "../..")
const src = path.join(root, "src")
const load = require("jiti")(__filename, { cache: false })
const { pickMessages, SHARED_MESSAGES } = load("../../src/i18n/pick-messages")

const read = (file) => fs.readFileSync(file, "utf8")
const list = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(dir, entry.name)
  return entry.isDirectory() ? list(file) : file
})
const messagesOf = (locale) => Object.assign({}, ...list(path.join(root, "messages", locale)).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(read(file))))
const english = messagesOf("en")

/** Branches that a page or layout sends to the browser. */
function picksIn(code) {
  return [...code.matchAll(/(?:pick|messages)=\{(\[[^\]]*\])\}|const \w+_MESSAGES = (\[[^\]]*\])/g)]
    .flatMap((match) => [...(match[1] ?? match[2]).matchAll(/["']([^"']+)["']/g)].map((name) => name[1]))
}

test("a branch is copied without its siblings, and an unknown one stops the build", () => {
  const messages = { a: { b: { c: "1" }, d: "2" }, e: "3" }
  assert.deepEqual(pickMessages(messages, ["a.b", "e"]), { a: { b: { c: "1" } }, e: "3" })
  assert.throws(() => pickMessages(messages, ["a.x"]), /a\.x/)
})

test("each top-level message key lives in one file, so files cannot overwrite each other", () => {
  const owners = new Map()
  for (const file of list(path.join(root, "messages/en")).filter((name) => name.endsWith(".json"))) {
    for (const key of Object.keys(JSON.parse(read(file)))) owners.set(key, [...(owners.get(key) ?? []), path.basename(file)])
  }
  assert.deepEqual([...owners].filter(([, files]) => files.length > 1), [])
})

test("every page sends its client components the texts that they read, and nothing else", () => {
  const files = new Set(list(src).filter((file) => /\.tsx?$/.test(file)))
  const resolve = (from, spec) => {
    const base = spec.startsWith("@/") ? path.join(src, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null
    return base && [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((file) => files.has(file))
  }
  const importsOf = (file) => [...read(file).matchAll(/(?:from|import\()\s*["']([^"']+)["']/g)].map((match) => resolve(file, match[1])).filter(Boolean)
  const isClient = (file) => /^\s*(?:\/\*[\s\S]*?\*\/\s*)?["']use client["']/.test(read(file))
  const overlap = (name, branch) => name === branch || name.startsWith(`${branch}.`) || branch.startsWith(`${name}.`)

  const app = path.join(src, "app/[locale]")
  const known = new Set(Object.keys(english))
  const problems = []
  const unused = new Map()
  for (const page of list(app).filter((file) => path.basename(file) === "page.tsx")) {
    // The page and the layouts around it, without the root layout and its shared messages.
    const frame = [page]
    for (let dir = path.dirname(page); dir !== app; dir = path.dirname(dir)) {
      const layout = path.join(dir, "layout.tsx")
      if (files.has(layout)) frame.push(layout)
    }
    const picks = frame.flatMap((file) => picksIn(read(file)).map((branch) => ({ file, branch })))
    const sent = [...SHARED_MESSAGES, ...picks.map((pick) => pick.branch)]

    // A module runs in the browser when it, or a module that imports it, says "use client".
    const server = new Set(frame)
    const client = new Set()
    for (const file of server) for (const next of [file, ...importsOf(file)]) (isClient(next) ? client : server).add(next)
    for (const file of client) for (const next of importsOf(file)) client.add(next)

    const names = []
    for (const file of client) {
      for (const [, name] of read(file).matchAll(/useTranslations\(\s*["']([^"']+)["']/g)) {
        names.push(name)
        if (!known.has(name.split(".")[0])) problems.push(`${path.relative(root, file)}: unknown "${name}"`)
        if (!sent.some((branch) => overlap(name, branch))) problems.push(`${path.relative(app, page)} needs "${name}" for ${path.relative(src, file)}`)
      }
    }
    for (const { file, branch } of picks) {
      const key = `${path.relative(app, file)} sends "${branch}", which no client component reads`
      unused.set(key, (unused.get(key) ?? true) && !names.some((name) => overlap(name, branch)))
    }
  }
  assert.deepEqual([...new Set(problems)], [])
  assert.deepEqual([...unused].filter(([, never]) => never).map(([key]) => key), [])
})

test("the listed branches exist in every language", () => {
  const branches = [...SHARED_MESSAGES, ...list(src).filter((file) => file.endsWith(".tsx")).flatMap((file) => picksIn(read(file)))]
  for (const locale of fs.readdirSync(path.join(root, "messages"))) {
    if (fs.statSync(path.join(root, "messages", locale)).isDirectory()) pickMessages(messagesOf(locale), branches)
  }
})
