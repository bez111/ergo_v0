/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS tests exercise the CLI module directly. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { test } = require('node:test');
const { stringsForUpload, applyReviewed, importBundle } = require('../../scripts/lokalise-cli');

test('partial reviewed arrays retain their indexes and preserve non-translatable data', () => {
  const source = { items: ['first', 'second'], enabled: true, count: 2 };
  assert.deepEqual(stringsForUpload(source), { items: { '@0': 'first', '@1': 'second' } });
  const local = { items: ['primero', 'segundo'], enabled: true, count: 2 };
  assert.deepEqual(applyReviewed(source, local, { items: { '@1': 'siguiente' }, enabled: 'yes' }, 'es/example'), {
    items: ['primero', 'siguiente'], enabled: true, count: 2,
  });
  assert.throws(() => applyReviewed(source, local, { items: ['ambiguous'] }, 'es/example'), /Invalid/);
});

test('reviewed bundle merges by locale and file and a repeat import changes nothing', t => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ergo-lokalise-test-'));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  const catalog = path.join(scratch, 'messages');
  fs.cpSync(path.join(__dirname, '../../messages'), catalog, { recursive: true });
  const bundle = path.join(scratch, 'bundle');
  const files = {
    'pt_BR/en.json': { hero: { portal: { headline: 'legacy', intro: 'legacy intro' } }, questionsData: { dummy: 'ambiguous' } },
    'pt_BR/home.json': { hero: { portal: { headline: 'reviewed headline' } } },
    'en/home.json': { hero: { portal: { headline: 'do not change source' } } },
  };
  for (const [name, value] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(bundle, name)), { recursive: true });
    fs.writeFileSync(path.join(bundle, name), JSON.stringify(value));
  }
  const zip = path.join(scratch, 'reviewed.zip');
  execFileSync('zip', ['-q', zip, ...Object.keys(files)], { cwd: bundle });
  const english = fs.readFileSync(path.join(catalog, 'en/home.json'), 'utf8');
  assert.deepEqual(importBundle(zip, catalog), [path.join('pt-br', 'home.json')]);
  const updated = JSON.parse(fs.readFileSync(path.join(catalog, 'pt-br/home.json')));
  assert.equal(updated.hero.portal.headline, 'reviewed headline');
  assert.equal(updated.hero.portal.intro, 'legacy intro');
  assert.equal(fs.readFileSync(path.join(catalog, 'en/home.json'), 'utf8'), english);
  assert.deepEqual(importBundle(zip, catalog), []);
});
