
export interface TopicTranslation {
  title?: string
  subtitle?: string
  heroStatement?: string
  introduction?: string
  whatMakesUnique?: string
  keyDifferentiators?: string[]
  /** In the order of the English list. */
  keyTerms?: { term: string; shortDefinition: string }[]
}

export type TopicsTranslations = Record<string, TopicTranslation>


