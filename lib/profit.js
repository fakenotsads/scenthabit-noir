// Admin-only profit counting. NEVER import this into customer-facing pages
// or public APIs — cost/profit data must stay inside the admin panel.
//
// Math (per decant size):
//   perfume cost = (base bottle price / bottle ml) * decant ml
//   total cost   = perfume cost + empty decant bottle cost
//   profit       = selling price - total cost
//   margin %     = profit / selling price
// Empty bottle costs from Sad: 3ml ৳35, 5ml ৳40, 10ml ৳50.
// 15ml ৳60 / 30ml ৳80 are ESTIMATES (not yet given by Sad) — editable in admin.
// Base prices: ScentZone full bottle; signature: SignatureFrag decant prices.
// Researched 2026-12-16; source URL per product. All editable in admin Profit
// tab and saved to DB; this seed is insert-if-absent only.
export const PROFIT_SIZES = [3, 5, 10, 15, 30];

export const DEFAULT_PROFIT_CONFIG = {
  emptyBottle: { 3: 35, 5: 40, 10: 50, 15: 60, 30: 80 },
  products: {
    'rasasi-hawas-ice': {
      basePrice: 2900, bottleMl: 100,
      signature: {},
      source: 'https://scentzonebd.com/shop/perfume-for-men/rasasi-hawas-ice-edp-for-men/',
      signatureSource: '', signatureRange: '৳195–৳2,990', checkedAt: '2026-12-16',
    },
    'rasasi-hawas-ice-freeze': {
      basePrice: 3100, bottleMl: 100,
      signature: {},
      source: 'https://scentzonebd.com/shop/perfume-for-men/rasasi-hawas-ice-freeze-edp-100ml-for-men/',
      signatureSource: 'https://signaturefrag.com/products/hawas-ice-freeze', signatureRange: '৳205–৳3,490', checkedAt: '2026-12-16',
    },
    'armaf-odyssey-mandarin-sky': {
      basePrice: 2750, bottleMl: 100, signature: {}, source: 'https://scentzonebd.com/shop/perfume-for-men/armaf-odyssey-mandarin/', signatureSource: '', signatureRange: '৳185–৳2,400', checkedAt: '2026-12-16',
    },
    'khadlaj-island-dreams': {
      basePrice: 2850, bottleMl: 100, signature: {}, source: 'https://scentzonebd.com/shop/perfume-for-men/khadlaj-island-dreams-extrait/', signatureSource: '', signatureRange: '৳180–৳2,950', checkedAt: '2026-12-16',
    },
    'lattafa-art-of-universe': {
      basePrice: 4400, bottleMl: 100, signature: {}, source: 'https://scentzonebd.com/shop/perfume-for-men/lattafa-art-of-universe/', signatureSource: '', signatureRange: '৳250–৳4,890', checkedAt: '2026-12-16',
    },
    'french-avenue-vulcan-feu': {
      basePrice: 3600, bottleMl: 100, signature: {}, source: 'https://scentzonebd.com/shop/perfume-for-men/french-avenue-vulcan-feu/', signatureSource: 'https://signaturefrag.com/product/vulcan-few-by-french-avenue/', signatureRange: '৳210–৳3,750', checkedAt: '2026-12-16',
    },
  },
};

export function sizeProfit(config, slug, ml, sellingPrice) {
  const p = config?.products?.[slug];
  const basePrice = Number(p?.basePrice) || 0;
  const bottleMl = Number(p?.bottleMl) || 0;
  const empty = Number(config?.emptyBottle?.[ml]) || 0;
  if (!basePrice || !bottleMl || !sellingPrice) return null;
  const perfumeCost = (basePrice / bottleMl) * ml;
  const totalCost = perfumeCost + empty;
  const profit = sellingPrice - totalCost;
  return { perfumeCost, empty, totalCost, profit, margin: (profit / sellingPrice) * 100 };
}

// Estimated profit for one order using CURRENT config (not historical costs).
// Delivery charge excluded; coupon discount deducted from profit.
export function orderProfit(config, order) {
  if (!order || order.status === 'cancelled') return null;
  let profit = 0;
  let known = false;
  for (const i of order.items || []) {
    const r = sizeProfit(config, i.slug, i.ml, i.price);
    if (!r) continue;
    known = true;
    profit += r.profit * (i.qty || 1);
  }
  if (!known) return null;
  return profit - (order.discount || 0);
}
