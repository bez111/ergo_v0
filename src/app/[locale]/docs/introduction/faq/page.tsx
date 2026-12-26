import { FaqItem } from "@/components/faq-item"
import { Link } from "@/i18n/navigation"
import { docsMetadata } from "@/lib/seo/docs-metadata"
import { faqGroups } from "./questions"

export const metadata = docsMetadata("/docs/introduction/faq")

const link = "text-orange-400 underline underline-offset-2 hover:text-orange-300"

export default function DocsFaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24">
      <h1 className="mb-4 text-center text-4xl font-bold text-white">Ergo FAQ</h1>
      <p className="mx-auto mb-10 max-w-2xl text-center text-lg text-gray-300">
        Answers to the most common questions about Ergo, its technology, ecosystem, wallets, and more.
      </p>

      <section className="mb-10 rounded-2xl border border-neutral-700 bg-neutral-900/80 p-6 text-gray-100">
        <h2 className="mb-4 text-2xl font-bold text-white">Background</h2>
        <ul className="ml-6 list-disc space-y-2">
          <li>Ergo is available in these <Link href="/wallet" className={link}>wallets</Link> and on these <Link href="/use/get-erg" className={link}>exchanges</Link>.</li>
          <li>The plans for development are in the <Link href="/docs/introduction/roadmap" className={link}>roadmap</Link>.</li>
          <li>The <Link href="/ecosystem" className={link}>ecosystem page</Link> lists the applications that run on Ergo.</li>
          <li>The <Link href="/start/introduction" className={link}>introduction</Link> explains Ergo in less technical words.</li>
          <li>If you want to mine, see the <Link href="/docs/miners" className={link}>miners handbook</Link>.</li>
        </ul>
      </section>

      <nav aria-label="Sections" className="mb-10 flex flex-wrap justify-center gap-3">
        {faqGroups.map(({ id, title }) => (
          <a key={id} href={`#${id}`} className="rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-orange-400/40 hover:text-orange-300">{title}</a>
        ))}
      </nav>

      {faqGroups.map(({ id, title, questions }) => (
        <section key={id} id={id} className="mb-12 scroll-mt-28">
          <h2 className="mb-4 text-2xl font-bold text-white">{title}</h2>
          <div className="space-y-3">
            {questions.map((item) => <FaqItem key={item.id} question={item.question}>{item.answer}</FaqItem>)}
          </div>
        </section>
      ))}
    </div>
  )
}
