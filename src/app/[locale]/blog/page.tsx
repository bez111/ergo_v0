import { BlogHero } from "./_components/blog-hero"
import { BlogList } from "./_components/blog-list"
import TrendingNow from "./_components/trending-now"
import type { BlogPost } from "./_lib/blog-data"
import { getAllBlogPostsWithUploaded } from "./_lib/uploaded-posts"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { createBreadcrumbSchema, createItemListSchema } from "@/lib/seo"

// Articles published through the CMS show up within five minutes.
export const revalidate = 300

/** The cornerstone article, or the newest featured one. */
function pickFeatured(posts: BlogPost[]): BlogPost | undefined {
  return posts.find((post) => post.pinned) ?? posts.find((post) => post.featured) ?? posts[0]
}

export default async function BlogPage() {
  const posts = await getAllBlogPostsWithUploaded() // newest first
  const featured = pickFeatured(posts)
  const rest = posts.filter((post) => post !== featured)
  const trending = rest.filter((post) => post.trending).slice(0, 3)

  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-white">
      {renderSchemaScripts([
        createBreadcrumbSchema([{ name: "Blog", href: "/blog" }]),
        createItemListSchema({
          name: "Ergo Blog",
          description: "Deep-dives, tutorials, and ecosystem updates from the Ergo community.",
          items: posts.map((post) => ({ name: post.title, url: `/blog/${post.slug}`, description: post.excerpt })),
        }, "Article"),
      ])}

      <BackgroundWrapper>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <h1 className="sr-only">Ergo Blog — Latest News, Research & Guides</h1>

          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-stretch lg:gap-8">
            {featured && <BlogHero post={featured} />}
            <TrendingNow posts={trending} />
          </div>

          <BlogList posts={rest} />
          <FinalCTASimple title="Stay Updated with Ergo" description="Get the latest news, technical insights, and ecosystem updates delivered to your inbox." />
        </div>
      </BackgroundWrapper>
    </div>
  )
}
