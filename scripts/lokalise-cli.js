#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const config = require('../lokalise.config');

const root = path.resolve(__dirname, '..');
const messages = path.join(root, 'messages');
// Documentation is maintained in English. Navigation labels pointing to it are part of the UI.
const documentationRoots = new Set(['docs', 'docsMenu', 'docsResources']);
function sourceCatalog(catalog = messages) {
  const entries = fs.readdirSync(path.join(catalog, 'en'), { withFileTypes: true });
  return new Map(entries.filter(entry => entry.isFile() && entry.name.endsWith('.json') && !/^docs(?:-|\.json$)/i.test(entry.name))
    .map(entry => entry.name).sort().map(filename => {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(filename) || filename === 'en.json') {
        throw Error('Unsupported namespace filename: ' + filename);
      }
      const data = readJson(path.join(catalog, 'en', filename));
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Invalid source catalog: ' + filename);
      return [filename, Object.fromEntries(Object.entries(data).filter(([key]) => !documentationRoots.has(key)))];
    }).filter(([, data]) => Object.keys(data).length));
}
function catalogLocales(catalog) {
  return fs.readdirSync(catalog, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
}
const localeAliases = { ko: 'ko-kr', 'zh-hans': 'zh-cn', 'zh-hant': 'zh-tw' };
function websiteLocale(iso) {
  const code = iso.replaceAll('_', '-').toLowerCase();
  return localeAliases[code] || code;
}
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

async function request(endpoint, body) {
  const { LOKALISE_PROJECT_ID: projectId, LOKALISE_API_TOKEN: token } = process.env;
  if (!projectId || !token) throw Error('Set LOKALISE_PROJECT_ID and LOKALISE_API_TOKEN for remote commands.');
  const response = await fetch('https://api.lokalise.com/api2/projects/' + encodeURIComponent(projectId) + endpoint, {
    method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(60_000),
    headers: { 'X-Api-Token': token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw Error(`Lokalise ${endpoint}: HTTP ${response.status}`);
  return response.json();
}

async function waitForProcess(id) {
  if (!id) throw Error('Lokalise did not return a process ID.');
  const deadline = Date.now() + 15 * 60_000;
  while (Date.now() < deadline) {
    const { process: job } = await request('/processes/' + encodeURIComponent(id));
    if (job.status === 'finished') return job.details;
    if (['failed', 'cancelled'].includes(job.status)) throw Error(`Lokalise process ${id}: ${job.status}`);
    await delay(3000);
  }
  throw Error('Timed out waiting for Lokalise process ' + id);
}

// A reviewed-only export can omit individual array items. Named indexes keep the
// original position intact when Lokalise serializes a partial JSON object.
function stringsForUpload(node) {
  if (typeof node === 'string') return node;
  if (!node || typeof node !== 'object') return undefined;
  return Object.fromEntries(Object.entries(node).map(([key, value]) =>
    [Array.isArray(node) ? '@' + key : key, stringsForUpload(value)]
  ).filter(([, value]) => value !== undefined));
}

async function uploadFile(filename, source, options) {
  const data = Buffer.from(JSON.stringify(stringsForUpload(source))).toString('base64');
  const result = await request('/files/upload', { ...config.upload, ...options, filename, data });
  await waitForProcess(result.process?.process_id);
  console.log('Uploaded', filename, 'for', options.lang_iso);
}

async function upload() {
  for (const [filename, source] of sourceCatalog()) {
    await uploadFile(filename, source, { lang_iso: 'en' });
  }
}

async function checkProject() {
  const project = await request('');
  if (project.project_id !== process.env.LOKALISE_PROJECT_ID.split(':')[0] || project.base_language_iso !== 'en') {
    throw Error('Configured Lokalise project does not identify itself as the selected English-source project.');
  }
}

async function projectLanguages() {
  const codes = [];
  for (let page = 1; ; page++) {
    const { languages } = await request('/languages?limit=500&page=' + page);
    for (const language of languages) codes.push(language.lang_iso);
    if (languages.length < 500) return codes;
  }
}

// Sends the English source and every translation of the given files.
async function seed(filenames, { dryRun = false, replace = false, roots } = {}) {
  // Upload the base language first, so every target maps to the same namespaced keys.
  const locales = ['en', ...catalogLocales(messages).filter(locale => locale !== 'en').sort()];
  const wanted = key => roots ? roots.includes(key) : !documentationRoots.has(key);
  const catalogs = filenames.map(filename => ({ filename, sources: locales.map(locale => {
    const source = Object.fromEntries(Object.entries(readJson(path.join(messages, locale, filename))).filter(([key]) => wanted(key)));
    if (!Object.values(source).some(value => value && Object.keys(value).length)) throw Error('Empty catalog: ' + locale + '/' + filename);
    return { locale, source };
  }) }));
  if (dryRun && (!process.env.LOKALISE_PROJECT_ID || !process.env.LOKALISE_API_TOKEN)) {
    console.log('Offline seed plan for', filenames.join(', '), 'in', locales.join(', '));
    return;
  }

  await checkProject();
  const languages = await projectLanguages();
  // Resolve every target before creating the first import job. A project may use custom ISO codes.
  const targets = new Map(locales.map(locale => {
    const candidates = languages.filter(iso => websiteLocale(iso) === locale);
    if (candidates.length !== 1) throw Error('Expected one Lokalise language for ' + locale + ', found ' + candidates.length);
    return [locale, candidates[0]];
  }));
  if (dryRun) {
    console.log('Seed targets verified for', filenames.join(', '), ':', [...targets.values()].join(', '));
    return;
  }
  for (const { filename, sources } of catalogs) {
    for (const { locale, source } of sources) {
      await uploadFile(filename, source, { lang_iso: targets.get(locale), skip_detect_lang_iso: true, replace_modified: replace });
    }
  }
}

const seedTools = dryRun => seed(['developer-tools.json'], { dryRun, roots: ['developerTools'] });
// The repository wins. Run it after translations were edited here, or the next download brings the old reviewed texts back.
const pushTranslations = dryRun => seed([...sourceCatalog().keys()], { dryRun, replace: true });

function setCatalogValue(target, key, value) {
  if (value !== undefined) Object.defineProperty(target, key, {
    value, enumerable: true, writable: true, configurable: true,
  });
}

function applyReviewed(source, target, patch, location, legacy = false) {
  if (typeof source === 'string') {
    if (patch === undefined) return target;
    if (typeof patch !== 'string') throw Error('Expected reviewed text at ' + location);
    return patch.trim() ? patch : target;
  }
  if (!source || typeof source !== 'object') return target === undefined ? source : target;
  const array = Array.isArray(source);
  // Legacy partial arrays have no indexes. A namespaced export can restore them safely.
  if (array && legacy) return target;
  if (patch !== undefined && (!patch || typeof patch !== 'object' || Array.isArray(patch))) {
    throw Error('Invalid reviewed object at ' + location);
  }
  if (array && patch && Object.keys(patch).some(key => !/^@(0|[1-9][0-9]*)$/.test(key))) {
    throw Error('Invalid array index at ' + location);
  }
  const result = target ?? (array ? [] : {});
  // Keep existing untranslated strings. Recreate non-text metadata when a node is new.
  for (const [key, child] of Object.entries(source)) {
    const exportedKey = array ? '@' + key : key;
    const value = patch && Object.hasOwn(patch, exportedKey) ? patch[exportedKey] : undefined;
    const hasLocal = Object.hasOwn(result, key);
    if (value === undefined && hasLocal) continue;
    const next = applyReviewed(child, hasLocal ? result[key] : undefined, value, location + '/' + key, legacy);
    setCatalogValue(result, key, next);
  }
  return result;
}

function unzip(args) {
  return execFileSync('unzip', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

function importBundle(archive, catalog = messages, originalContents = new Map()) {
  const sources = sourceCatalog(catalog);
  const locales = catalogLocales(catalog);
  const owners = new Map();
  for (const [file, data] of sources) {
    for (const key of Object.keys(data)) owners.set(key, owners.has(key) ? null : file);
  }
  const pending = new Map();
  const seen = new Set();
  const entries = unzip(['-Z1', path.resolve(archive)]).trimEnd().split(/\r?\n/);
  // Import the old monolithic export first. A reviewed namespace always takes priority.
  entries.sort((a, b) => Number(b.endsWith('/en.json')) - Number(a.endsWith('/en.json')));
  for (const entry of entries) {
    const match = /^([a-zA-Z_-]+)\/([A-Za-z0-9][A-Za-z0-9._-]*\.json)$/.exec(entry);
    if (!match) continue;
    const filename = match[2];
    const legacy = filename === 'en.json';
    if (!legacy && !sources.has(filename)) continue;
    const locale = websiteLocale(match[1]);
    if (locale === 'en' || !locales.includes(locale)) continue;
    const id = locale + '/' + filename;
    if (seen.has(id)) throw Error('Duplicate locale/namespace in export: ' + id);
    seen.add(id);
    const patch = JSON.parse(unzip(['-p', path.resolve(archive), entry]));
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw Error('Invalid JSON catalog: ' + entry);
    for (const [key, translation] of Object.entries(patch)) {
      const owner = legacy ? owners.get(key) : filename;
      if (!owner || !Object.hasOwn(sources.get(owner), key)) continue;
      const file = path.join(catalog, locale, owner);
      if (!pending.has(file)) pending.set(file, fs.existsSync(file) ? readJson(file) : {});
      const target = pending.get(file);
      const source = sources.get(owner)[key];
      const next = applyReviewed(source, Object.hasOwn(target, key) ? target[key] : undefined, translation, entry + '/' + key, legacy);
      setCatalogValue(target, key, next);
    }
  }
  if (!seen.size) throw Error('Export contains no reviewed locale/namespace files. Check uploaded filenames and review coverage.');
  const changed = [];
  for (const [file, target] of pending) {
    const data = applyReviewed(sources.get(path.basename(file)), target, undefined, file);
    const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (before !== null && JSON.stringify(JSON.parse(before)) === JSON.stringify(data)) continue;
    const relative = path.relative(catalog, file);
    originalContents.set(relative, before);
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
    changed.push(relative);
  }
  console.log(`Reviewed export: ${seen.size} matching files, ${changed.length} changed.`);
  return changed;
}

async function download() {
  const sourceFiles = [...sourceCatalog().keys()];
  const { process_id: id } = await request('/files/async-download', { ...config.download, filter_filenames: [...sourceFiles, 'en.json'] });
  const { download_url: signedUrl } = await waitForProcess(id);
  if (!signedUrl || new URL(signedUrl).protocol !== 'https:') throw Error('Invalid export URL.');
  // Signed storage URLs do not receive the Lokalise token.
  const response = await fetch(signedUrl, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw Error('Downloading export: HTTP ' + response.status);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ergo-lokalise-'));
  try {
    const archive = path.join(scratch, 'translations.zip');
    fs.writeFileSync(archive, Buffer.from(await response.arrayBuffer()));
    const staged = path.join(scratch, 'messages');
    fs.cpSync(messages, staged, { recursive: true });
    fs.symlinkSync(path.join(root, 'src'), path.join(scratch, 'src'), 'dir');
    const originalContents = new Map();
    const changed = importBundle(archive, staged, originalContents);
    execFileSync(process.execPath, [path.join(root, 'scripts/localization-audit.mjs')], { cwd: scratch, stdio: 'inherit' });
    for (const file of changed) {
      const destination = path.join(messages, file);
      const current = fs.existsSync(destination) ? fs.readFileSync(destination, 'utf8') : null;
      if (current !== originalContents.get(file)) throw Error('A local translation changed during import; retry: ' + file);
    }
    for (const file of changed) {
      const destination = path.join(messages, file);
      const tmp = destination + '.lokalise-' + process.pid;
      fs.copyFileSync(path.join(staged, file), tmp, fs.constants.COPYFILE_EXCL);
      fs.renameSync(tmp, destination);
    }
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

async function status(dryRun = false) {
  const files = [...sourceCatalog().keys()];
  const locales = catalogLocales(messages);
  console.log(`English UI sources: ${files.length} files. Website locales: ${locales.length}.`);
  const missing = ['LOKALISE_PROJECT_ID', 'LOKALISE_API_TOKEN'].filter(name => !process.env[name]);
  if (missing.length) {
    const reason = 'Missing ' + missing.join(', ') + '.';
    if (!dryRun) throw Error(reason);
    console.log('Offline plan only. ' + reason);
    return;
  }
  await checkProject();
  const remote = new Set();
  for (let page = 1; ; page++) {
    const { files: rows } = await request('/files?limit=100&page=' + page);
    if (!Array.isArray(rows)) throw Error('Invalid file listing in Lokalise response.');
    for (const row of rows) remote.add(row.filename);
    if (rows.length < 100) break;
  }
  const available = new Set((await projectLanguages()).map(websiteLocale));
  const missingFiles = files.filter(file => !remote.has(file));
  const missingLocales = locales.filter(code => !available.has(code));
  console.log(`Live access verified. Source files present: ${files.length - missingFiles.length}/${files.length}. Supported languages: ${locales.length - missingLocales.length}/${locales.length}.`);
  if (missingFiles.length) console.log('New source filenames for the next upload:', missingFiles.join(', '));
  if (missingLocales.length) console.log('Languages absent from the remote project:', missingLocales.join(', '));
}

async function main(command, flags = []) {
  if (flags.length) {
    if (flags.length === 1 && flags[0] === '--dry-run') {
      if (command === 'seed-tools') return seedTools(true);
      if (command === 'push-translations') return pushTranslations(true);
      if (['upload', 'download', 'sync'].includes(command)) return status(true);
    }
    throw Error('Unsupported arguments: ' + flags.join(' '));
  }
  switch (command) {
    case 'seed-tools': return seedTools();
    case 'push-translations': return pushTranslations();
    case 'upload': return upload();
    case 'download': return download();
    case 'sync': await upload(); return download();
    case 'status': return status();
    case 'languages': return console.log((await projectLanguages()).join(', '));
    case 'qa': return execFileSync(process.execPath, ['scripts/localization-audit.mjs'], { cwd: root, stdio: 'inherit' });
    case 'install': unzip(['-v']); return console.log('Ready. The sync uses Node fetch and system unzip.');
    case undefined: case 'help': return console.log('Usage: node scripts/lokalise-cli.js upload|download|sync|seed-tools|push-translations [--dry-run], status|languages|qa|install');
    default: throw Error('Unknown command: ' + command);
  }
}
if (require.main === module) main(process.argv[2], process.argv.slice(3)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { stringsForUpload, applyReviewed, importBundle, sourceCatalog, main };
