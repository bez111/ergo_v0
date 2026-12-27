# Metadata and structured data

Everything a search engine or a link preview reads comes from this folder.

| File | What it does |
|------|--------------|
| `metadata.ts` | Title, description, canonical and hreflang links, share image |
| `docs-metadata.ts`, `docs-metadata.json` | The same for `/docs`; the JSON is collected from the pages by `scripts/build-docs-metadata.mjs` |
| `schemas.ts` | Builders of schema.org objects |
| `json-ld.ts` | Escapes an object for a `<script>` tag |
| `noindex-config.ts` | Pages that must stay out of the index |
| `share-image.ts` | Picture for link previews |

## A new page

```tsx
import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { createTechArticleSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"

const PATH = "/technology/storage-rent"
const FAQ = [{ question: "What is storage rent?", answer: "..." }]

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: "Storage Rent",
    description: "...",
    alternates: getAlternates(PATH, locale),
    openGraph: { url: getCanonicalUrl(PATH, locale), images: ["/og/technology/storage-rent.jpg"] },
  }
}

export default function Page() {
  return (
    <>
      {renderSchemaScripts([
        createTechArticleSchema(PATH, { headline: "Storage Rent", description: "...", datePublished: "2026-04-27" }),
      ])}
      <Breadcrumbs items={[{ name: "Technology", href: "/technology" }, { name: "Storage Rent", href: PATH }]} />
      ...
      <FaqSection items={FAQ} />
    </>
  )
}
```

## Rules

- **Structured data repeats the page.** Google treats questions, ratings or dates that a visitor cannot see as spam.
- **Questions** come from `<FaqList>` or `<FaqSection>`: both render the list and its `FAQPage` data. Do not call `createFAQSchema` as well.
- **Breadcrumbs** come from `<Breadcrumbs>`, which also writes `BreadcrumbList` in the language of the page. Use `createBreadcrumbSchema` only where the component is not rendered.
- **One article object per page.** Sections under `/technology` get it from their `layout.tsx`.
- **Dates are the dates of the text.** Never `new Date()`.
- **The site title is added by the root layout.** Write `title: "Storage Rent"`, not `"Storage Rent | Ergo Blockchain"`.
- A page that exists only in English must not get hreflang links to translations: see `isEnglishOnly` in `metadata.ts`.

## Check

```bash
npm run audit:seo
npm run test:unit
```
