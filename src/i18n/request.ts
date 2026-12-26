import { getRequestConfig } from 'next-intl/server';
import { locales, type Locale } from './locales';

export { locales, type Locale };

// Локали с префиксами (все кроме английского)
export const localesWithPrefix = locales.filter(locale => locale !== 'en');

// No active RTL locale is enabled yet. Keep this empty until the locale is
// also added to `locales`, routing, messages, sitemap, and SEO metadata.
export const rtlLocales = [] as const;

// Конфигурация локалей с метаданными
export const localeConfig = {
  'en': { name: 'English', dir: 'ltr', hreflang: 'en' },
  'fr': { name: 'Français', dir: 'ltr', hreflang: 'fr' },
  'de': { name: 'Deutsch', dir: 'ltr', hreflang: 'de' },
  'es': { name: 'Español', dir: 'ltr', hreflang: 'es' },
  'zh-cn': { name: '简体中文', dir: 'ltr', hreflang: 'zh-CN' },
  'zh-tw': { name: '繁體中文', dir: 'ltr', hreflang: 'zh-TW' },
  'tr': { name: 'Türkçe', dir: 'ltr', hreflang: 'tr' },
  'ru': { name: 'Русский', dir: 'ltr', hreflang: 'ru' },
  'pt-br': { name: 'Português (BR)', dir: 'ltr', hreflang: 'pt-BR' },
  'it': { name: 'Italiano', dir: 'ltr', hreflang: 'it' },
  'ja': { name: '日本語', dir: 'ltr', hreflang: 'ja' },
  'ko-kr': { name: '한국어', dir: 'ltr', hreflang: 'ko-KR' }
} as const;

// Load and merge all message files from a locale folder
async function loadMessages(locale: string): Promise<Record<string, unknown>> {
  const files = [
    'agent-economy', 'build', 'common', 'demos', 'home', 'blog', 'community', 'compare', 'content-hubs',
    'developer-tools', 'developers', 'ecosystem', 'ecosystem-projects', 'faq', 'hodlers', 'infographics',
    'learn', 'manifesto', 'miners', 'patterns', 'seo', 'start',
    'technology', 'use', 'wallet'
  ];
  
  const modules = await Promise.all(
    files.map(async file => (await import(`../../messages/${locale}/${file}.json`)).default)
  );
  
  // Every top-level key lives in one file, so nothing gets overwritten here.
  return Object.assign({}, ...modules);
}

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale;
  const safeLocale = locale && (locales as readonly string[]).includes(locale) ? locale : 'en';
  
  return {
    locale: safeLocale as string,
    messages: await loadMessages(safeLocale)
  };
});

// Утилитные функции
export function isRtlLocale(locale: string): boolean {
  return (rtlLocales as readonly string[]).includes(locale);
}

export function getLocaleConfig(locale: string) {
  return localeConfig[locale as Locale];
}

export function getDefaultLocale(): Locale {
  return 'en';
}
