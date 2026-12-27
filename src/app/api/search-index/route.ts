import { NextResponse } from 'next/server'
import { getTranslations } from 'next-intl/server'
import { getAllBlogPostsWithUploaded } from '@/app/[locale]/blog/_lib/uploaded-posts'
import docsMetadata from '@/lib/seo/docs-metadata.json'
import { buildSiteSearchIndex } from '@/lib/site-search'
import { menuData, type MenuItem } from '@/app/[locale]/docs/menuData'

// Generate a comprehensive search index for SEO and site search
export async function GET() {
  const baseUrl = 'https://www.ergoblockchain.org'
  const posts = await getAllBlogPostsWithUploaded()
  
  // Index blog posts
  const blogIndex = posts.map(post => ({
    id: `blog-${post.slug}`,
    type: 'blog',
    title: post.title,
    description: post.excerpt,
    content: post.excerpt,
    url: `/blog/${post.slug}`,
    absoluteUrl: `${baseUrl}/blog/${post.slug}`,
    image: post.image,
    author: post.author.name,
    category: post.category,
    tags: post.tags ?? [],
    publishedAt: post.date,
    updatedAt: post.lastUpdated ?? post.date,
    readTime: post.readTime,
    priority: 0.7,
    changeFrequency: 'weekly',
    keywords: [...(post.tags ?? []), post.category, 'ergo', 'blockchain', 'blog'].join(', ')
  }))
  
  // Index documentation pages
  const docsIndex: Record<string, unknown>[] = []
  const flattenDocs = (items: MenuItem[], parent = '') => {
    items.forEach((item: MenuItem) => {
      if (item.href && (item.href === "/docs" || item.href.startsWith("/docs/")) && item.title) {
        docsIndex.push({
          id: `doc-${item.href}`,
          type: 'documentation',
          title: item.title,
          description: item.description || `Documentation for ${item.title}`,
          url: item.href,
          absoluteUrl: `${baseUrl}${item.href}`,
          parent: parent,
          priority: item.href.includes('/developers') ? 0.6 : 0.5,
          changeFrequency: 'monthly',
          keywords: [item.title.toLowerCase(), 'documentation', 'ergo', 'guide'].join(', ')
        })
      }
      if (item.items) {
        flattenDocs(item.items, item.title || '')
      }
    })
  }
  flattenDocs(menuData)
  const menuPaths = new Set(docsIndex.map(item => item.url))
  flattenDocs(Object.entries(docsMetadata)
    .filter(([href]) => !menuPaths.has(href))
    .map(([href, metadata]) => ({ href, ...metadata })))
  
  const t = await getTranslations({ locale: 'en' })
  const mainPages = buildSiteSearchIndex(t, 'en', posts)
    .filter((item) => item.type === 'page')
    .map(({ title, excerpt, href, section, tags }) => ({
      id: href.slice(1) || 'home',
      type: 'page',
      title,
      description: excerpt,
      url: href,
      absoluteUrl: `${baseUrl}${href}`,
      category: section,
      keywords: tags?.join(', '),
    }))

  // Combine all indexes
  const searchIndex = {
    version: '1.0.0',
    generated: new Date().toISOString(),
    totalItems: blogIndex.length + docsIndex.length + mainPages.length,
    index: {
      pages: mainPages,
      blog: blogIndex,
      docs: docsIndex
    },
    stats: {
      totalPages: mainPages.length,
      totalBlogPosts: blogIndex.length,
      totalDocs: docsIndex.length,
      lastUpdated: new Date().toISOString()
    }
  }
  
  return NextResponse.json(searchIndex, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'Content-Type': 'application/json'
    }
  })
}
