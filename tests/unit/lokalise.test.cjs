 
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

test('new reviewed tool keys and files are imported while documentation and unreviewed content stay intact', t => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ergo-lokalise-new-files-'));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  const catalog = path.join(scratch, 'messages');
  const bundle = path.join(scratch, 'bundle');
  function write(directory, file, value) {
    fs.mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    fs.writeFileSync(path.join(directory, file), JSON.stringify(value));
  }
  const sources = {
    'tools_v2.json': { tools: { title: 'Title', labels: ['A', 'B'], enabled: true }, version: 2 },
    'developers.json': { docs: { text: 'English docs' }, docsMenu: { title: 'Docs' }, docsResources: { title: 'Resources' }, editor: { label: 'A' } },
    'docs-example.json': { tutorial: { text: 'English' } },
  };
  for (const [name, value] of Object.entries(sources)) write(catalog, 'en/' + name, value);
  const existing = { ...sources['developers.json'], editor: { label: 'Existant' } };
  write(catalog, 'fr/developers.json', existing);
  write(catalog, 'fr/docs-example.json', sources['docs-example.json']);
  const archiveFiles = {
    'fr/tools_v2.json': { tools: { title: 'Titre', labels: { '@0': 'Un', '@1': 'Deux' }, removed: 'Ignore' } },
    'fr/en.json': { docs: { text: 'Historique' }, editor: { label: 'Legacy' } },
    'fr/developers.json': { docs: { text: 'Remplacer' }, docsMenu: { title: 'Remplacer' }, docsResources: { title: 'Remplacer' }, editor: { label: 'Éditeur' } },
    'fr/docs-example.json': { tutorial: { text: 'Remplacer' } },
  };
  for (const [name, value] of Object.entries(archiveFiles)) write(bundle, name, value);
  const zip = path.join(scratch, 'reviewed.zip');
  execFileSync('zip', ['-q', zip, ...Object.keys(archiveFiles)], { cwd: bundle });
  assert.deepEqual(importBundle(zip, catalog).sort(), ['fr/developers.json','fr/tools_v2.json']);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(catalog, 'fr/tools_v2.json'))), {
    tools: { title: 'Titre', labels: ['Un','Deux'], enabled: true }, version: 2,
  });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(catalog, 'fr/developers.json'))), {
    ...existing, editor: { label: 'Éditeur' },
  });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(catalog, 'fr/docs-example.json'))), sources['docs-example.json']);
  assert.deepEqual(importBundle(zip, catalog), []);
});

test('remote dry-run uses metadata GETs only and reports source files and missing project languages', async t => {
  const { main, sourceCatalog } = require('../../scripts/lokalise-cli');
  const project = 'test-project-id';
  const saved = ['LOKALISE_PROJECT_ID','LOKALISE_API_TOKEN'].map(key => [key, process.env[key]]);
  t.after(() => { for (const [key,value] of saved) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  process.env.LOKALISE_PROJECT_ID = project;
  process.env.LOKALISE_API_TOKEN = 'offline-fixture-token';
  const calls = [];
  const messages = [];
  t.mock.method(console, 'log', (...values) => messages.push(values.join(' ')));
  t.mock.method(global, 'fetch', async (url, options) => {
    const parsed = new URL(url);
    assert.equal(options.method, 'GET');
    assert.equal(parsed.origin, 'https://api.lokalise.com');
    assert.equal(options.redirect, 'error');
    calls.push(parsed.pathname);
    if (parsed.pathname.endsWith('/files')) return Response.json({ files: [{ filename:'common.json' }] });
    if (parsed.pathname.endsWith('/languages')) return Response.json({ languages: [{ lang_iso:'en' }, { lang_iso:'ko' }] });
    return Response.json({ project_id: project, base_language_iso:'en' });
  });
  await main('sync', ['--dry-run']);
  assert.equal(calls.length, 3);
  assert.ok(messages.some(line => line.includes('Live access verified')));
  assert.ok(messages.some(line => line.includes('New source filenames') && line.includes('developers.json')));
  assert.ok(messages.some(line => line.includes('Languages absent') && line.includes('fr') && !line.includes('ko-kr')));
  await assert.rejects(main('upload', ['--dryrun']), /Unsupported arguments/);
  const source = sourceCatalog();
  assert.ok(source.get('common.json').navigation);
  for (const key of ['docs','docsMenu','docsResources']) assert.equal(Object.hasOwn(source.get('developers.json'), key), false);
  assert.equal(calls.length, 3);
});

test('seed-tools validates all project language codes before any uploads and preserves existing values on retries', async t => {
  const { main } = require('../../scripts/lokalise-cli');
  const project = 'seed-fixture';
  const languages = ['en', 'ru', 'zh_Hans', 'zh_Hant', 'tr', 'ko', 'es', 'pt_BR', 'ja', 'de', 'fr', 'it'];
  const localCodes = { ko: 'ko-kr', pt_BR: 'pt-br', zh_Hans: 'zh-cn', zh_Hant: 'zh-tw' };
  const envKeys = ['LOKALISE_PROJECT_ID', 'LOKALISE_API_TOKEN'];
  const previous = envKeys.map(key => process.env[key]);
  t.after(() => envKeys.forEach((key, index) => {
    if (previous[index] === undefined) delete process.env[key];
    else process.env[key] = previous[index];
  }));
  process.env.LOKALISE_PROJECT_ID = project;
  process.env.LOKALISE_API_TOKEN = 'offline-seed-token';

  const uploads = [];
  const stored = new Map([['fr', 'Previously reviewed French text']]);
  let projectLanguages = languages.filter(code => code !== 'ko');
  let baseLanguage = 'en';
  t.mock.method(console, 'log', () => {});
  t.mock.method(global, 'fetch', async (resource, options) => {
    const url = new URL(resource);
    assert.equal(url.origin, 'https://api.lokalise.com');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers['X-Api-Token'], 'offline-seed-token');
    assert.ok(url.pathname.startsWith('/api2/projects/' + project));
    const endpoint = url.pathname.slice(('/api2/projects/' + project).length);
    if (options.method === 'GET') {
      if (endpoint === '') return Response.json({ project_id: project, base_language_iso: baseLanguage });
      if (endpoint === '/languages') return Response.json({ languages: projectLanguages.map(lang_iso => ({ lang_iso })) });
      assert.match(endpoint, /^\/processes\/seed-\d+$/);
      return Response.json({ process: { status: 'finished', details: {} } });
    }
    assert.equal(options.method, 'POST');
    assert.equal(endpoint, '/files/upload');
    const payload = JSON.parse(options.body);
    assert.equal(payload.filename, 'developer-tools.json');
    assert.ok(languages.includes(payload.lang_iso));
    assert.equal(payload.skip_detect_lang_iso, true);
    assert.equal(payload.distinguish_by_file, true);
    assert.equal(payload.replace_modified, false);
    assert.equal(payload.cleanup_mode, false);
    assert.equal(payload.use_automations, false);
    assert.equal(payload.apply_tm, false);
    assert.equal(payload.convert_placeholders, false);
    assert.equal(payload.custom_translation_status_ids, undefined);
    const locale = localCodes[payload.lang_iso] || payload.lang_iso;
    const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../../messages', locale, payload.filename)));
    const imported = JSON.parse(Buffer.from(payload.data, 'base64').toString('utf8'));
    assert.deepEqual(imported, stringsForUpload(catalog));
    if (!stored.has(payload.lang_iso)) stored.set(payload.lang_iso, imported.developerTools.playground.example);
    uploads.push(payload.lang_iso);
    return Response.json({ process: { process_id: 'seed-' + uploads.length } }, { status: 202 });
  });

  await assert.rejects(main('seed-tools'), /ko-kr, found 0/);
  projectLanguages = [...languages, 'zh_CN'];
  await assert.rejects(main('seed-tools'), /zh-cn, found 2/);
  projectLanguages = languages;
  baseLanguage = 'es';
  await assert.rejects(main('seed-tools'), /English-source project/);
  baseLanguage = 'en';
  await main('seed-tools', ['--dry-run']);
  assert.deepEqual(uploads, []);
  for (let attempt = 0; attempt < 2; attempt++) {
    await main('seed-tools');
    const submitted = uploads.slice(attempt * languages.length);
    assert.equal(submitted[0], 'en');
    assert.deepEqual(submitted.toSorted(), languages.toSorted());
    assert.equal(stored.get('fr'), 'Previously reviewed French text');
    assert.equal(stored.size, languages.length);
  }
});

test('push-translations sends every file in every language and replaces older texts', async t => {
  const { main, sourceCatalog } = require('../../scripts/lokalise-cli');
  const envKeys = ['LOKALISE_PROJECT_ID', 'LOKALISE_API_TOKEN'];
  const previous = envKeys.map(key => process.env[key]);
  t.after(() => envKeys.forEach((key, index) => {
    if (previous[index] === undefined) delete process.env[key];
    else process.env[key] = previous[index];
  }));
  process.env.LOKALISE_PROJECT_ID = 'push-fixture';
  process.env.LOKALISE_API_TOKEN = 'offline-push-token';
  const languages = ['en', 'ru', 'zh_CN', 'zh_TW', 'tr', 'ko', 'es', 'pt_BR', 'ja', 'de', 'fr', 'it'];
  const uploads = [];
  t.mock.method(console, 'log', () => {});
  t.mock.method(global, 'fetch', async (resource, options) => {
    const { pathname } = new URL(resource);
    if (options.method === 'GET') {
      if (pathname.endsWith('/languages')) return Response.json({ languages: languages.map(lang_iso => ({ lang_iso })) });
      if (pathname.includes('/processes/')) return Response.json({ process: { status: 'finished', details: {} } });
      return Response.json({ project_id: 'push-fixture', base_language_iso: 'en' });
    }
    const payload = JSON.parse(options.body);
    assert.equal(payload.replace_modified, true);
    assert.equal(payload.cleanup_mode, false);
    const data = JSON.parse(Buffer.from(payload.data, 'base64').toString('utf8'));
    for (const root of ['docs', 'docsMenu', 'docsResources']) assert.ok(!Object.hasOwn(data, root), payload.filename + ' ' + root);
    uploads.push([payload.filename, payload.lang_iso]);
    return Response.json({ process: { process_id: 'push-' + uploads.length } }, { status: 202 });
  });

  await main('push-translations', ['--dry-run']);
  assert.equal(uploads.length, 0);
  await main('push-translations');
  const files = [...sourceCatalog().keys()];
  assert.equal(uploads.length, files.length * languages.length);
  for (const file of files) {
    const sent = uploads.filter(([name]) => name === file).map(([, language]) => language);
    assert.equal(sent[0], 'en');
    assert.deepEqual(sent.toSorted(), languages.toSorted());
  }
});

test('a restricted PR token leaves a fast-forwardable translation branch and manual compare link', async t => {
  const { saveTranslationBranch, proposeTranslationBranch } = require('../../scripts/lokalise-pr.cjs');
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ergo-translation-pr-'));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  const remote = path.join(scratch, 'remote.git');
  const checkout = path.join(scratch, 'work');
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
  git(scratch, 'init', '--bare', '--initial-branch=main', remote);
  git(scratch, 'init', '--initial-branch=main', checkout);
  git(checkout, 'config', 'user.name', 'Test');
  git(checkout, 'config', 'user.email', 'test@example.invalid');
  git(checkout, 'remote', 'add', 'origin', remote);
  const file = 'messages/fr/example.json';
  fs.mkdirSync(path.join(checkout, 'messages/fr'), { recursive: true });
  fs.writeFileSync(path.join(checkout,file), '{}');
  git(checkout, 'add', file);
  git(checkout, 'commit', '-m', 'Base');
  git(checkout, 'push', 'origin', 'main');
  const original = git(remote, 'rev-parse', 'main');
  assert.equal(saveTranslationBranch(checkout, 'main', 'main'), null);
  fs.writeFileSync(path.join(checkout,file), '{"label":"Bonjour"}');
  const branch = saveTranslationBranch(checkout, 'main', 'main');
  assert.equal(branch, 'lokalise/translation-update');
  const first = git(remote, 'rev-parse', branch);
  assert.equal(git(remote, 'show', branch + ':' + file), '{"label":"Bonjour"}');
  assert.equal(saveTranslationBranch(checkout, 'main', 'main'), branch);
  assert.equal(git(remote, 'rev-parse', branch), first);
  fs.writeFileSync(path.join(checkout,file), '{"label":"Bienvenue"}');
  saveTranslationBranch(checkout, 'main', 'main');
  assert.equal(git(remote, 'merge-base', '--is-ancestor', first, branch), '');
  assert.equal(git(remote, 'show', branch + ':' + file), '{"label":"Bienvenue"}');
  assert.equal(git(remote, 'rev-parse', 'main'), original);

  const context = { repository: 'org/repo', branch, base: 'main', token:'test-token',
    api:'https://api.github.com', server:'https://github.com' };
  let responseCode = 403;
  let message = 'GitHub Actions is not permitted to create or approve pull requests.';
  let alreadyOpen = false;
  const existingUrl = 'https://github.com/org/repo/pull/7';
  const createdUrl = 'https://github.com/org/repo/pull/8';
  t.mock.method(global, 'fetch', async (url, options) => {
    assert.equal(new URL(url).origin, 'https://api.github.com');
    assert.equal(options.redirect, 'error');
    if (options.method !== 'POST') {
      const query = new URL(url).searchParams;
      assert.equal(query.get('base'), 'main');
      assert.equal(query.get('head'), 'org:' + branch);
      return Response.json(alreadyOpen ? [{ html_url: existingUrl }] : []);
    }
    assert.equal(alreadyOpen, false);
    const body = JSON.parse(options.body);
    assert.equal(body.base, 'main');
    assert.equal(body.head, branch);
    return Response.json(responseCode === 201 ? { html_url: createdUrl } : { message }, { status: responseCode });
  });
  const manual = await proposeTranslationBranch(context);
  assert.ok(manual.includes('https://github.com/org/repo/compare/main...lokalise%2Ftranslation-update?expand=1'));
  message = 'Resource not accessible by integration';
  await assert.rejects(proposeTranslationBranch(context), /HTTP 403 Resource not accessible/);
  responseCode = 500;
  await assert.rejects(proposeTranslationBranch(context), /HTTP 500/);
  responseCode = 201;
  assert.ok((await proposeTranslationBranch(context)).includes(createdUrl));
  alreadyOpen = true;
  assert.ok((await proposeTranslationBranch(context)).includes(existingUrl));
});
