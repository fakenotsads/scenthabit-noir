import products from '../data/products.json';
import { EXTRA_PRODUCTS } from '../lib/db';

const SITE_URL = 'https://scenthabit-noir.vercel.app';

export default function sitemap() {
  const staticPages = ['', '/shop', '/track', '/login', '/register'].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'daily' : 'monthly',
    priority: path === '' ? 1 : path === '/shop' ? 0.9 : 0.4,
  }));
  const productPages = [...products, ...EXTRA_PRODUCTS].map((p) => ({
    url: `${SITE_URL}/product/${p.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));
  return [...staticPages, ...productPages];
}
