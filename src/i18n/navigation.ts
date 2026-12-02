import { createElement, type ComponentProps } from 'react'
import NextLink from 'next/link'
import { createNavigation } from 'next-intl/navigation'
import { routing } from './routing'
import { isDocsPath } from './docs-path'

const navigation = createNavigation(routing)
export const { redirect, usePathname, useRouter } = navigation

type SiteLinkProps = ComponentProps<typeof navigation.Link>

function englishDocument(href: SiteLinkProps['href']) {
  const path = typeof href === 'string' ? href : href.pathname
  if (!path || (typeof href === 'object' && (href.host || href.hostname || href.protocol))) return null
  if (isDocsPath(path)) return path
  const prefix = path.split('/')[1]
  if (!routing.locales.some(code => code === prefix)) return null
  const canonical = path.slice(prefix.length + 1)
  return isDocsPath(canonical) ? canonical : null
}

export function Link({ href, locale, ...props }: SiteLinkProps) {
  const doc = englishDocument(href)
  if (doc) {
    const destination = typeof href === 'string' ? doc : { ...href, pathname: doc }
    return createElement(NextLink, { ...props, href: destination, hrefLang: 'en' })
  }
  return createElement(navigation.Link, { ...props, href, locale })
}

export function getPathname(args: Parameters<typeof navigation.getPathname>[0]) {
  const doc = englishDocument(args.href)
  if (!doc) return navigation.getPathname(args)
  const href = typeof args.href === 'string' ? doc : { ...args.href, pathname: doc }
  return navigation.getPathname({ ...args, href, locale: 'en', forcePrefix: false })
}
