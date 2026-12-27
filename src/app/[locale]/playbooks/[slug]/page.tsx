import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlaybookBySlug,getAllPlaybookSlugs,playbooks,Playbook } from "@/data/playbooks";
import { createTermLinker } from "@/components/glossary/link-terms";
import { relatedInfographics,relatedPosts } from "@/lib/related-content";
import { getLocalizedPlaybookBySlug,type PlaybooksTranslations } from "@/data/playbooks-i18n";
import { PlaybookPageClient } from "./PlaybookPageClient";
import { SchemaOrg } from "@/components/seo/schema-org";
import { getMessages } from "next-intl/server";
import { selectPrebuildParams } from "@/lib/build-surface";
import { ClientMessages } from "@/components/i18n/client-messages";

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllPlaybookSlugs();
  return selectPrebuildParams("playbooks", slugs, (slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  
  // Get translations for non-English locales
  let playbook: Playbook | undefined;
  if (locale !== 'en') {
    try {
      const messages = await getMessages({ locale }) as { playbooksData?: PlaybooksTranslations };
      playbook = getLocalizedPlaybookBySlug(slug, messages?.playbooksData);
    } catch {
      playbook = getPlaybookBySlug(slug);
    }
  } else {
    playbook = getPlaybookBySlug(slug);
  }

  if (!playbook) {
    return {
      title: "Playbook Not Found",
    };
  }

  return {
    title: playbook.seoTitle,
    description: playbook.seoDescription,
    keywords: playbook.keywords,
    openGraph: {
      title: playbook.seoTitle,
      description: playbook.seoDescription,
      type: "article",
      url: `https://www.ergoblockchain.org/playbooks/${playbook.slug}`,
      publishedTime: playbook.publishDate,
      modifiedTime: playbook.updatedDate,
      images: [{ url: "/og/hubs/playbooks.jpg", alt: playbook.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: playbook.seoTitle,
      description: playbook.seoDescription,
      images: ["/og/hubs/playbooks.jpg"],
    },
    alternates: {
      canonical: `https://www.ergoblockchain.org/playbooks/${playbook.slug}`,
    },
  };
}

// Generate HowTo schema for rich snippets
function generateHowToSchema(playbook: Playbook) {
  return {
    "@type": "HowTo",
    name: playbook.title,
    description: playbook.heroDescription,
    totalTime: playbook.timeToComplete,
    estimatedCost: {
      "@type": "MonetaryAmount",
      currency: "USD",
      value: "0",
    },
    step: playbook.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.description,
      ...(step.duration && {
        timeRequired: step.duration,
      }),
      ...(step.resources && step.resources.length > 0 && {
        url: step.resources[0].href.startsWith("http")
          ? step.resources[0].href
          : `https://www.ergoblockchain.org${step.resources[0].href}`,
      }),
    })),
    tool: [
      {
        "@type": "HowToTool",
        name: "Ergo Wallet (Nautilus or SAFEW)",
      },
    ],
  };
}

// Generate Article schema
function generateArticleSchema(playbook: Playbook) {
  return {
    "@type": "TechArticle",
    "@id": `https://www.ergoblockchain.org/playbooks/${playbook.slug}#article`,
    headline: playbook.title,
    description: playbook.seoDescription,
    datePublished: playbook.publishDate,
    dateModified: playbook.updatedDate || playbook.publishDate,
    author: {
      "@type": "Organization",
      name: "Ergo Blockchain",
      url: "https://www.ergoblockchain.org",
    },
    publisher: {
      "@type": "Organization",
      name: "Ergo Blockchain",
      url: "https://www.ergoblockchain.org",
      logo: {
        "@type": "ImageObject",
        url: "https://www.ergoblockchain.org/favicon.ico",
      },
    },
    mainEntityOfPage: `https://www.ergoblockchain.org/playbooks/${playbook.slug}`,
    keywords: playbook.keywords.join(", "),
  };
}

export default async function PlaybookPage({ params }: Props) {
  const { slug, locale } = await params;
  
  // Get translations for non-English locales
  let playbook: Playbook | undefined;
  if (locale !== 'en') {
    try {
      const messages = await getMessages({ locale }) as { playbooksData?: PlaybooksTranslations };
      playbook = getLocalizedPlaybookBySlug(slug, messages?.playbooksData);
    } catch {
      playbook = getPlaybookBySlug(slug);
    }
  } else {
    playbook = getPlaybookBySlug(slug);
  }

  if (!playbook) {
    notFound();
  }

  const linkTerms = createTermLinker();

  return (
    <>
      <SchemaOrg data={generateHowToSchema(playbook)} />
      <SchemaOrg data={generateArticleSchema(playbook)} />

      <ClientMessages locale={locale} pick={["playbookPage"]}>
        <PlaybookPageClient
          playbook={playbook}
          intro={{
            description: createTermLinker()(playbook.heroDescription ?? ""),
            problem: linkTerms(playbook.problemStatement ?? ""),
            solution: linkTerms(playbook.solution ?? ""),
          }}
          infographics={await relatedInfographics(playbook.relatedInfographicTags, 2, locale)}
          posts={relatedPosts(playbook.relatedBlogTags, 2)}
          relatedPlaybooks={playbooks
            .filter((item) => item.cluster === playbook.cluster && item.slug !== playbook.slug)
            .slice(0, 2)
            .map(({ slug, title, subtitle, icon, cluster, timeToComplete, steps }) => ({
              slug, title, subtitle, icon, cluster, timeToComplete, steps: steps.length,
            }))}
        />
      </ClientMessages>
    </>
  );
}
