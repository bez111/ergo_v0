import { useTranslations } from "next-intl"
import { MoreLink, Section } from "@/components/agents/parts"
import { FaqItem } from "@/components/faq-item"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { createFAQSchema } from "@/lib/seo"

const MAIN_SITE = 6

export function FAQSimple() {
  const t = useTranslations("faqSimpleHome")
  const faqs = [0, 1, 2, 3, 4, 5, 6].map((item) => ({ question: t(`items.${item}.q`), answer: t(`items.${item}.a`) }))

  return (
    <Section title={t("title")}>
      {renderSchemaScripts([createFAQSchema(faqs)])}
      <div className="max-w-4xl space-y-4">
        {faqs.map(({ question, answer }, index) => (
          <FaqItem key={question} question={question}>
            <p>{answer}</p>
            {index === MAIN_SITE && <MoreLink href="https://ergoplatform.org/">{t("mainSite")}</MoreLink>}
          </FaqItem>
        ))}
      </div>
    </Section>
  )
}
