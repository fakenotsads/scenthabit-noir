import { NextResponse } from 'next/server';
import { all, ensureSeed, getSettings } from '../../../lib/db';
import { comboProduct } from '../../../lib/combo';

export const dynamic = 'force-dynamic';

export async function GET() {
  await ensureSeed();
  const [products, settings, reviews] = await Promise.all([
    all('products'), getSettings(), all('reviews'),
  ]);
  // Visible-review rating summary per product (for cards + product page).
  const bySlug = new Map();
  for (const r of reviews) {
    if (r.hidden === true) continue;
    const cur = bySlug.get(r.slug) || { count: 0, sum: 0 };
    cur.count += 1;
    cur.sum += r.rating;
    bySlug.set(r.slug, cur);
  }
  const visible = products
    .filter((p) => p.active !== false)
    .map((p) => {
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
  return NextResponse.json({
    products: combo ? [combo, ...visible] : visible,
    settings,
  });
}
