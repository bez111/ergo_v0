import { siteConfig } from '@/config/site-config'
import { getAllBlogPostsWithUploaded } from '../_lib/uploaded-posts'

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * JSON Feed 1.1 specification: https://jsonfeed.org/version/1.1
 * This provides a modern, JSON-based alternative to RSS for feed readers
 */
export async function GET() {
  const baseUrl = siteConfig.siteUrl
  const posts = await getAllBlogPostsWithUploaded()
  
  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "Ergo Blog",
    home_page_url: `${baseUrl}/blog`,
    feed_url: `${baseUrl}/blog/feed.json`,
    description: "Latest updates, deep-dives and how-tos from the Ergo ecosystem. Technical guides, DeFi developments, ecosystem news, and blockchain research.",
    icon: `${baseUrl}/icon-512x512.png`,
    favicon: `${baseUrl}/favicon.ico`,
    language: "en-US",
    authors: [
      {
        name: "Ergo Team",
        url: `${baseUrl}`,
        avatar: `${baseUrl}/icon-512x512.png`
      }
    ],
    items: posts
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 50) // Last 50 posts
      .map(post => {
        const postUrl = `${baseUrl}/blog/${post.slug}`
        
        return {
          id: postUrl,
          url: postUrl,
          title: post.title,
          summary: post.excerpt,
          content_text: post.excerpt,
          content_html: `<p>${escapeHtml(post.excerpt)}</p><p>By ${escapeHtml([post.author.name, post.author.role].filter(Boolean).join(' - '))}</p><p><a href="${postUrl}">Read full article</a></p>`,
          image: post.image ? absolutize(baseUrl, post.image) : undefined,
          date_published: new Date(post.date).toISOString(),
          date_modified: post.lastUpdated 
            ? new Date(post.lastUpdated).toISOString() 
            : new Date(post.date).toISOString(),
          authors: [
            {
              name: post.author.name,
              url: post.author.twitter 
                ? `https://twitter.com/${post.author.twitter}` 
                : undefined,
              avatar: post.author.avatar || undefined
            }
          ],
          tags: [post.category, ...(post.tags || [])].filter(Boolean),
          language: "en",
          _ergo: {
            // Custom extension for Ergo-specific metadata
            read_time_minutes: post.readTime,
            word_count: post.wordCount,
            difficulty: post.difficulty,
            trending: post.trending,
            featured: post.featured
          }
        }
      })
  }

  return new Response(JSON.stringify(feed, null, 2), {
    headers: {
      'Content-Type': 'application/feed+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}

function absolutize(baseUrl: string, url: string): string {
  if (/^https?:\/\//i.test(url)) return url
  return `${baseUrl}${url.startsWith('/') ? url : `/${url}`}`
}

