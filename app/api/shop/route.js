import { NextResponse } from 'next/server';
import { ensureSeed, findWhere, getSettings } from '../../../lib/db';
import { comboProduct } from '../../../lib/combo';
import { getShopCache, setShopCache } from '../../../lib/shopcache';

// ISR-style caching: Vercel CDN serves this for 30s instead of hitting
// MongoDB on every shop load (force-dynamic bypassed the CDN entirely).
export const revalidate = 30;

const CACHE_HEADERS = {
  // Browser/CDN may reuse for 30s and serve stale while revalidating;
  // matches the in-process cache TTL in lib/shopcache.js.
  'Cache-Control': 'public, max-age=30, s-maxage=30, stale-while-revalidate=60',
};

export async function GET() {
  const cached = getShopCache();
  if (cached) return NextResponse.json(cached, { headers: CACHE_HEADERS });
  await ensureSeed();
  // Targeted queries only: active products + visible review ratings,
  // instead of scanning every product (incl. hidden) and full reviews.
  const [products, settings, reviews] = await Promise.all([
    findWhere('products', { active: { $ne: false } }),
    getSettings(),
    findWhere('reviews', { hidden: { $ne: true } }, { slug: 1, rating: 1 }),
  ]);
  // Visible-review rating summary per product (for cards + product page).
  const bySlug = new Map();
  for (const r of reviews) {
    const cur = bySlug.get(r.slug) || { count: 0, sum: 0 };
    cur.count += 1;
    cur.sum += r.rating;
    bySlug.set(r.slug, cur);
  }
  const visible = products.map((p) => {
    const s = bySlug.get(p.slug);
    return {
      ...p,
      ratingCount: s ? s.count : 0,
      ratingAvg: s ? Math.round((s.sum / s.count) * 10) / 10 : 0,
    };
  });
  // Discovery Set combo is virtual (built from live perfumes, not a
  // stored product) — see lib/combo.js. Shown first so it is easy to find.
  const combo = comboProduct(visible);
  const payload = {
    products: combo ? [combo, ...visible] : visible,
    settings,
  };
  setShopCache(payload);
  return NextResponse.json(payload, { headers: CACHE_HEADERS });
}
