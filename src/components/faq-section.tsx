import { getTranslations } from "next-intl/server"
import { FaqList, type FaqEntry } from "@/components/faq-list"

/** Questions at the end of a page. */
export async function FaqSection({ items }: { items: readonly FaqEntry[] }) {
  const t = await getTranslations("technology")

  return (
    <section className="relative z-10 mx-auto max-w-4xl px-4 py-16">
      <h2 className="mb-6 text-center text-3xl font-bold text-white">{t("frequently_asked_questions")}</h2>
      <div className="space-y-4">
        <FaqList items={items} />
      </div>
    </section>
  )
}
