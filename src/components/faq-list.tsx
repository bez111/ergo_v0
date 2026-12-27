import { FaqItem } from "@/components/faq-item"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { createFAQSchema } from "@/lib/seo"

export interface FaqEntry {
  question: string
  answer: string
}

/** Questions and their structured data from one list, so that search engines get exactly what the page shows. */
export function FaqList({ items }: { items: readonly FaqEntry[] }) {
  return (
    <>
      {renderSchemaScripts([createFAQSchema([...items])])}
      {items.map(({ question, answer }) => (
        <FaqItem key={question} question={question}>{answer}</FaqItem>
      ))}
    </>
  )
}
