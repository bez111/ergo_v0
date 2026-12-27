/**
 * Glossary Internationalization Utilities
 * 
 * This module provides functions for localizing glossary terms.
 * 
 * Strategy:
 * 1. Glossary terms in glossary.ts serve as the English (default) source
 * 2. Translations are stored in messages/{locale}.json under "glossaryTerms.{slug}"
 * 3. getLocalizedGlossaryTerm() merges translations with original term data
 * 
 * To add a translation for a term:
 * 1. Add to messages/ru.json (or other locale):
 *    "glossaryTerms": {
 *      "eutxo": {
 *        "term": "Модель eUTXO",
 *        "shortDefinition": "Расширенный UTXO - программируемая модель...",
 *        "definition": "Полное определение...",
 *        "keyPoints": ["Пункт 1", "Пункт 2"],
 *        "faq": [
 *          { "question": "Вопрос?", "answer": "Ответ" }
 *        ]
 *      }
 *    }
 * 
 * 2. Only include fields that should be translated
 *    Technical fields (slug, category, difficulty, etc.) remain from the original
 */

import { type GlossaryFAQ, type GlossaryTerm } from './glossary'

export interface GlossaryTermTranslation {
  term?: string
  shortDefinition?: string
  definition?: string
  keyPoints?: string[]
  technicalDetails?: string
  useCases?: string[]
  seoTitle?: string
  seoDescription?: string
  faq?: GlossaryFAQ[]
}

export type GlossaryTermsTranslations = Record<string, GlossaryTermTranslation>

/**
 * Get a localized glossary term by merging translation with original
 */
export function getLocalizedGlossaryTerm(
  term: GlossaryTerm,
  translations?: GlossaryTermsTranslations
): GlossaryTerm {
  const translation = translations?.[term.slug]
  if (!translation) return term
  
  const nextKeyPoints = translation.keyPoints ?? term.keyPoints
  const nextTechnicalDetails = translation.technicalDetails ?? term.technicalDetails
  const nextUseCases = translation.useCases ?? term.useCases
  const nextSeoTitle = translation.seoTitle ?? term.seoTitle
  const nextSeoDescription = translation.seoDescription ?? term.seoDescription

  return {
    ...term,
    term: translation.term ?? term.term,
    shortDefinition: translation.shortDefinition ?? term.shortDefinition,
    definition: translation.definition ?? term.definition,
    ...(nextKeyPoints !== undefined ? { keyPoints: nextKeyPoints } : {}),
    ...(nextTechnicalDetails !== undefined ? { technicalDetails: nextTechnicalDetails } : {}),
    ...(nextUseCases !== undefined ? { useCases: nextUseCases } : {}),
    ...(nextSeoTitle !== undefined ? { seoTitle: nextSeoTitle } : {}),
    ...(nextSeoDescription !== undefined ? { seoDescription: nextSeoDescription } : {}),
    faq: translation.faq ?? term.faq,
  }
}

// Re-export for convenience
export { type GlossaryFAQ, type GlossaryTerm } from './glossary'

