// Discovery Set combo (Sad picked preview 2026-12-18): customer chooses
// any 5 perfumes, all in one size — 5 x 3ml for ৳849 or 5 x 5ml for
// ৳1,249. Fixed set price (not sum-of-prices) so the offer reads simply;
// margin checked 2026-12-18 against ScentZone base + empty bottle costs:
//   5x3ml: separate avg ৳989 (bundle-deal ৳890), cost avg ~৳665,
//          worst-case cost ~৳680 -> profit ৳169-184 (~20-22% margin)
//   5x5ml: separate avg ৳1,456 (bundle-deal ৳1,310), cost avg ~৳1,017,
//          worst-case cost ~৳1,042 -> profit ৳207-232 (~17-19% margin)
// (Nautica base cost unknown; it is the cheapest decant, so sets
// including it should cost less, not more. Box/packaging not counted.)
// The combo is a VIRTUAL product: it is not stored in the products
// collection, it is built from the live perfumes in /api/shop and
// validated again server-side in the order API, which decrements each
// chosen perfume's stock. Client-sent prices/choices are never trusted.
export const COMBO_SLUG = 'discovery-set';
export const COMBO_PICK = 5;
export const COMBO_SIZES = [
  { ml: 3, price: 849 },
  { ml: 5, price: 1249 },
];

export const isComboSlug = (slug) => slug === COMBO_SLUG;

// Perfumes the customer can pick from: live, not the atomizer, not the
// combo itself.
export function comboChoices(products = []) {
  return products.filter((p) => p.active !== false
    && !p.categories?.includes('Atomizer')
    && !p.categories?.includes('Combo')
    && p.slug !== COMBO_SLUG);
}

export function comboProduct(products = []) {
  const choices = comboChoices(products);
  if (choices.length < COMBO_PICK) return null;
  return {
    id: COMBO_SLUG,
    slug: COMBO_SLUG,
    name: 'Discovery Set — Choose Any 5',
    brand: 'ScentHabit',
    categories: ['ScentHabit', 'Combo', 'Best Sellers', 'New Arrivals'],
    description: 'Build your own Discovery Set: choose any 5 original perfumes, hand-poured as 3ml or 5ml decants in sealed atomizers. Perfect for trying new scents before buying a bigger size. Cash on Delivery across Bangladesh.',
    image: '/og-image-v5.jpg',
    images: ['/og-image-v5.jpg'],
    sizes: COMBO_SIZES.map((s) => ({ ...s })),
    // Display stock only; real availability is per chosen perfume and is
    // enforced in the order API. Min stock keeps the card honest-ish.
    stockMl: Math.min(...choices.map((p) => p.stockMl ?? 0)),
    active: true,
    badge: 'Combo Deal',
    combo: true,
    ratingCount: 0,
    ratingAvg: 0,
  };
}

// Server-side validation of a combo cart line. Returns the chosen
// product docs, or an error string. Exactly 5 distinct live perfumes,
// each with enough stock for one decant of the set size.
export function validateComboChoices(products = [], slugs, ml) {
  const list = Array.isArray(slugs) ? slugs.map((s) => String(s || '').trim()) : [];
  if (list.length !== COMBO_PICK || new Set(list).size !== COMBO_PICK) {
    return { error: `Please choose exactly ${COMBO_PICK} different perfumes for your Discovery Set` };
  }
  const pool = comboChoices(products);
  const chosen = [];
  for (const slug of list) {
    const p = pool.find((x) => x.slug === slug);
    if (!p) return { error: 'A perfume in your Discovery Set is unavailable — please choose again' };
    if ((p.stockMl ?? 0) < ml) return { error: `${p.name} is out of stock for the Discovery Set` };
    chosen.push(p);
  }
  return { chosen };
}
