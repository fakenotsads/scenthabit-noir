export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/profile', '/cart', '/checkout'],
    },
    sitemap: 'https://scenthabit-noir.vercel.app/sitemap.xml',
  };
}
