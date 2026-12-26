import { FaqItem } from "@/components/faq-item"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { createFAQSchema } from "@/lib/seo"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

export function FAQSimple() {
  const t = useTranslations('faqSimpleHome')

  const faqs = ["/docs/why-ergo", "/start", "/docs/introduction/faq", "/technology/eutxo-model", "/technology/secure-pow", "/docs/introduction/faq"]
    .map((link, index) => ({ link, q: t(`items.${index}.q`), a: t(`items.${index}.a`) }))

  return (
    <section className="py-20">
      {renderSchemaScripts([createFAQSchema(faqs.map(({ q, a }) => ({ question: q, answer: a })))])}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <h2 
            className="font-bold tracking-tight mb-6"
            style={{
              fontSize: 'clamp(32px, 4.5vw, 56px)',
              letterSpacing: '-0.02em',
              lineHeight: 1
            }}
          >
            <span className="text-orange-400">{t('titleHighlight')}</span> <span className="text-white">{t('titleSuffix')}</span>
          </h2>
          <p className="text-gray-400 text-lg">
            {t('subtitle')}
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq) => (
            <FaqItem key={faq.q} question={faq.q}>
              <p>{faq.a}</p>
              <p className="mt-4 text-right text-sm">
                <Link href={faq.link}>{t('learnMore')}<span className="sr-only">: {faq.q}</span></Link>
              </p>
            </FaqItem>
          ))}
        </div>

      </div>
    </section>
  )
}
