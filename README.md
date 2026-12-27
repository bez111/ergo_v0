# ergoblockchain.org

Source of [www.ergoblockchain.org](https://www.ergoblockchain.org). The site shows how to pay an AI agent on the Ergo
blockchain only when the work is accepted: a contract keeps the money until two of three reviewers accept the result.
The contract, a library and tests are in [`examples/pay-on-acceptance`](examples/pay-on-acceptance). They are for the test
network only, because nobody independent has audited them yet.

The site also has guides, a glossary and a blog about Ergo in 12 languages. The main site of Ergo is
[ergoplatform.org](https://ergoplatform.org), the main documentation is at
[docs.ergoplatform.com](https://docs.ergoplatform.com).

Next.js 16 (App Router), React 19, Tailwind CSS 3, next-intl. The site runs on Vercel and deploys from `main`.

## Start

Node.js 22 is required.

```bash
npm ci
cp .env.example .env.local   # optional: every variable switches on one feature
npm run dev
```

The site opens at http://localhost:3000. Without any variables all pages work; the newsletter form, the Sage chat, the
blog CMS and the testnet faucet report that they are not configured.

## Checks

```bash
npm run lint          # ESLint
npm run type-check    # TypeScript
npm run test:unit     # unit tests, no browser needed
npm run build         # production build
npm test              # Playwright, starts the production build by itself
npm run qa:site-crawl # every page, link and anchor of a running site
```

CI runs all of them on every pull request, together with an accessibility test and Lighthouse.

## Where things are

| Path | What it holds |
| --- | --- |
| `examples/pay-on-acceptance/` | the contract that pays an agent for accepted work, with its own tests |
| `src/app/[locale]/` | pages; `docs/` is the documentation, English only |
| `src/app/api/` | API routes |
| `src/components/`, `src/lib/` | shared interface and logic |
| `src/data/` | glossary, comparisons, patterns, playbooks, questions, topics, wallets, FAQ |
| `src/content/blog/` | articles in Markdown, translations in a folder per language |
| `messages/` | interface texts; English is the source for the other languages |
| `public/docs/documents/` | whitepapers and research PDFs |
| `scripts/` | build steps, checks and maintenance |
| `scripts/sage-signer/` | standalone service that signs Sage redemptions, deployed separately |
| `tests/` | unit and browser tests |
| `docs/` | runbooks; `docs/archive/` keeps old reports |

## Rules that save time

- Link with `Link` from `@/i18n/navigation`, not from `next/link`: it keeps the reader's language and sends documentation
  links to their only, English, address.
- A page is a server component by default. Add `"use client"` to the smallest part that needs the browser, and list the
  texts it reads in `<ClientMessages pick={[...]}>`. A unit test fails when a text is missing or sent for nothing.
- Page titles come without the site name. The layout adds it.
- The demo on the home page uses the code of `examples/pay-on-acceptance`. After a change there, run `npm test` and
  `npm run record` in that folder: the site shows the answers in `recorded.json`.
- After `npm run testnet` in that folder, put the transactions into `src/data/pay-on-acceptance-runs.ts`. The status page
  links to them.
- Texts about paying agents say what works and what does not. Look at `/agent-economy/status` before you promise more.
- Add interface texts to `messages/en`. Lokalise brings the other languages, see `docs/TMS_IMPLEMENTATION_PLAN.md`.
- `npm run build` regenerates `src/lib/version.ts`, `src/lib/seo/docs-metadata.json` and `src/lib/sage/index.json`.
  Commit them when they change.

## More

- Blog CMS at `/admin/blog`: [docs/blog-cms.md](docs/blog-cms.md)
- Sage payments: [docs/sage-provisioning.md](docs/sage-provisioning.md) and [docs/sage-signer-ops.md](docs/sage-signer-ops.md)
- Security reports: [security.txt](https://www.ergoblockchain.org/.well-known/security.txt)
