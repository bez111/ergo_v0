/** "2026-12-26" as people write it in this language: 26 December 2026. */
export const longDate = (day: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day))
