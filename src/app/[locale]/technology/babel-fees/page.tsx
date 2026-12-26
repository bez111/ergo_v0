import { Coins, HandCoins, Pickaxe, Repeat, Search } from "lucide-react"
import { useTranslations } from "next-intl"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FaqList } from "@/components/faq-list"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"

const EIP_31 = "https://github.com/ergoplatform/eips/blob/master/eip-0031.md"
const stepIcons = [HandCoins, Search, Repeat, Pickaxe] as const
const card = "rounded-2xl border border-white/10 bg-black/80 p-6"

export default function BabelFeesPage() {
  const t = useTranslations("babelFees")
  const tLabels = useTranslations("technology")

  const faq = ["0", "1", "2", "3"].map((item) => ({
    question: t(`faq.${item}.question`),
    answer: t(`faq.${item}.answer`),
  }))

  return (
    <BackgroundWrapper>
      <div className="sr-only">
        <Breadcrumbs
          items={[
            { name: "Technology", href: "/technology" },
            { name: "Babel Fees", href: "/technology/babel-fees" },
          ]}
        />
      </div>

      <section className="px-4 pb-12 pt-28 md:pb-16 md:pt-32">
        <div className="mx-auto max-w-4xl text-center">
          <Coins className="mx-auto mb-6 h-14 w-14 text-orange-400" aria-hidden="true" />
          <h1 className="mb-6 text-5xl font-bold text-white md:text-7xl">Babel Fees</h1>
          <p className="mb-6 text-xl text-neutral-300 md:text-2xl">{t("hero.subtitle")}</p>
          <p className="mx-auto mb-8 max-w-3xl text-lg leading-relaxed text-neutral-400">{t("hero.description")}</p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button asChild className="rounded-xl bg-orange-500 px-8 py-3 font-semibold text-black hover:bg-orange-600">
              <Link href="/technology/babel-fees#how-it-works">{t("steps.title")}</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl border-neutral-700 px-8 py-3 text-neutral-300 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400">
              <a href={EIP_31} target="_blank" rel="noopener noreferrer">{t("hero.eip")}</a>
            </Button>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-3xl font-bold text-white md:text-4xl">{t("steps.title")}</h2>
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stepIcons.map((Icon, step) => (
              <li key={step} className={card}>
                <Icon className="mb-4 h-7 w-7 text-orange-400" aria-hidden="true" />
                <h3 className="mb-2 text-lg font-semibold text-white">
                  <span className="mr-2 text-orange-400">{step + 1}.</span>
                  {t(`steps.items.${step}.title`)}
                </h3>
                <p className="leading-relaxed text-neutral-300">{t(`steps.items.${step}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          <div className={card}>
            <h2 className="mb-6 text-2xl font-bold text-white">{t("uses.title")}</h2>
            <dl className="space-y-5">
              {[0, 1, 2].map((item) => (
                <div key={item}>
                  <dt className="font-semibold text-orange-400">{t(`uses.items.${item}.title`)}</dt>
                  <dd className="mt-1 leading-relaxed text-neutral-300">{t(`uses.items.${item}.text`)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={card}>
            <h2 className="mb-6 text-2xl font-bold text-white">{t("limits.title")}</h2>
            <ul className="list-disc space-y-4 pl-5 leading-relaxed text-neutral-300 marker:text-orange-400">
              {[0, 1, 2, 3].map((item) => (
                <li key={item}>{t(`limits.items.${item}`)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="faq" className="px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-8 text-center text-3xl font-bold text-white md:text-4xl">{tLabels("frequently_asked_questions")}</h2>
          <div className="space-y-4">
            <FaqList items={faq} />
          </div>
        </div>
      </section>
    </BackgroundWrapper>
  )
}
