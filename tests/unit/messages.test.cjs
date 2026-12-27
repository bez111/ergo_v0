const assert = require('node:assert/strict')
const { readdirSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const test = require('node:test')
const createJiti = require('jiti')

const root = join(__dirname, '../..')
const load = createJiti(__filename, { alias: { '@': join(root, 'src') }, cache: false })
const data = (name) => load(`../../src/data/${name}.ts`)
const byKey = (items, key) => Object.fromEntries(items.map((item) => [item[key], item]))

const messages = Object.fromEntries(readdirSync(join(root, 'messages')).filter((entry) => !entry.includes('.')).map((locale) => [
  locale,
  Object.assign({}, ...readdirSync(join(root, 'messages', locale)).map((file) => JSON.parse(readFileSync(join(root, 'messages', locale, file), 'utf8')))),
]))

function* texts(value, path = []) {
  if (typeof value === 'string') yield [path, value]
  else if (value && typeof value === 'object') for (const key of Object.keys(value)) yield* texts(value[key], [...path, key])
}
const at = (value, path) => path.reduce((node, key) => node?.[key], value)
const oneLine = (text) => text.replace(/\s+/g, ' ').trim()

// Sections whose English original lives in src/data.
const originals = {
  comparisonItems: byKey(data('comparisons').comparisons, 'slug'),
  infographicItems: byKey(data('infographics').infographics, 'slug'),
  faqData: byKey(data('faq').faqData, 'id'),
  topicsData: byKey(data('topics').topics, 'slug'),
}
const translatedFields = /\.(?:term|feature|ergo|competitor|shortDefinition|question|answer|content|ergoAdvantage|headline|subheadline|description|title|seoTitle|seoDescription|shortDescription|subtitle|heroStatement|introduction|whatMakesUnique|\d+)$/

test('texts have no leftovers of escaped code', () => {
  const broken = []
  for (const [locale, all] of Object.entries(messages)) {
    for (const [path, text] of texts(all)) {
      if (/\\$|\\[n'"]|<a href=\W*$/.test(text)) broken.push(`${locale} ${path.join('.')}: ${text.slice(-60)}`)
    }
  }
  assert.deepEqual(broken, [])
})

test('English texts repeat the data they come from', () => {
  const stale = []
  for (const [section, original] of Object.entries(originals)) {
    for (const [path, text] of texts(messages.en[section])) {
      const source = at(original, path)
      const name = `${section}.${path.join('.')}`
      if (typeof source === 'string' && translatedFields.test(name) && oneLine(source) !== oneLine(text)) stale.push(name)
    }
  }
  assert.deepEqual(stale, [])
})

test('every topic has all its terms in every language', () => {
  for (const [locale, all] of Object.entries(messages)) {
    for (const [slug, topic] of Object.entries(all.topicsData)) {
      assert.equal(topic.keyTerms.length, originals.topicsData[slug].keyTerms.length, `${locale} ${slug}`)
    }
  }
})

test('translations are whole sentences', () => {
  const cut = []
  for (const [locale, all] of Object.entries(messages)) {
    for (const section of Object.keys(originals)) {
      for (const [path, english] of texts(messages.en[section])) {
        const text = at(all[section], path)
        if (typeof text !== 'string' || !/[.!?]$/.test(english)) continue
        if (!/[.!?。！？…)）»”"’」]$/.test(text)) cut.push(`${locale} ${section}.${path.join('.')}: ${text.slice(-50)}`)
      }
    }
  }
  assert.deepEqual(cut, [])
})

test('every project for agents has its texts in every language', () => {
  const { agentProjects } = data('agent-projects')
  const slugs = agentProjects.map(({ slug }) => slug).sort()
  for (const [locale, all] of Object.entries(messages)) {
    const { items, stages, links } = all.projectsPage
    assert.deepEqual(Object.keys(items).sort(), slugs, locale)
    for (const { stage } of agentProjects) assert.ok(stages[stage], `${locale} ${stage}`)
    assert.deepEqual(Object.keys(links).sort(), ['about', 'code', 'payment'], locale)
  }
})
