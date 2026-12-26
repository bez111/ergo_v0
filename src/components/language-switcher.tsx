'use client'

import { useEffect, useRef } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { usePathname } from '@/i18n/navigation'
import { isDocsPath } from '@/i18n/docs-path'
import { locales, localeConfig, type Locale } from '@/i18n/request'

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale
  const current = localeConfig[locale]
  const pathname = usePathname()
  const t = useTranslations('language')
  const picker = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    function dismissOutside(event: PointerEvent | FocusEvent) {
      const group = picker.current
      if (group?.open && event.target instanceof Node && !group.contains(event.target)) group.open = false
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
    }
  }, [])

  const inDocs = isDocsPath(pathname)

  return (
    <details ref={picker} name="ergo-header-sections" className="group/language relative"
      onKeyDown={event => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary')?.focus()
        }
      }}>
      <summary role="button" aria-label={`${t('switchLanguage')}: ${current.hreflang}, ${current.name}`} title={t('switchLanguage')}
        className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1 rounded-md border border-primary/20 px-1.5 font-mono text-xs text-white hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-orange-400 min-[360px]:gap-1.5 min-[360px]:px-2 sm:px-3 sm:text-sm [&::-webkit-details-marker]:hidden">
        <Globe aria-hidden="true" className="hidden size-3.5 shrink-0 min-[320px]:block sm:size-4" />
        <span className="uppercase 2xl:hidden">{current.hreflang}</span>
        <span lang={current.hreflang} className="hidden 2xl:inline">{current.name}</span>
        <ChevronDown aria-hidden="true" className="hidden size-3.5 shrink-0 transition-transform group-open/language:rotate-180 min-[360px]:block motion-reduce:transition-none" />
      </summary>
      <ul aria-label={t('switchLanguage')}
        className="fixed inset-x-2 top-16 z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-neutral-950 p-1.5 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-56">
        {inDocs && <li className="px-3 py-2 text-xs leading-snug text-neutral-300">Documentation is in English. Choose another language to open its homepage.</li>}
        {locales.map(code => {
          const option = localeConfig[code]
          const href = code === 'en' ? pathname : `/${code}${inDocs || pathname === '/' ? '' : pathname}`
          return (
            <li key={code}>
              <a data-site-language="" href={href} hrefLang={option.hreflang} aria-current={code === locale ? 'true' : undefined}
                onClick={event => {
                  document.cookie = `NEXT_LOCALE=${code}; path=/; max-age=31536000; SameSite=Lax`
                  if (!inDocs || code === 'en') {
                    event.currentTarget.search = window.location.search
                    event.currentTarget.hash = window.location.hash
                  }
                }}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/[.07] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 aria-[current=true]:text-orange-300">
                <span lang={option.hreflang} dir={option.dir}>{option.name}</span>
                <span className="ml-auto font-mono text-xs text-neutral-400">{option.hreflang}</span>
                {code === locale && <Check aria-hidden="true" className="size-3.5" />}
              </a>
            </li>
          )
        })}
      </ul>
    </details>
  )
}
