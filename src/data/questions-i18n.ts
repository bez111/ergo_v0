
export interface QuestionTranslation {
  query?: string
  shortAnswer?: string
  keyPoints?: string[]
  seoTitle?: string
  seoDescription?: string
}

export type QuestionsTranslations = Record<string, QuestionTranslation>


