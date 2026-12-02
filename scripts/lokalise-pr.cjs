/* eslint-disable @typescript-eslint/no-require-imports */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');

function saveTranslationBranch(cwd, baseBranch, defaultBranch) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const branch = baseBranch === defaultBranch ? 'lokalise/translation-update' : 'lokalise/translation-update-for/' + baseBranch;
  git('check-ref-format', '--branch', branch);
  if (branch === baseBranch) throw Error('Translation branch matches the base branch.');

  git('add', '--', ':(glob)messages/*/*.json');
  const changes = git('diff', '--cached', '--name-only', '-z');
  if (!changes) return null;
  if (changes.split('\0').some(name => name && !/^messages\/[^/]+\/[^/]+\.json$/.test(name))) {
    throw Error('Unexpected staged files outside the localization catalog.');
  }

  const tree = git('write-tree');
  const base = git('rev-parse', 'HEAD');
  const parents = ['-p', base];
  const ref = 'refs/heads/' + branch;
  const existing = git('ls-remote', '--heads', 'origin', ref);
  if (existing) {
    git('fetch', '--no-tags', '--depth=1', 'origin', ref);
    const previous = git('rev-parse', 'FETCH_HEAD');
    if (git('rev-parse', previous + '^{tree}') === tree) return branch;
    // Preserve branch history and let a concurrent non-fast-forward push fail safely.
    if (previous !== base) parents.push('-p', previous);
  }
  const commit = git('-c', 'user.name=github-actions[bot]',
    '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit-tree', tree, ...parents, '-m', 'Update reviewed translations from Lokalise');
  git('push', 'origin', commit + ':' + ref);
  return branch;
}

async function proposeTranslationBranch({ repository, branch, base, token, api, server }) {
  const pulls = api + '/repos/' + repository + '/pulls';
  const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json', 'X-GitHub-Api-Version': '2022-11-28' };
  const owner = repository.split('/')[0];
  async function findOpenPr() {
    const query = new URLSearchParams({ state: 'open', base, head: owner + ':' + branch });
    const response = await fetch(pulls + '?' + query, { headers, redirect: 'error' });
    if (!response.ok) throw Error('Reading translation PRs: HTTP ' + response.status);
    return (await response.json())[0]?.html_url;
  }
  const existing = await findOpenPr();
  if (existing) return 'Translation pull request: ' + existing;

  const response = await fetch(pulls, { method: 'POST', headers, redirect: 'error', body: JSON.stringify({
    title: 'Update reviewed translations from Lokalise', base, head: branch,
    body: 'The workflow validated the reviewed website translations and their placeholders.',
  }) });
  const data = await response.json();
  if (response.ok) return 'Translation pull request: ' + data.html_url;
  if (response.status === 403 && /^GitHub Actions is not permitted to create or approve pull requests\.?$/.test(data.message)) {
    const compare = server + '/' + repository + '/compare/' + encodeURIComponent(base) + '...' + encodeURIComponent(branch) + '?expand=1';
    return 'Reviewed translations are on branch \`' + branch + '\`. GitHub Actions cannot open the PR under the current repository settings. [Open the translation pull request](' + compare + ').';
  }
  if (response.status === 422 && data.errors?.some(error => error.message?.includes('pull request already exists'))) {
    const concurrent = await findOpenPr();
    if (concurrent) return 'Translation pull request: ' + concurrent;
  }
  throw Error('Creating translation PR: HTTP ' + response.status + ' ' + data.message);
}

async function main() {
  const base = process.env.GITHUB_REF_NAME;
  if (process.env.GITHUB_REF_TYPE !== 'branch' || !base) throw Error('Translation updates require a branch ref.');
  const branch = saveTranslationBranch(process.cwd(), base, process.env.DEFAULT_BRANCH);
  const message = branch ? await proposeTranslationBranch({ base, branch, repository: process.env.GITHUB_REPOSITORY,
    token: process.env.GH_TOKEN, api: process.env.GITHUB_API_URL, server: process.env.GITHUB_SERVER_URL }) : 'Reviewed translations are already up to date.';
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, message + '\n');
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { saveTranslationBranch, proposeTranslationBranch };
