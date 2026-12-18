// In-process cache for the public /api/shop payload (Sad 2026-12-18:
// shop load took 8.6s once, ~1s warm). Serverless instances each hold
// their own copy; TTL is short (30s) and any product/settings/review/
// coupon mutation through lib/db invalidates the local copy instantly.
// Another instance may serve up to 30s-stale prices/stock display —
// checkout always re-reads the DB, so orders never use stale data.
const TTL_MS = 30 * 1000;
const store = globalThis.__scenthabitShopCache || (globalThis.__scenthabitShopCache = { at: 0, payload: null });

export function getShopCache() {
  if (store.payload && Date.now() - store.at < TTL_MS) return store.payload;
  return null;
}
export function setShopCache(payload) {
  store.payload = payload;
  store.at = Date.now();
}
export function invalidateShopCache() {
  store.payload = null;
  store.at = 0;
}
export const SHOP_CACHE_TTL_MS = TTL_MS;
