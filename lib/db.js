import fs from 'fs';
import path from 'path';
import seedProducts from '../data/products.json';

const COLLECTIONS = ['products', 'users', 'orders', 'coupons', 'settings', 'carts'];
export const usingMongo = !!process.env.MONGODB_URI;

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
    settings: [{ key: 'shop', dhaka: 70, outside: 130, freeOver: 3000, whatsapp: '8801610844204' }],
    carts: [],
  };
}

/* ---------- MongoDB mode ---------- */
let mongoClientPromise = null;
async function mongoDb() {
  if (!mongoClientPromise) {
    const { MongoClient } = await import('mongodb');
    mongoClientPromise = new MongoClient(process.env.MONGODB_URI).connect();
    console.log('[scenthabit] Database mode: MongoDB Atlas (MONGODB_URI set)');
  }
  const client = await mongoClientPromise;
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
  return [...localLoad()[coll]];
}
export async function findOne(coll, pred) {
  return (await all(coll)).find(pred) || null;
}
export async function insert(coll, doc) {
  if (usingMongo) {
    const db = await mongoDb();
    const r = await db.collection(coll).insertOne({ ...doc });
    return { ...doc, id: String(r.insertedId) };
  }
  const store = localLoad();
  const saved = { ...doc, id: newId() };
  store[coll].push(saved);
  localSave();
  return saved;
}
export async function update(coll, id, patch) {
  if (usingMongo) {
    const { ObjectId } = await import('mongodb');
    const db = await mongoDb();
    await db.collection(coll).updateOne({ _id: new ObjectId(id) }, { $set: patch });
    return toDoc(await db.collection(coll).findOne({ _id: new ObjectId(id) }));
  }
  const store = localLoad();
  const i = store[coll].findIndex((d) => d.id === id);
  if (i < 0) return null;
  store[coll][i] = { ...store[coll][i], ...patch };
  localSave();
  return store[coll][i];
}
export async function remove(coll, id) {
  if (usingMongo) {
    const { ObjectId } = await import('mongodb');
    const db = await mongoDb();
    await db.collection(coll).deleteOne({ _id: new ObjectId(id) });
    return true;
  }
  const store = localLoad();
  store[coll] = store[coll].filter((d) => d.id !== id);
  localSave();
  return true;
}

/* ---------- Seed on first run ---------- */
let seeded = null;
export async function ensureSeed() {
  if (!seeded) {
    seeded = (async () => {
      // Brand rename: the seeded NOIR10 coupon becomes SC10 in existing DBs.
      const coupons = await all('coupons');
      const oldCoupon = coupons.find((c) => c.code === 'NOIR10');
      if (oldCoupon) {
        if (coupons.some((c) => c.code === 'SC10')) await remove('coupons', oldCoupon.id);
        else await update('coupons', oldCoupon.id, { code: 'SC10' });
      }
      const products = await all('products');
      if (products.length) return;
      const docs = seedDocs();
      for (const coll of ['products', 'coupons', 'settings']) {
        for (const doc of docs[coll]) await insert(coll, doc);
      }
      console.log(`[scenthabit] Seeded ${docs.products.length} products, coupons, settings`);
    })();
  }
  return seeded;
}

export async function getSettings() {
  await ensureSeed();
  return (await findOne('settings', (s) => s.key === 'shop')) ||
    { dhaka: 70, outside: 130, freeOver: 3000, whatsapp: '8801610844204' };
}
