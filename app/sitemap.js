import products from '../data/products.json';
import { KEEP_FIVE_SLUGS, NEW_PRODUCTS, VULCAN_FEU, GO_MANGO } from '../lib/db';
import { ARTICLES } from '../lib/blog';
import { COMBO_SLUG } from '../lib/combo';

const SITE_URL = 'https://scenthabit-noir.vercel.app';

export default function sitemap() {
  const staticPages = ['', '/shop', '/track', '/login', '/register'].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'daily' : 'monthly',
    priority: path === '' ? 1 : path === '/shop' ? 0.9 : 0.4,
  }));
  const productPages = [...products.filter((p) => KEEP_FIVE_SLUGS.includes(p.slug)), ...NEW_PRODUCTS, VULCAN_FEU, GO_MANGO, { slug: COMBO_SLUG }].map((p) => ({
    url: `${SITE_URL}/product/${p.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));
  const blogPages = [
    { url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    ...ARTICLES.map((a) => ({
      url: `${SITE_URL}/blog/${a.slug}`,
      lastModified: a.date,
      changeFrequency: 'monthly',
      priority: 0.7,
    })),
  ];
  return [...staticPages, ...productPages, ...blogPages];
}
