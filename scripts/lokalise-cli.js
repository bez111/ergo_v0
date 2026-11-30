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
const sourceFiles = fs.readdirSync(path.join(messages, 'en')).filter(file => file.endsWith('.json')).sort();
const locales = fs.readdirSync(messages, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
const localeAliases = { ko: 'ko-kr', 'zh-hans': 'zh-cn', 'zh-hant': 'zh-tw' };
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

async function upload() {
  for (const filename of sourceFiles) {
    const data = stringsForUpload(readJson(path.join(messages, 'en', filename)));
    const result = await request('/files/upload', {
      ...config.upload, filename, data: Buffer.from(JSON.stringify(data)).toString('base64'),
    });
    await waitForProcess(result.process?.process_id);
    console.log('Uploaded', filename);
  }
}

function applyReviewed(source, target, patch, location, legacy = false) {
  if (typeof source === 'string') {
    if (typeof patch !== 'string') throw Error('Expected reviewed text at ' + location);
    return patch.trim() ? patch : target;
  }
  if (!source || typeof source !== 'object') return target;
  // A partial array from the old monolithic export has no trustworthy indexes.
  if (legacy && Array.isArray(source)) return target;
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw Error('Invalid reviewed object at ' + location);
  for (const [name, value] of Object.entries(patch)) {
    let key = name;
    if (Array.isArray(source)) {
      if (!/^@(0|[1-9][0-9]*)$/.test(name)) throw Error('Invalid array index at ' + location);
      key = name.slice(1);
    }
    // A deleted source key can still exist on Lokalise. Never reintroduce it locally.
    if (Object.hasOwn(source, key) && Object.hasOwn(target, key)) {
      target[key] = applyReviewed(source[key], target[key], value, location + '/' + key, legacy);
    }
  }
  return target;
}

function unzip(args) {
  return execFileSync('unzip', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

function importBundle(archive, catalog = messages) {
  const sources = new Map(sourceFiles.map(file => [file, readJson(path.join(catalog, 'en', file))]));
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
    const match = /^([a-zA-Z_-]+)\/([a-z0-9-]+\.json)$/.exec(entry);
    if (!match) continue;
    const filename = match[2];
    const legacy = filename === 'en.json';
    if (!legacy && !sources.has(filename)) continue;
    const code = match[1].replaceAll('_', '-').toLowerCase();
    const locale = localeAliases[code] || code;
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
      if (!pending.has(file)) pending.set(file, readJson(file));
      const target = pending.get(file);
      if (Object.hasOwn(target, key)) {
        target[key] = applyReviewed(sources.get(owner)[key], target[key], translation, entry + '/' + key, legacy);
      }
    }
  }
  if (!seen.size) throw Error('Export contains no reviewed locale/namespace files. Check uploaded filenames and review coverage.');
  const changed = [];
  for (const [file, data] of pending) {
    if (JSON.stringify(readJson(file)) === JSON.stringify(data)) continue;
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
    changed.push(path.relative(catalog, file));
  }
  console.log(`Reviewed export: ${seen.size} matching files, ${changed.length} changed.`);
  return changed;
}

async function download() {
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
    const changed = importBundle(archive, staged);
    execFileSync(process.execPath, [path.join(root, 'scripts/localization-audit.mjs')], { cwd: scratch, stdio: 'inherit' });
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

async function main(command) {
  switch (command) {
    case 'upload': return upload();
    case 'download': return download();
    case 'sync': await upload(); return download();
    case 'status': return console.log((await request('')).name);
    case 'languages': return console.log((await request('/languages?limit=500')).languages.map(lang => lang.lang_iso).join(', '));
    case 'qa': return execFileSync(process.execPath, ['scripts/localization-audit.mjs'], { cwd: root, stdio: 'inherit' });
    case 'install': unzip(['-v']); return console.log('Ready. The sync uses Node fetch and system unzip.');
    case undefined: case 'help': return console.log('Usage: node scripts/lokalise-cli.js upload|download|sync|status|languages|qa|install');
    default: throw Error('Unknown command: ' + command);
  }
}
if (require.main === module) main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { stringsForUpload, applyReviewed, importBundle };
