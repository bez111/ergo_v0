const { test } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "../..")
const load = require("jiti")(__filename, { alias: { "@": path.join(root, "src") }, cache: false })
const { infographics } = load("../../src/data/infographics")
const { glossaryTerms } = load("../../src/data/glossary")
const { filterInfographics, infographicEmbed } = load("../../src/lib/infographics")
const { rankByTags } = load("../../src/lib/rank-by-tags")
const { shareImage, DEFAULT_SHARE_IMAGE } = load("../../src/lib/seo/share-image")

test("the infographic gallery filters by topic and text, and sorts without changing its source", () => {
  const before = infographics.map((item) => item.slug)
  const privacy = filterInfographics(infographics, { category: "privacy-sigma" })
  assert.ok(privacy.length > 0 && privacy.every((item) => item.category === "privacy-sigma"))
  assert.ok(filterInfographics(infographics, { search: "  STORAGE rent " }).length > 0)
  assert.deepEqual(filterInfographics(infographics, { search: "no such text" }), [])
  const titles = filterInfographics(infographics, { sort: "alphabetical" }).map((item) => item.title)
  assert.deepEqual(titles, [...titles].sort((a, b) => a.localeCompare(b)))
  assert.deepEqual(infographics.map((item) => item.slug), before)
})

test("embed snippets work on other sites and keep quotes in titles intact", () => {
  const { html, markdown } = infographicEmbed({ slug: "x", fullImageUrl: "/infographics/x.avif", imageAlt: 'The "box" <model> & more' })
  assert.match(html, /src="https:\/\/www\.ergoblockchain\.org\/infographics\/x\.avif"/)
  assert.match(html, /alt="The &quot;box&quot; &lt;model> &amp; more"/)
  assert.match(markdown, /^\[!\[The "box" <model> & more\]\(https:\/\/www\.ergoblockchain\.org\/infographics\/x\.avif\)\]\(https:/)
})

test("share cards are JPG or PNG files that exist, since social networks ignore AVIF and SVG", () => {
  const sources = [undefined, DEFAULT_SHARE_IMAGE, ...infographics.flatMap((item) => [item.fullImageUrl, item.ogImageUrl])]
  for (const source of sources) {
    const card = shareImage(source)
    assert.match(card, /\.(?:jpe?g|png)$/)
    assert.ok(fs.existsSync(path.join(root, "public", card)), `${source} -> ${card}`)
  }
})

test("related content needs a shared word, not a shared letter", () => {
  const items = [{ id: "mining", tags: ["GPU mining"] }, { id: "pow", tags: ["Proof-of-Work"] }, { id: "both", tags: ["mining", "proof of work"] }]
  const rank = (...tags) => rankByTags(items, tags, (item) => item.tags, (a, b) => a.id.localeCompare(b.id)).map((item) => item.id)
  assert.deepEqual(rank("mining", "Proof of Work"), ["both", "mining", "pow"])
  assert.deepEqual(rank("min", "a", "work"), ["both", "pow"])
  assert.deepEqual(rank(""), [])
})

test("glossary hints on technology pages repeat the glossary", () => {
  const dir = path.join(root, "src/app/[locale]/technology")
  let checked = 0
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name, "page.tsx")
    if (!fs.existsSync(file)) continue
    for (const [, slug, rest] of fs.readFileSync(file, "utf8").matchAll(/<GlossaryLink slug="([^"]+)"([^>]*)>/g)) {
      const term = glossaryTerms.find((item) => item.slug === slug)
      assert.ok(term, `${name}: ${slug}`)
      const hint = rest.match(/hint="([^"]+)"/)?.[1]
      if (hint) assert.equal(hint, term.shortDefinition)
      checked++
    }
  }
  assert.ok(checked > 0)
})

// What a link to one of these pages has to speak about. A page that gets a new subject needs new links too.
const SUBJECTS = {
  "/agent-economy": /accepted work/i,
  "/agent-economy/architecture": /whole picture|agreement/i,
  "/agent-economy/vs": /x402|ERC-8183/,
  "/agent-economy/projects": /projects/i,
  "/agent-economy/status": /today/i,
  "/build/quickstart": /whole paid job|example/i,
}

test("links to the pages about paying agents promise what these pages contain", () => {
  const { topics } = load("../../src/data/topics")
  const { playbooks } = load("../../src/data/playbooks")
  const links = [
    ...topics.flatMap((topic) => [...topic.startHere, ...topic.buildWithIt, ...topic.philosophy, ...topic.relatedQuestions]),
    ...playbooks.flatMap((playbook) => playbook.steps.flatMap((step) => step.resources ?? [])),
  ].map((link) => ({ to: link.url ?? link.href, text: [link.title, link.question, link.description].filter(Boolean).join(". ") }))
  const wrong = links.filter(({ to, text }) => SUBJECTS[to] && !SUBJECTS[to].test(text))
  assert.deepEqual(wrong, [])
  for (const page of Object.keys(SUBJECTS)) assert.ok(links.some(({ to }) => to === page), `nothing leads to ${page}`)
})

test("articles about the contract show the contract as it is", () => {
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
  const contract = read("examples/pay-on-acceptance/job-payment.es").trimEnd()
  const { ergoTree, fingerprint } = JSON.parse(read("examples/pay-on-acceptance/recorded.json"))
  for (const language of ["", "ru/"]) {
    const article = read(`src/content/blog/${language}two-of-three-acceptance-contract-ergo.md`)
    assert.ok(article.includes("```scala\n" + contract + "\n```"), `${language}the contract differs`)
    assert.ok(article.includes(`\`${fingerprint}\``) && article.includes(String(ergoTree.length / 2)), `${language}the fingerprint or the size differs`)
  }
})
