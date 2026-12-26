export function generateDocsSchema() {
  const baseUrl = 'https://www.ergoblockchain.org'
  
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${baseUrl}/docs`,
      name: 'Ergo Documentation Hub',
      description: 'Comprehensive documentation for Ergo Platform covering blockchain technology, development, mining, and ecosystem.',
      url: `${baseUrl}/docs`,
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${baseUrl}`,
        name: 'Ergo Platform',
        url: baseUrl
      },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: baseUrl
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Documentation',
            item: `${baseUrl}/docs`
          }
        ]
      },
      mainEntity: {
        '@type': 'ItemList',
        name: 'Documentation Categories',
        numberOfItems: 6,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Getting Started',
            url: `${baseUrl}/docs/why-ergo`,
            description: 'Essential resources for newcomers to Ergo'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Introduction',
            url: `${baseUrl}/docs/introduction`,
            description: 'Deep dive into Ergo philosophy and features'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Ecosystem',
            url: `${baseUrl}/docs/ecosystem`,
            description: 'Applications and services built on Ergo'
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: 'Development',
            url: `${baseUrl}/docs/developers`,
            description: 'Resources for developers building on Ergo'
          },
          {
            '@type': 'ListItem',
            position: 5,
            name: 'Mining',
            url: `${baseUrl}/docs/miners`,
            description: 'Mining guides and pool information'
          },
          {
            '@type': 'ListItem',
            position: 6,
            name: 'Resources',
            url: `${baseUrl}/docs/introduction/resources`,
            description: 'Additional learning materials and references'
          }
        ]
      }
    },
  ]
} 