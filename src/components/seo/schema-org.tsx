
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Organization,
  WebSite,
  Article,
  FAQPage,
  HowTo,
  SoftwareApplication,
  Product,
  Event,
  Person,
  TechArticle,
  Course,
  DefinedTerm,
  DefinedTermSet,
  BreadcrumbList,
} from '@/types/schema'
import { JsonLd } from "@/components/seo/json-ld"

type SchemaType = 
  | 'Organization'
  | 'WebSite'
  | 'Article'
  | 'FAQPage'
  | 'HowTo'
  | 'SoftwareApplication'
  | 'Product'
  | 'Event'
  | 'Person'
  | 'TechArticle'
  | 'Course'
  | 'DefinedTerm'
  | 'DefinedTermSet'
  | 'BreadcrumbList'

type SchemaData = 
  | Organization
  | WebSite
  | Article
  | FAQPage
  | HowTo
  | SoftwareApplication
  | Product
  | Event
  | Person
  | TechArticle
  | Course
  | DefinedTerm
  | DefinedTermSet
  | BreadcrumbList
  | Record<string, unknown> // Allow custom schemas

interface SchemaOrgProps {
  type: SchemaType | string // Allow custom types
  data: SchemaData
}

export function SchemaOrg({ type, data }: SchemaOrgProps) {
  const schema = {
    '@context': 'https://schema.org',
    ...data
  }

  return (
    <JsonLd data={schema} />
  )
} 