import { ArrowRight, Coins, Cpu, FileText, History, MessageSquare, Vote } from "lucide-react"
import { useTranslations } from "next-intl"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FaqList } from "@/components/faq-list"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"

const EIP_27 = "https://github.com/ergoplatform/eips/blob/master/eip-0027.md"
const EIP_37 = "https://github.com/ergoplatform/eips/blob/master/eip-0037.md"

const quickLinks = [
  { href: "/docs/miners/governance", icon: Vote },
  { href: EIP_27, icon: FileText },
  { href: "https://www.ergoforum.org", icon: MessageSquare },
] as const

const card = "rounded-2xl border border-white/10 bg-black/80 p-6"
const quickLink = "flex items-center gap-4 rounded-2xl border border-white/20 bg-black/60 p-4 transition-colors hover:border-orange-400/40 hover:bg-black/70"
const heading = "mb-4 text-3xl font-bold text-white md:text-4xl"

export default function AdaptiveEmissionPage() {
  const t = useTranslations("technology.adaptiveEmission")

  const faq = ["0", "1", "2", "3"].map((item) => ({
    question: t(`faq.questions.${item}.question`),
    answer: t(`faq.questions.${item}.answer`),
  }))

  return (
    <BackgroundWrapper>
      <div className="sr-only">
        <Breadcrumbs
          items={[
            { name: "Technology", href: "/technology" },
            { name: t("hero.title"), href: "/technology/adaptive-emission" },
          ]}
        />
      </div>

      <section className="px-4 pb-12 pt-28 md:pb-16 md:pt-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="mb-6 text-5xl font-bold text-white md:text-7xl">{t("hero.title")}</h1>
            <p className="mb-6 max-w-2xl text-xl text-neutral-300 md:text-2xl">{t("hero.subtitle")}</p>
            <p className="mb-8 max-w-2xl text-lg leading-relaxed text-neutral-400">{t("hero.description")}</p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button asChild className="rounded-xl bg-orange-500 px-8 py-3 font-semibold text-black hover:bg-orange-600">
                <Link href="/docs/miners/governance">{t("buttons.readDocs")}</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl border-neutral-700 px-8 py-3 text-neutral-300 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400">
                <a href={EIP_27} target="_blank" rel="noopener noreferrer">{t("buttons.readProposal")}</a>
              </Button>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/80 p-8">
            <h2 className="mb-6 text-2xl font-bold text-white">{t("links.title")}</h2>
            <ul className="space-y-4">
              {quickLinks.map(({ href, icon: Icon }, index) => {
                const content = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500/20">
                      <Icon className="h-5 w-5 text-orange-400" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-lg font-semibold text-white">{t(`links.items.${index}.title`)}</span>
                      <span className="block text-sm text-neutral-400">{t(`links.items.${index}.description`)}</span>
                    </span>
                  </>
                )
                return (
                  <li key={href}>
                    {href.startsWith("/") ? (
                      <Link href={href} className={quickLink}>{content}</Link>
                    ) : (
                      <a href={href} target="_blank" rel="noopener noreferrer" className={quickLink}>{content}</a>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      <section id="emission" className="px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <h2 className={heading}>{t("schedule.title")}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <li key={item} className={card}>
                <h3 className="mb-3 text-xl font-bold text-orange-400">{t(`schedule.items.${item}.title`)}</h3>
                <p className="leading-relaxed text-neutral-300">{t(`schedule.items.${item}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="votes" className="px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <h2 className={heading}>{t("votes.title")}</h2>
          <p className="max-w-3xl text-lg text-neutral-300">{t("votes.subtitle")}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {([["0", 3, Cpu], ["1", 2, Coins]] as const).map(([group, count, Icon]) => (
              <div key={group} className={card}>
                <h3 className="mb-4 flex items-center gap-3 text-xl font-bold text-white">
                  <Icon className="h-6 w-6 text-orange-400" aria-hidden="true" />
                  {t(`votes.groups.${group}.title`)}
                </h3>
                <ul className="list-disc space-y-2 pl-5 text-neutral-300 marker:text-orange-400">
                  {Array.from({ length: count }, (_, item) => (
                    <li key={item}>{t(`votes.groups.${group}.items.${item}`)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <h3 className="mb-6 mt-12 text-2xl font-bold text-white">{t("process.title")}</h3>
          <ol className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((step) => (
              <li key={step} className={card}>
                <h4 className="mb-3 text-lg font-semibold text-white">
                  <span className="mr-2 text-orange-400">{step + 1}.</span>
                  {t(`process.steps.${step}.title`)}
                </h4>
                <p className="leading-relaxed text-neutral-300">{t(`process.steps.${step}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="history" className="px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <h2 className={heading}>{t("history.title")}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[EIP_27, EIP_37].map((href, item) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={`${card} block transition-colors hover:border-orange-400/40`}>
                <p className="mb-2 flex items-center gap-2 text-sm font-medium text-orange-400">
                  <History className="h-4 w-4" aria-hidden="true" />
                  {t(`history.items.${item}.date`)}
                </p>
                <h3 className="mb-2 text-xl font-bold text-white">{t(`history.items.${item}.title`)}</h3>
                <p className="leading-relaxed text-neutral-300">{t(`history.items.${item}.text`)}</p>
              </a>
            ))}
          </div>

          <div className={`${card} mt-6`}>
            <h2 className="mb-3 text-xl font-bold text-white">{t("rent.title")}</h2>
            <p className="mb-4 max-w-4xl leading-relaxed text-neutral-300">{t("rent.text")}</p>
            <Link href="/technology/storage-rent" className="inline-flex items-center gap-2 font-medium text-orange-400 hover:text-orange-300">
              {t("rent.link")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="faq" className="px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-8 text-center text-3xl font-bold text-white md:text-4xl">{t("faq.title")}</h2>
          <div className="space-y-4">
            <FaqList items={faq} />
          </div>
        </div>
      </section>
    </BackgroundWrapper>
  )
}
