/** Languages of the site, in the order of the language menu. English has no prefix in the address. */
export const locales = [
  'en', 'ru', 'zh-cn', 'zh-tw',
  'tr', 'ko-kr', 'es', 'pt-br',
  'ja', 'de', 'fr', 'it',
] as const;

export type Locale = (typeof locales)[number];
