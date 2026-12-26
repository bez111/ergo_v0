import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { formatPostDate, type BlogPost } from "../_lib/blog-data"

export default function TrendingNow({ posts }: { posts: BlogPost[] }) {
  return (
    <section className="flex h-full w-full flex-col" aria-labelledby="essential-reads">
      <h2 id="essential-reads" className="mb-6 text-2xl font-bold text-white">Essential Reads</h2>
      <ul className="flex flex-1 flex-col gap-4">
        {posts.map((post) => (
          <li key={post.id} className="flex-1">
            <Link
              href={`/blog/${post.slug}`}
              className="flex h-full items-start gap-3 rounded-2xl border border-white/10 bg-black/80 p-4 transition-colors duration-200 hover:border-orange-500/30 hover:bg-black/90"
            >
              <Image src="/logo-ergo.svg" alt="" width={40} height={40} className="shrink-0 rounded-xl border border-white/10 bg-neutral-900" />
              <span className="min-w-0">
                <span className="mb-1 inline-block rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold uppercase text-amber-400">
                  {post.category}
                </span>
                <span className="line-clamp-2 break-words text-base font-semibold leading-tight text-neutral-100">{post.title}</span>
                <time dateTime={post.date} className="mt-2 block text-sm text-neutral-400">{formatPostDate(post.date)}</time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
