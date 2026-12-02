import { createElement, type ComponentProps } from 'react'
import NextLink from 'next/link'
import { createNavigation } from 'next-intl/navigation'
import { routing } from './routing'
import { isDocsPath } from './docs-path'

const navigation = createNavigation(routing)
export const { redirect, usePathname, useRouter } = navigation

type SiteLinkProps = ComponentProps<typeof navigation.Link>

// Documentation is English. API endpoints and public files have one URL for every locale.
function sharedPath(href: SiteLinkProps['href']) {
  const path = typeof href === 'string' ? href : href.pathname
  if (!path?.startsWith('/') || path.startsWith('//')) return null
  if (typeof href === 'object' && (href.host || href.hostname || href.protocol)) return null

  const prefix = path.split('/')[1]
  const canonical = routing.locales.some(code => code === prefix) ? path.slice(prefix.length + 1) : path
  const pathname = canonical.split(/[?#]/, 1)[0]
  const sharedResource = /^\/(?:api|\.well-known)(?:\/|$)/.test(pathname) ||
    /\.(?:json|xml|txt|pdf|html|avif|webp|png|jpe?g|svg|ico|css|js|ts|woff2)$/i.test(pathname)
  return sharedResource || isDocsPath(pathname) ? canonical : null
}

export function Link({ href, locale, ...props }: SiteLinkProps) {
  const shared = sharedPath(href)
  if (shared) {
    const destination = typeof href === 'string' ? shared : { ...href, pathname: shared }
    return createElement(NextLink, { ...props, href: destination, ...(isDocsPath(shared) ? { hrefLang: 'en' } : { prefetch: false }) })
  }
  return createElement(navigation.Link, { ...props, href, locale })
}

export function getPathname(args: Parameters<typeof navigation.getPathname>[0]) {
  const shared = sharedPath(args.href)
  if (!shared) return navigation.getPathname(args)
  const href = typeof args.href === 'string' ? shared : { ...args.href, pathname: shared }
  return navigation.getPathname({ ...args, href, locale: 'en', forcePrefix: false })
}
