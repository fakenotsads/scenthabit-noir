import fs from 'fs';
import path from 'path';
import seedProducts from '../data/products.json';
import { DEFAULT_PROFIT_CONFIG } from './profit';
import { invalidateShopCache } from './shopcache';

const COLLECTIONS = ['products', 'users', 'orders', 'coupons', 'settings', 'carts', 'reviews'];
export const usingMongo = !!process.env.MONGODB_URI;

// Added by Sad 2026-12-16 from his premium-shop screenshot. Sold in
// 5/10/30ml only, at exactly his screenshot prices/stock.
export const EXTRA_PRODUCTS = [
  {
    slug: 'creed-aventus',
    name: 'Aventus',
    brand: 'Creed',
    categories: ['Creed', 'For Men', 'Best Sellers'],
    description: 'Smoky pineapple and birch over a musky base — the compliment-getter. Notes: pineapple, birch, musk. Hand-poured decant of Creed Aventus in 5ml, 10ml or 30ml; Cash on Delivery across Bangladesh.',
    image: '/products/creed-aventus.jpg',
    sizes: [
      { ml: 5, price: 1450 },
      { ml: 10, price: 2650 },
      { ml: 30, price: 7200 },
    ],
    stockMl: 140,
    active: true,
    badge: 'Bestseller',
  },
  {
    slug: 'maison-francis-kurkdjian-baccarat-rouge-540',
    name: 'Baccarat Rouge 540',
    brand: 'Maison Francis Kurkdjian',
    categories: ['Maison Francis Kurkdjian', 'Unisex'],
    description: 'Warm saffron and amberwood with that famous airy sweetness. Notes: saffron, amberwood, cedar. Hand-poured decant of Maison Francis Kurkdjian Baccarat Rouge 540 in 5ml, 10ml or 30ml; Cash on Delivery across Bangladesh.',
    image: '/products/maison-francis-kurkdjian-baccarat-rouge-540.jpg',
    sizes: [
      { ml: 5, price: 1650 },
      { ml: 10, price: 2950 },
      { ml: 30, price: 7900 },
    ],
    stockMl: 110,
    active: true,
    badge: 'Iconic',
  },
];

// Sad 2026-12-16: shop sells ONLY these five. Everything else is hidden
// (active=false), never deleted, so he can re-activate from admin anytime.
export const KEEP_FIVE_SLUGS = [
  'rasasi-hawas-ice',
  'rasasi-hawas-ice-freeze',
  'armaf-odyssey-mandarin-sky',
  'khadlaj-island-dreams',
  'lattafa-art-of-universe',
];

// New keepers not in the original catalogue. Prices matched to
// SignatureFrag per-size decant prices (Sad's pick 2026-12-16);
// stock is the 300ml placeholder.
export const NEW_PRODUCTS = [
  {
    slug: 'rasasi-hawas-ice-freeze',
    name: 'Rasasi Hawas Ice Freeze',
    brand: 'Rasasi',
    categories: ['Rasasi', 'For Men', 'New Arrivals'],
    description: 'Hand-poured decant of Rasasi Hawas Ice Freeze — mandarin, bergamot, ginger and mint over lily of the valley and sandalwood. Choose 3ml, 5ml, 10ml, 15ml or 30ml. Decanted from the original perfume; Cash on Delivery across Bangladesh.',
    image: '/products/rasasi-hawas-ice-freeze.jpg',
    sizes: [
      { ml: 3, price: 205 },
      { ml: 5, price: 310 },
      { ml: 10, price: 509 },
      { ml: 15, price: 689 },
      { ml: 30, price: 1319 },
    ],
    stockMl: 300,
    active: true,
    badge: 'New Arrival',
  },
  {
    slug: 'khadlaj-island-dreams',
    name: 'Khadlaj Island Dreams',
    brand: 'Khadlaj',
    categories: ['Khadlaj', 'Unisex', 'New Arrivals'],
    description: 'Hand-poured decant of Khadlaj Island Dreams — bergamot, ginger and grapefruit over ambroxan and musk. Choose 3ml, 5ml, 10ml, 15ml or 30ml. Decanted from the original perfume; Cash on Delivery across Bangladesh.',
    image: '/products/khadlaj-island-dreams.jpg',
    sizes: [
      { ml: 3, price: 180 },
      { ml: 5, price: 259 },
      { ml: 10, price: 429 },
      { ml: 15, price: 579 },
      { ml: 30, price: 1199 },
    ],
    stockMl: 300,
    active: true,
    badge: 'New Arrival',
  },
  {
    slug: 'lattafa-art-of-universe',
    name: 'Lattafa Art of Universe',
    brand: 'Lattafa',
    categories: ['Lattafa', 'Unisex', 'New Arrivals'],
    description: 'Hand-poured decant of Lattafa Art of Universe — mandarin, ginger, mint and pear over orange blossom and musk. Choose 3ml, 5ml, 10ml, 15ml or 30ml. Decanted from the original perfume; Cash on Delivery across Bangladesh.',
    image: '/products/lattafa-art-of-universe.jpg',
    sizes: [
      { ml: 3, price: 250 },
      { ml: 5, price: 380 },
      { ml: 10, price: 649 },
      { ml: 15, price: 909 },
      { ml: 30, price: 1819 },
    ],
    stockMl: 300,
    active: true,
    badge: 'New Arrival',
  },
];

// Sad 2026-12-16: "vulcan Feu" — 6th live product. Prices matched to
// SignatureFrag (Sad's pick 2026-12-16); stock 300ml placeholder.
export const VULCAN_FEU = {
  slug: 'french-avenue-vulcan-feu',
  name: 'French Avenue Vulcan Feu',
  brand: 'French Avenue',
  categories: ['French Avenue', 'Unisex', 'New Arrivals'],
  description: 'Hand-poured decant of French Avenue Vulcan Feu — mango, ginger and lemon over jasmine and violet, on cedar, amber and musk. Choose 3ml, 5ml, 10ml, 15ml or 30ml. Decanted from the original perfume; Cash on Delivery across Bangladesh.',
  image: '/products/french-avenue-vulcan-feu.jpg',
  sizes: [
      { ml: 3, price: 210 },
      { ml: 5, price: 309 },
      { ml: 10, price: 509 },
      { ml: 15, price: 709 },
      { ml: 30, price: 1449 },
    ],
  stockMl: 300,
  active: true,
  badge: 'New Arrival',
};

// Sad 2026-12-19: "Add mango" — Armaf Odyssey Go Mango, 8th live perfume.
// ScentZone 100ml base ৳2,750 (his cart screenshot), same base as Mandarin
// Sky, so same decant prices 185/255/429/579/1209 keep the same margin.
// Unisex (For Men And Women). Stock 100ml = the one bottle he is buying;
// set real stock in admin if he buys more. Photo: real yellow bottle.
export const GO_MANGO = {
  slug: 'armaf-odyssey-go-mango',
  name: 'Armaf Odyssey Go Mango',
  brand: 'Armaf',
  categories: ['Armaf', 'Unisex', 'New Arrivals'],
  description: 'Hand-poured decant of Armaf Odyssey Go Mango — lemon, ginger and pink pepper over ripe mango and tonka bean, on vanilla, amber and musk. Choose 3ml, 5ml, 10ml, 15ml or 30ml. Decanted from the original perfume; Cash on Delivery across Bangladesh.',
  image: '/products/armaf-odyssey-go-mango.jpg',
  images: ['/products/armaf-odyssey-go-mango.jpg'],
  sizes: [
    { ml: 3, price: 185 },
    { ml: 5, price: 255 },
    { ml: 10, price: 429 },
    { ml: 15, price: 579 },
    { ml: 30, price: 1209 },
  ],
  stockMl: 100,
  active: true,
  badge: 'New Arrival',
};

// Sad 2026-12-16: "Add Atomizer to shop by category" + 5 colour photos,
// 10ml = ৳180 only. Empty refillable travel atomizer (not a perfume), so
// it is excluded from the admin Profit tab. Stock = 300 placeholder.
export const ATOMIZER_PRODUCT = {
  slug: 'premium-atomizer-bottle',
  name: 'Premium Atomizer Bottle',
  brand: 'ScentHabit',
  categories: ['ScentHabit', 'Atomizer', 'New Arrivals'],
  description: 'Empty refillable 10ml travel atomizer spray bottle — fill it with your favourite perfume and carry it anywhere. Colours: Black, Grey Marble, Brown, White, Green — choose your colour above. Cash on Delivery across Bangladesh.',
  image: '/products/atomizer-black.jpg',
  images: [
    '/products/atomizer-black.jpg',
    '/products/atomizer-grey-marble.jpg',
    '/products/atomizer-brown.jpg',
    '/products/atomizer-white.jpg',
    '/products/atomizer-green.jpg',
  ],
  // Sad approved 2026-12-16: customer picks a colour on the product page;
  // it travels through cart → order → admin/invoice. First = default.
  colors: [
    { name: 'Black', image: '/products/atomizer-black.jpg' },
    { name: 'Grey Marble', image: '/products/atomizer-grey-marble.jpg' },
    { name: 'Brown', image: '/products/atomizer-brown.jpg' },
    { name: 'White', image: '/products/atomizer-white.jpg' },
    { name: 'Green', image: '/products/atomizer-green.jpg' },
  ],
  sizes: [{ ml: 10, price: 180 }],
  stockMl: 300,
  active: true,
  badge: 'New',
};

// Sad 2026-12-16: multiple images on the perfumes. Only ONE real photo of
// each live perfume exists in our assets (checked scenthabit-next, the
// premium-shop HTML and space assets — no alternate shots), so galleries
// start with that one and Sad can add more in admin (Images list).
// Mandarin Sky looked "short": the bottle sat low with a big empty top,
// so its main file is now a tight square crop and the original full shot
// is kept as the second gallery image.
export const GALLERY_IMAGES = {
  'rasasi-hawas-ice': ['/products/rasasi-hawas-ice.png'],
  'rasasi-hawas-ice-freeze': ['/products/rasasi-hawas-ice-freeze.jpg'],
  'armaf-odyssey-mandarin-sky': [
    '/products/armaf-odyssey-mandarin-sky.png',
    '/products/armaf-odyssey-mandarin-sky-full.jpg',
  ],
  'khadlaj-island-dreams': ['/products/khadlaj-island-dreams.jpg'],
  'lattafa-art-of-universe': ['/products/lattafa-art-of-universe.jpg'],
  'french-avenue-vulcan-feu': ['/products/french-avenue-vulcan-feu.jpg'],
};

// Option B list prices (3/5/10/15/30ml) from pricing-plan-27pct.md,
// Sad's pick 2026-12-16 ("both options" = charm + bundle). Cheapest is
// Mandarin Sky 3ml ৳179, so hero/meta say "decants from ৳179".
export const PRICING_27PCT = {
  'rasasi-hawas-ice': [189, 289, 479, 689, 1329],
  'rasasi-hawas-ice-freeze': [199, 299, 499, 729, 1399],
  'armaf-odyssey-mandarin-sky': [179, 279, 449, 659, 1279],
  'khadlaj-island-dreams': [189, 279, 469, 679, 1299],
  'lattafa-art-of-universe': [259, 399, 679, 999, 1949],
  'french-avenue-vulcan-feu': [219, 339, 569, 839, 1629],
};

// Sad 2026-12-16: prices again — keep SignatureFrag's profit margin, but
// where their margin is below 30% raise ours by ~2 points (his example
// 21.7% -> 24%). Cost = ScentZone base/100*ml + bottle 35/40/50/60/80;
// >=30% sizes keep the Signature price, <30% raised to margin+2pts
// rounded up to a charm ending 9. Cheapest is Island Dreams 3ml ৳180,
// so hero/meta say "decants from ৳180". Bundle deal stays as-is.
export const PRICING_SIG_PLUS2 = {
  'rasasi-hawas-ice': [195, 275, 469, 639, 1329],
  'rasasi-hawas-ice-freeze': [205, 310, 509, 689, 1319],
  'armaf-odyssey-mandarin-sky': [185, 255, 429, 579, 1209],
  'khadlaj-island-dreams': [180, 259, 429, 579, 1199],
  'lattafa-art-of-universe': [250, 380, 649, 909, 1819],
  'french-avenue-vulcan-feu': [210, 309, 509, 709, 1449],
};

// SignatureFrag per-size selling prices (3/5/10/15/30ml), read from their
// product pages 2026-12-16; Sad picked matching these exactly.
export const SIGNATURE_SELLING_PRICES = {
  'rasasi-hawas-ice-freeze': [205, 310, 490, 670, 1280],
  'khadlaj-island-dreams': [180, 250, 415, 565, 1160],
  'lattafa-art-of-universe': [250, 380, 630, 880, 1770],
  'french-avenue-vulcan-feu': [210, 295, 490, 685, 1410],
};

function seedDocs() {
  const brands = ['Afnan', 'Armaf', 'Lattafa', 'Rasasi'];
  return {
    products: seedProducts.map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: brands.find((b) => p.categories.includes(b)) || p.name.split(' ')[0],
      categories: p.categories.filter((c) => !['Decants', 'Atomizer', 'Gift Set'].includes(c)),
      description: p.description || '',
      image: p.image,
      sizes: p.sizes.map((s) => ({ ml: s.ml, price: s.price })),
      stockMl: 300,
      active: true,
    })),
    users: [],
    orders: [],
    coupons: [{ code: 'SC10', percent: 10, active: true }],
    settings: [{ key: 'shop', dhaka: 70, outside: 130, freeOver: 0, whatsapp: '8801610844204', premiumBottleUpgrade: 149 }],
    carts: [],
    reviews: [],
  };
}

/* ---------- MongoDB mode ---------- */
// Cache the client promise on globalThis so warm serverless instances
// (and dev HMR) reuse one connection pool instead of reconnecting.
async function mongoDb() {
  if (!globalThis.__scenthabitMongoPromise) {
    const { MongoClient } = await import('mongodb');
    globalThis.__scenthabitMongoPromise = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    }).connect().catch((e) => {
      globalThis.__scenthabitMongoPromise = null; // allow retry after failure
      throw e;
    });
    console.log('[scenthabit] Database mode: MongoDB Atlas (MONGODB_URI set)');
  }
  const client = await globalThis.__scenthabitMongoPromise;
  return client.db(process.env.MONGODB_DB || 'scenthabit-noir');
}
const toDoc = (d) => (d ? { ...d, id: String(d._id), _id: undefined } : null);

/* ---------- Local JSON fallback (dev only, no MONGODB_URI) ---------- */
const localFile = path.join(process.cwd(), 'data', 'local-store.json');
let localCache = null;
function localLoad() {
  if (localCache) return localCache;
  try {
    localCache = JSON.parse(fs.readFileSync(localFile, 'utf8'));
  } catch {
    localCache = Object.fromEntries(COLLECTIONS.map((c) => [c, []]));
  }
  for (const c of COLLECTIONS) if (!Array.isArray(localCache[c])) localCache[c] = [];
  console.log('[scenthabit] Database mode: LOCAL JSON fallback (MONGODB_URI unset) — dev only');
  return localCache;
}
function localSave() {
  try { fs.writeFileSync(localFile, JSON.stringify(localCache, null, 1)); } catch { /* read-only fs: keep in memory */ }
}
let localSeq = Date.now();
const newId = () => String(++localSeq);

/* ---------- Generic collection API ---------- */
export async function all(coll) {
  if (usingMongo) {
    const db = await mongoDb();
    return (await db.collection(coll).find({}).toArray()).map(toDoc);
  }
  return [...(localLoad()[coll] || [])];
}
export async function findOne(coll, pred) {
  return (await all(coll)).find(pred) || null;
}
// Targeted query (avoids full-collection scans on hot paths like
// /api/shop and seed-marker checks). Supports equality and {$ne: v}.
function matchesQuery(doc, query) {
  return Object.entries(query).every(([k, v]) => (
    v && typeof v === 'object' && '$ne' in v ? doc[k] !== v.$ne : doc[k] === v
  ));
}
export async function findWhere(coll, query = {}, projection = null) {
  if (usingMongo) {
    const db = await mongoDb();
    const cursor = db.collection(coll).find(query, projection ? { projection } : undefined);
    return (await cursor.toArray()).map(toDoc);
  }
  return (localLoad()[coll] || []).filter((d) => matchesQuery(d, query));
}
export async function findBy(coll, query) {
  const rows = await findWhere(coll, query);
  return rows[0] || null;
}
export async function count(coll, query = {}) {
  if (usingMongo) {
    const db = await mongoDb();
    return db.collection(coll).countDocuments(query);
  }
  return (localLoad()[coll] || []).filter((d) => matchesQuery(d, query)).length;
}
let settingsCache = null; // {at, value} for getSettings, 30s TTL
// Any change that can alter the public shop payload drops its cache.
const SHOP_CACHE_COLLECTIONS = new Set(['products', 'settings', 'reviews', 'coupons']);
function noteMutation(coll) {
  if (SHOP_CACHE_COLLECTIONS.has(coll)) invalidateShopCache();
  if (coll === 'settings') settingsCache = null;
}
export async function insert(coll, doc) {
  if (usingMongo) {
    const db = await mongoDb();
    const r = await db.collection(coll).insertOne({ ...doc });
    noteMutation(coll);
    return { ...doc, id: String(r.insertedId) };
  }
  const store = localLoad();
  const saved = { ...doc, id: newId() };
  store[coll].push(saved);
  localSave();
  noteMutation(coll);
  return saved;
}
export async function update(coll, id, patch) {
  if (usingMongo) {
    const { ObjectId } = await import('mongodb');
    const db = await mongoDb();
    await db.collection(coll).updateOne({ _id: new ObjectId(id) }, { $set: patch });
    noteMutation(coll);
    return toDoc(await db.collection(coll).findOne({ _id: new ObjectId(id) }));
  }
  const store = localLoad();
  const i = store[coll].findIndex((d) => d.id === id);
  if (i < 0) return null;
  store[coll][i] = { ...store[coll][i], ...patch };
  localSave();
  noteMutation(coll);
  return store[coll][i];
}
export async function remove(coll, id) {
  if (usingMongo) {
    const { ObjectId } = await import('mongodb');
    const db = await mongoDb();
    await db.collection(coll).deleteOne({ _id: new ObjectId(id) });
    noteMutation(coll);
    return true;
  }
  const store = localLoad();
  store[coll] = store[coll].filter((d) => d.id !== id);
  localSave();
  noteMutation(coll);
  return true;
}

/* ---------- Seed on first run ---------- */
let seeded = null;
export async function ensureSeed() {
  if (!seeded) {
    seeded = (async () => {
      // Fast path (2026-12-18 speed fix): one settings fetch for every
      // marker check below instead of ~15 full-collection scans, and
      // targeted coupon/product checks. On a fully-migrated DB (live)
      // ensureSeed now costs ~3 small queries per cold instance.
      const settingsByKey = new Map((await all('settings')).map((d) => [d.key, d]));
      // Brand rename: the seeded NOIR10 coupon becomes SC10 in existing DBs.
      const oldCoupon = await findBy('coupons', { code: 'NOIR10' });
      if (oldCoupon) {
        if (await findBy('coupons', { code: 'SC10' })) await remove('coupons', oldCoupon.id);
        else await update('coupons', oldCoupon.id, { code: 'SC10' });
      }
      if (!(await count('products'))) {
        const docs = seedDocs();
        for (const coll of ['products', 'coupons', 'settings']) {
          for (const doc of docs[coll]) await insert(coll, doc);
        }
        console.log(`[scenthabit] Seeded ${docs.products.length} products, coupons, settings`);
      }
      // One-time insert of EXTRA_PRODUCTS into existing DBs. The marker
      // setting makes it run once only: later admin edits (or a delete)
      // are never overwritten/resurrected on redeploy.
      const marker = settingsByKey.get('extra-products-v1') || null;
      if (!marker) {
        const current = await all('products');
        for (const extra of EXTRA_PRODUCTS) {
          if (!current.some((p) => p.slug === extra.slug)) await insert('products', { ...extra });
        }
        await insert('settings', { key: 'extra-products-v1', doneAt: Date.now() });
        console.log('[scenthabit] Extra products migration done');
      }
      // One-time keep-five trim: insert the 3 new keepers if absent, then
      // active=true for the five keepers and active=false for everything
      // else (hidden, not deleted). Marker-guarded so later admin
      // re-activations/edits/deletes are never overwritten on redeploy.
      const keepMarker = settingsByKey.get('keep-five-v1') || null;
      if (!keepMarker) {
        let current = await all('products');
        for (const p of NEW_PRODUCTS) {
          if (!current.some((x) => x.slug === p.slug)) await insert('products', { ...p });
        }
        current = await all('products');
        for (const p of current) {
          const shouldBeActive = KEEP_FIVE_SLUGS.includes(p.slug);
          if ((p.active !== false) !== shouldBeActive) {
            await update('products', p.id, { active: shouldBeActive });
          }
        }
        await insert('settings', { key: 'keep-five-v1', doneAt: Date.now() });
        console.log('[scenthabit] Keep-five migration done: 5 live, rest hidden');
      }
      // v2 fix: concurrent serverless instances raced v1 and inserted
      // duplicate copies of a new keeper (live shop showed 8, with
      // Art of Universe x4). Dedupe by slug (keep first), re-apply
      // keepers-only active, then add a unique slug index so seed
      // inserts can never duplicate again.
      const keepMarker2 = settingsByKey.get('keep-five-v2') || null;
      if (!keepMarker2) {
        const seen = new Set();
        for (const p of await all('products')) {
          if (seen.has(p.slug)) await remove('products', p.id);
          else seen.add(p.slug);
        }
        let current = await all('products');
        for (const p of NEW_PRODUCTS) {
          if (!current.some((x) => x.slug === p.slug)) {
            try { await insert('products', { ...p }); } catch { /* raced insert */ }
          }
        }
        current = await all('products');
        for (const p of current) {
          const shouldBeActive = KEEP_FIVE_SLUGS.includes(p.slug);
          if ((p.active !== false) !== shouldBeActive) {
            await update('products', p.id, { active: shouldBeActive });
          }
        }
        if (usingMongo) {
          try {
            const db = await mongoDb();
            await db.collection('products').createIndex({ slug: 1 }, { unique: true });
          } catch { /* index is a safety net, not required */ }
        }
        await insert('settings', { key: 'keep-five-v2', doneAt: Date.now() });
        console.log('[scenthabit] Keep-five v2 dedupe done');
      }
      // One-time insert of Vulcan Feu as the 6th live product. Marker-
      // guarded insert-if-absent: later admin edits/hide/delete are
      // never overwritten/resurrected on redeploy.
      // Profit config seed (admin-only costs): insert-if-absent so Sad's
      // edits in the Profit tab survive every redeploy.
      let profitDoc = settingsByKey.get('profit') || null;
      if (!profitDoc) {
        try { await insert('settings', { key: 'profit', ...DEFAULT_PROFIT_CONFIG }); } catch { /* raced insert */ }
        profitDoc = await findBy('settings', { key: 'profit' });
        console.log('[scenthabit] Profit config seeded');
      }
      // One-time fill of SignatureFrag per-size decant prices (read from
      // their product pages 2026-12-16) into the existing profit config.
      // Fill-if-empty only: any value Sad already typed in admin wins, and
      // the marker stops this ever running again after his later edits.
      const sigMarker = settingsByKey.get('profit-signature-v1') || null;
      if (!sigMarker && profitDoc) {
        const products = { ...(profitDoc.products || {}) };
        for (const [slug, def] of Object.entries(DEFAULT_PROFIT_CONFIG.products)) {
          const cur = { ...(products[slug] || {}) };
          const signature = { ...(cur.signature || {}) };
          for (const [ml, price] of Object.entries(def.signature || {})) {
            if (!(Number(signature[ml]) > 0)) signature[ml] = price;
          }
          cur.signature = signature;
          if (!cur.signatureSource && def.signatureSource) cur.signatureSource = def.signatureSource;
          products[slug] = cur;
        }
        await update('settings', profitDoc.id, { products });
        await insert('settings', { key: 'profit-signature-v1', doneAt: Date.now() });
        console.log('[scenthabit] Profit SignatureFrag prices filled');
      }
      const vulcanMarker = settingsByKey.get('vulcan-feu-v1') || null;
      if (!vulcanMarker) {
        const current = await all('products');
        if (!current.some((p) => p.slug === VULCAN_FEU.slug)) {
          try { await insert('products', { ...VULCAN_FEU }); } catch { /* raced insert, unique slug index */ }
        }
        await insert('settings', { key: 'vulcan-feu-v1', doneAt: Date.now() });
        console.log('[scenthabit] Vulcan Feu migration done');
      }
      // One-time: Sad picked matching SELLING prices to SignatureFrag
      // (2026-12-16) for the 4 products that differed. Hawas Ice and
      // Mandarin Sky already matched. Marker-guarded so his later admin
      // price edits are never overwritten on redeploy.
      const sigPriceMarker = settingsByKey.get('signature-price-match-v1') || null;
      if (!sigPriceMarker) {
        const current = await all('products');
        for (const [slug, prices] of Object.entries(SIGNATURE_SELLING_PRICES)) {
          const prod = current.find((x) => x.slug === slug);
          if (prod) {
            const sizes = [3, 5, 10, 15, 30].map((ml, i) => ({ ml, price: prices[i] }));
            await update('products', prod.id, { sizes });
          }
        }
        await insert('settings', { key: 'signature-price-match-v1', doneAt: Date.now() });
        console.log('[scenthabit] SignatureFrag selling-price match done');
      }
      // One-time: Atomizer category product + multi-image galleries.
      // Insert-if-absent / fill-if-empty only, marker-guarded: later admin
      // edits (prices, images, hide, delete) survive every redeploy.
      const atomizerMarker = settingsByKey.get('atomizer-gallery-v1') || null;
      if (!atomizerMarker) {
        const current = await all('products');
        if (!current.some((p) => p.slug === ATOMIZER_PRODUCT.slug)) {
          try { await insert('products', { ...ATOMIZER_PRODUCT }); } catch { /* raced insert, unique slug index */ }
        }
        for (const [slug, images] of Object.entries(GALLERY_IMAGES)) {
          const prod = current.find((x) => x.slug === slug);
          if (prod && !(Array.isArray(prod.images) && prod.images.length)) {
            await update('products', prod.id, { images });
          }
        }
        await insert('settings', { key: 'atomizer-gallery-v1', doneAt: Date.now() });
        console.log('[scenthabit] Atomizer product + galleries migration done');
      }
      // One-time: atomizer colour selector (Sad approved 2026-12-16).
      // Fill-if-empty colours + swap the old "note your colour" text for
      // "choose your colour above"; marker-guarded so Sad's later admin
      // colour/description edits (or a delete) survive redeploys.
      const colourMarker = settingsByKey.get('atomizer-colours-v1') || null;
      if (!colourMarker) {
        const atomizer = (await all('products')).find((p) => p.slug === ATOMIZER_PRODUCT.slug);
        if (atomizer) {
          const patch = {};
          if (!(Array.isArray(atomizer.colors) && atomizer.colors.length)) {
            patch.colors = ATOMIZER_PRODUCT.colors;
          }
          if (String(atomizer.description || '').includes('note your colour')) {
            patch.description = atomizer.description.replace(
              'Colours: Grey Marble, Brown, Black, White, Green. Please note your colour choice in the order note or on WhatsApp.',
              'Colours: Black, Grey Marble, Brown, White, Green — choose your colour above.',
            );
          }
          if (Object.keys(patch).length) await update('products', atomizer.id, patch);
        }
        await insert('settings', { key: 'atomizer-colours-v1', doneAt: Date.now() });
        console.log('[scenthabit] Atomizer colours migration done');
      }
      // One-time: Option B pricing (Sad picked charm + bundle 2026-12-16,
      // pricing-plan-27pct.md). Charm prices 10/15/30ml + buffered 3/5ml
      // so margin stays ≥27% even after the 10% bundle discount.
      // Marker-guarded: later admin price edits are never overwritten.
      const pricingMarker = settingsByKey.get('pricing-27pct-v1') || null;
      if (!pricingMarker) {
        const current = await all('products');
        for (const [slug, prices] of Object.entries(PRICING_27PCT)) {
          const prod = current.find((x) => x.slug === slug);
          if (prod) {
            const sizes = [3, 5, 10, 15, 30].map((ml, i) => ({ ml, price: prices[i] }));
            await update('products', prod.id, { sizes });
          }
        }
        await insert('settings', { key: 'pricing-27pct-v1', doneAt: Date.now() });
        console.log('[scenthabit] Option B 27% pricing migration done');
      }
      // One-time: Signature-margin +2pts pricing (Sad 2026-12-16, see
      // PRICING_SIG_PLUS2). Marker-guarded: later admin price edits are
      // never overwritten on redeploy. Bundle deal unchanged.
      const sigPlus2Marker = settingsByKey.get('pricing-sig-plus2-v1') || null;
      if (!sigPlus2Marker) {
        const current = await all('products');
        for (const [slug, prices] of Object.entries(PRICING_SIG_PLUS2)) {
          const prod = current.find((x) => x.slug === slug);
          if (prod) {
            const sizes = [3, 5, 10, 15, 30].map((ml, i) => ({ ml, price: prices[i] }));
            await update('products', prod.id, { sizes });
          }
        }
        await insert('settings', { key: 'pricing-sig-plus2-v1', doneAt: Date.now() });
        console.log('[scenthabit] Signature-margin +2 pricing migration done');
      }

      // Free delivery REMOVED (Sad 2026-12-16, superseding the ৳1,500
      // threshold added earlier that day). One-time: force stored shop
      // settings freeOver to 0. getSettings also pins it to 0, and the
      // order API no longer reads it at all.
      const freeDelMarker = settingsByKey.get('remove-free-delivery-v1') || null;
      if (!freeDelMarker) {
        const shop = settingsByKey.get('shop') || null;
        if (shop) await update('settings', shop.id, { freeOver: 0 });
        await insert('settings', { key: 'remove-free-delivery-v1', doneAt: Date.now() });
        console.log('[scenthabit] Free delivery removed (freeOver=0)');
      }
      // One-time: Nautica Voyage fix (Sad approved 2026-12-17). The
      // admin-created product had empty categories (invisible in For Him
      // menu + homepage Bestselling/New Arrivals) and a hotlinked external
      // photo. Merge in the categories and swap the external image for
      // the locally saved one; marker-guarded so later admin edits win.
      const nauticaMarker = settingsByKey.get('nautica-fix-v1') || null;
      if (!nauticaMarker) {
        const nautica = (await all('products')).find(
          (p) => p.slug === 'nautica-voyage-edt-mxpzkjrm' || String(p.slug || '').startsWith('nautica-voyage'),
        );
        if (nautica) {
          const cats = [...(nautica.categories || [])];
          for (const c of ['Nautica', 'For Men', 'Best Sellers', 'New Arrivals']) {
            if (!cats.includes(c)) cats.push(c);
          }
          const patch = { categories: cats };
          const localImage = '/products/nautica-voyage-edt.jpg';
          if (/^https?:\/\//.test(nautica.image || '')) patch.image = localImage;
          const imgs = Array.isArray(nautica.images) ? nautica.images : [];
          if (!imgs.length || imgs.every((i) => /^https?:\/\//.test(i))) {
            patch.images = [localImage];
          }
          await update('products', nautica.id, patch);
        }
        await insert('settings', { key: 'nautica-fix-v1', doneAt: Date.now() });
        console.log('[scenthabit] Nautica Voyage categories + local image fix done');
      }

      // One-time: Odyssey Go Mango as the 8th live perfume (Sad
      // 2026-12-19). Marker-guarded insert-if-absent so later admin
      // edits/hide/delete survive redeploys; also fills the admin Profit
      // config (base ৳2,750) if Sad has not already set it himself.
      const goMangoMarker = settingsByKey.get('go-mango-v1') || null;
      if (!goMangoMarker) {
        const current = await all('products');
        if (!current.some((p) => p.slug === GO_MANGO.slug)) {
          try { await insert('products', { ...GO_MANGO }); } catch { /* raced insert, unique slug index */ }
        }
        const profit = await findBy('settings', { key: 'profit' });
        if (profit && !(profit.products || {})[GO_MANGO.slug]) {
          const products = { ...(profit.products || {}), [GO_MANGO.slug]: DEFAULT_PROFIT_CONFIG.products[GO_MANGO.slug] };
          await update('settings', profit.id, { products });
        }
        await insert('settings', { key: 'go-mango-v1', doneAt: Date.now() });
        console.log('[scenthabit] Odyssey Go Mango migration done');
      }
    })();
    seeded.catch(() => { seeded = null; }); // retry seed after a transient DB failure
  }
  return seeded;
}

export async function getProfitConfig() {
  await ensureSeed();
  const doc = await findBy('settings', { key: 'profit' });
  if (!doc) return DEFAULT_PROFIT_CONFIG;
  return { emptyBottle: doc.emptyBottle || DEFAULT_PROFIT_CONFIG.emptyBottle, products: doc.products || {} };
}

export async function getSettings() {
  if (settingsCache && Date.now() - settingsCache.at < 30000) return settingsCache.value;
  await ensureSeed();
  // Defaults merged under the stored doc so fields added later (e.g.
  // premiumBottleUpgrade, Sad 2026-12-16) work on existing databases
  // without a migration; Sad's saved values always win.
  const defaults = { dhaka: 70, outside: 130, freeOver: 0, whatsapp: '8801610844204', premiumBottleUpgrade: 149 };
  const doc = await findBy('settings', { key: 'shop' });
  const value = { ...defaults, ...(doc || {}), freeOver: 0 };
  settingsCache = { at: Date.now(), value };
  return value;
}
