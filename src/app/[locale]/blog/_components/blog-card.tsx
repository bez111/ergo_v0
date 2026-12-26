import Image from "next/image"
import { Calendar, Clock } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { formatPostDate, type BlogPost } from "../_lib/blog-data"

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article>
      <Link
        href={`/blog/${post.slug}`}
        className="group block h-full overflow-hidden rounded-xl border border-white/10 bg-black/80 backdrop-blur-sm transition-colors hover:border-orange-500/30 hover:bg-black/90"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-neutral-800 to-neutral-900">
          {post.image ? (
            <Image src={post.image} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
          ) : (
            <span className="grid h-full place-content-center text-6xl font-bold text-neutral-400" aria-hidden="true">{post.category.charAt(0)}</span>
          )}
        </div>
        <div className="p-6">
          <h3 className="mb-3 text-xl font-bold text-white transition-colors group-hover:text-orange-400">{post.title}</h3>
          <p className="mb-4 line-clamp-2 text-sm text-gray-300">{post.excerpt}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {post.readTime} min read
            </span>
            <span className="font-medium">{post.author.name}</span>
          </p>
        </div>
      </Link>
    </article>
  )
}
