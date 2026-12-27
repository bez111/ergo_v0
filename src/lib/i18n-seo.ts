// International SEO helpers for Ergo Platform.
import { isDocsPath } from '../i18n/docs-path'
import { locales, type Locale } from '../i18n/locales'

export { locales, type Locale }

const defaultLocale: Locale = 'en'

interface LocaleConfig {
  name: string
  nativeName: string
  flag: string
  hreflang: string
  direction: 'ltr' | 'rtl'
  currency: string
  domain: string
}

export const localeConfig: Record<Locale, LocaleConfig> = {
  en: {
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    hreflang: 'en',
    direction: 'ltr',
    currency: 'USD',
    domain: 'ergoblockchain.org'
  },
  ru: {
    name: 'Russian',
    nativeName: 'Русский',
    flag: '🇷🇺',
    hreflang: 'ru',
    direction: 'ltr',
    currency: 'RUB',
    domain: 'ergoblockchain.org'
  },
  'zh-cn': {
    name: 'Chinese Simplified',
    nativeName: '简体中文',
    flag: '🇨🇳',
    hreflang: 'zh-CN',
    direction: 'ltr',
    currency: 'CNY',
    domain: 'ergoblockchain.org'
  },
  'zh-tw': {
    name: 'Chinese Traditional',
    nativeName: '繁體中文',
    flag: '🇹🇼',
    hreflang: 'zh-TW',
    direction: 'ltr',
    currency: 'TWD',
    domain: 'ergoblockchain.org'
  },
  tr: {
    name: 'Turkish',
    nativeName: 'Türkçe',
    flag: '🇹🇷',
    hreflang: 'tr',
    direction: 'ltr',
    currency: 'TRY',
    domain: 'ergoblockchain.org'
  },
  'ko-kr': {
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
    hreflang: 'ko-KR',
    direction: 'ltr',
    currency: 'KRW',
    domain: 'ergoblockchain.org'
  },
  es: {
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    hreflang: 'es',
    direction: 'ltr',
    currency: 'EUR',
    domain: 'ergoblockchain.org'
  },
  'pt-br': {
    name: 'Portuguese (Brazil)',
    nativeName: 'Português (Brasil)',
    flag: '🇧🇷',
    hreflang: 'pt-BR',
    direction: 'ltr',
    currency: 'BRL',
    domain: 'ergoblockchain.org'
  },
  ja: {
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    hreflang: 'ja',
    direction: 'ltr',
    currency: 'JPY',
    domain: 'ergoblockchain.org'
  },
  de: {
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    hreflang: 'de',
    direction: 'ltr',
    currency: 'EUR',
    domain: 'ergoblockchain.org'
  },
  fr: {
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    hreflang: 'fr',
    direction: 'ltr',
    currency: 'EUR',
    domain: 'ergoblockchain.org'
  },
  it: {
    name: 'Italian',
    nativeName: 'Italiano',
    flag: '🇮🇹',
    hreflang: 'it',
    direction: 'ltr',
    currency: 'EUR',
    domain: 'ergoblockchain.org'
  }
}

const localePrefixPattern = new RegExp(`^/(${locales.filter((locale) => locale !== defaultLocale).join('|')})(?=/|$)`, 'i')

export function getLocalizedPath(pathname: string, locale: Locale): string {
  const cleanPath = stripLocalePrefix(pathname)
  if (locale === defaultLocale || isDocsPath(cleanPath)) {
    return cleanPath
  }
  return `/${locale}${cleanPath === '/' ? '' : cleanPath}`
}

function stripLocalePrefix(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const stripped = normalized.replace(localePrefixPattern, '')
  return stripped === '' ? '/' : stripped
}
