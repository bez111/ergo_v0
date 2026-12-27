import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import type { BlogPost } from "@/app/[locale]/blog/_lib/blog-data"
import { MoreLink, Section } from "@/components/agents/parts"
import { Link } from "@/i18n/navigation"

/** Three articles. They exist in English only, the date and the reading time follow the language of the page. */
export function BlogSectionHome({ posts }: { posts: BlogPost[] }) {
  const t = useTranslations("blogSectionHome")
  const locale = useLocale()
  const minutes = new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "short" })
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" })

  return (
    <Section title={t("title")}>
      <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/80 transition-colors hover:border-orange-400/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
            >
              {post.image && (
                <span className="relative block aspect-[1200/630]">
                  <Image src={post.image} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                </span>
              )}
              <span className="flex flex-1 flex-col gap-3 p-5">
                <span lang="en" className="text-lg font-bold leading-snug text-white group-hover:text-orange-100">{post.title}</span>
                <span className="mt-auto text-sm text-neutral-400">
                  <time dateTime={post.date}>{day.format(new Date(post.date))}</time> · {minutes.format(post.readTime)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <MoreLink href="/blog" className="mt-6">{t("viewAll")}</MoreLink>
    </Section>
  )
}
