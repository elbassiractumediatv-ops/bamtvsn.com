export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/'],
    },
    sitemap: 'https://www.bamtvsn.com/sitemap.xml',
    host: 'https://www.bamtvsn.com',
  };
}
