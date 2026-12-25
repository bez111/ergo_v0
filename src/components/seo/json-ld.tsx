import { serializeJsonLd } from "@/lib/seo/json-ld"

/** One JSON-LD script. It is part of the server HTML, so crawlers read it without running JavaScript. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}
