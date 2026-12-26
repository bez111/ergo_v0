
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
  data: SchemaData
}

export function SchemaOrg({ data }: SchemaOrgProps) {
  const schema = {
    '@context': 'https://schema.org',
    ...data
  }

  return (
    <JsonLd data={schema} />
  )
} 