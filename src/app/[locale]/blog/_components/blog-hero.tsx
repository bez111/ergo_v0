import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { formatPostDate, type BlogPost } from "../_lib/blog-data"

export function BlogHero({ post }: { post: BlogPost }) {
  return (
    <article>
      {/* The pictures carry their own titles, so on phones the text goes below the picture. */}
      <Link href={`/blog/${post.slug}`} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/90 transition-transform duration-200 hover:-translate-y-0.5 hover:border-orange-500/30 sm:min-h-72 sm:justify-end">
        {post.image && (
          <>
            <div className="relative aspect-[1200/630] sm:absolute sm:inset-0 sm:aspect-auto">
              <Image src={post.image} alt="" fill priority sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-3/4 bg-gradient-to-t from-black via-black/70 to-transparent sm:block" />
          </>
        )}

        <div className="relative p-6 sm:p-8 md:p-10">
          <h2 className="mb-3 line-clamp-2 text-xl font-bold leading-tight text-white transition-colors group-hover:text-orange-400 sm:text-2xl">
            {post.title}
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-neutral-300">
              <span className="font-medium">{post.author.name}</span>
              <span aria-hidden="true">•</span>
              <time dateTime={post.date} className="whitespace-nowrap">{formatPostDate(post.date)}</time>
              <span aria-hidden="true">•</span>
              <span>{post.readTime} min</span>
            </p>
            <span className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-black transition-colors group-hover:bg-orange-400" aria-hidden="true">
              Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}
