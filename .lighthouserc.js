// Checks a site that is already running: npm run build && npm start, then npm run lighthouse
module.exports = {
  ci: {
    collect: {
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/blog',
        'http://localhost:3000/blog/sigma-protocols-explained',
        'http://localhost:3000/docs/introduction/eutxo',
        'http://localhost:3000/technology',
        'http://localhost:3000/use',
      ],
      numberOfRuns: 3,
      // The network and the processor really are slowed down. The default only calculates what a slow phone would do.
      // Next to the server every script arrives before the first paint, so the calculation adds all of them to the
      // time of the main text: it says 3.2-4.5 s where the slowed browser shows the text after 2.1-2.4 s.
      settings: { throttlingMethod: 'devtools' },
    },
    assert: {
      assertions: {
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:performance': ['warn', { minScore: 0.8 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        // Google calls 2.5 s good. A picture or a background that comes after the text costs a second more.
        'largest-contentful-paint': ['error', { maxNumericValue: 3000 }],
        'total-blocking-time': ['warn', { maxNumericValue: 300 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './artifacts/lighthouse' },
  },
}
