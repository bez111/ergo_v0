import Image from "next/image"
import { ArrowRight, BookOpen, Calendar } from "lucide-react"
import { Link } from "@/i18n/navigation"
import type { InfographicCard } from "@/lib/infographics"

export interface PostCard {
  slug: string
  title: string
  excerpt: string
  date: string
  readTime: number
  image: string | undefined
}

function RelatedCard({ href, image, title, text, children }: {
  href: string
  image: string | undefined
  title: string
  text: string
  children?: React.ReactNode
}) {
  return (
    <Link href={href} className="group flex h-full items-start gap-4 rounded-xl border border-white/10 bg-black/60 p-4 transition-colors hover:border-orange-400/40 hover:bg-black/70">
      <span className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-800">
        {image
          ? <Image src={image} alt="" width={192} height={128} sizes="96px" className="h-full w-full object-cover" />
          : <BookOpen className="h-6 w-6 text-orange-400" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-semibold text-white transition-colors group-hover:text-orange-400">{title}</span>
        <span className="mt-1 line-clamp-2 text-sm text-neutral-400">{text}</span>
        {children}
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-neutral-400 group-hover:text-orange-400" aria-hidden="true" />
    </Link>
  )
}

/** The articles are written in English. */
export function RelatedPosts({ posts }: { posts: readonly PostCard[] }) {
  return (
    <div lang="en" className="grid gap-4 md:grid-cols-2">
      {posts.map((post) => (
        <RelatedCard key={post.slug} href={`/blog/${post.slug}`} image={post.image} title={post.title} text={post.excerpt}>
          <span className="mt-2 flex items-center gap-3 text-xs text-neutral-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
            </span>
            <span>{post.readTime} min read</span>
          </span>
        </RelatedCard>
      ))}
    </div>
  )
}

export function RelatedInfographics({ items }: { items: readonly InfographicCard[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <RelatedCard key={item.slug} href={`/infographics/${item.slug}`} image={item.previewImageUrl} title={item.title} text={item.shortDescription} />
      ))}
    </div>
  )
}
