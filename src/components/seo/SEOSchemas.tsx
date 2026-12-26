import { JsonLd } from "@/components/seo/json-ld"
/**
 * SEOSchemas - Server-compatible JSON-LD rendering utilities
 * 
 * These functions render JSON-LD structured data scripts for SEO.
 * Can be used in both server and client components.
 * 
 * @example
 * // In a page.tsx or layout.tsx:
 * import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
 * import { createBreadcrumbSchema, createFAQSchema } from "@/lib/seo"
 * 
 * export default function Page() {
 *   const schemas = [
 *     createBreadcrumbSchema([{ name: "Technology", href: "/technology" }]),
 *     createFAQSchema([{ question: "...", answer: "..." }]),
 *   ]
 *   
 *   return (
 *     <>
 *       {renderSchemaScripts(schemas)}
 *       <PageContent />
 *     </>
 *   )
 * }
 */

/**
 * Render multiple JSON-LD schema scripts
 */
export function renderSchemaScripts(schemas: object[]) {
  return (
    <>
      {schemas.map((schema, index) => (
        <JsonLd key={index} data={schema} />
      ))}
    </>
  )
}
