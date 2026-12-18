'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCard, RecentlyViewed, ShopError, SkeletonGrid, useShop } from '../components';

const CATS = ['All', 'Combo', 'Best Sellers', 'New Arrivals', 'For Men', 'For Women', 'Unisex', 'Atomizer'];

function ShopInner() {
  const params = useSearchParams();
  const { data, error, retry } = useShop();
  const [q, setQ] = useState('');
  const [brand, setBrand] = useState(params.get('brand') || 'All');
  const [cat, setCat] = useState(CATS.includes(params.get('cat')) ? params.get('cat') : 'All');
  const [sort, setSort] = useState('featured');
  const [shown, setShown] = useState(24);

  // Header/footer menu links (For Him / For Her / Unisex, brands) change the
  // query string without remounting this page when already on /shop, so the
  // filters must follow the URL — otherwise the menu appears to do nothing.
  const paramCat = params.get('cat');
  const paramBrand = params.get('brand');
  useEffect(() => {
    setCat(CATS.includes(paramCat) ? paramCat : 'All');
    setBrand(paramBrand || 'All');
    setShown(24);
  }, [paramCat, paramBrand]);

  const products = data?.products || [];
  const cats = data ? CATS.filter((c) => c === 'All' || products.some((p) => p.categories.includes(c))) : CATS;
  const brands = ['All', ...new Set(products.map((p) => p.brand))];
  const price5 = (p) => (p.sizes.find((s) => s.ml === 5) || p.sizes[0]).price;

  const list = useMemo(() => {
    let out = products.filter((p) =>
      (brand === 'All' || p.brand === brand) &&
      (cat === 'All' || p.categories.includes(cat)) &&
      (p.name + ' ' + p.brand).toLowerCase().includes(q.toLowerCase()));
    if (sort === 'low') out = [...out].sort((a, b) => price5(a) - price5(b));
    if (sort === 'high') out = [...out].sort((a, b) => price5(b) - price5(a));
    if (sort === 'name') out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }, [products, brand, cat, q, sort]);

  return (
    <div className="wrap section">
      <h2>Shop</h2>
      <p className="sub">All {products.length} products — original perfume decants 3/5/10/15/30ml, plus atomizer bottles.</p>
      <ShopError error={error} onRetry={retry} />
      <div className="filters">
        <input placeholder="Search perfume or brand…" value={q} onChange={(e) => { setQ(e.target.value); setShown(24); }} />
        <select value={brand} onChange={(e) => setBrand(e.target.value)}>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => { setCat(c); setShown(24); }}>{c}</button>
        ))}
      </div>
      {!data && !error && <SkeletonGrid count={12} />}
      {data && list.length === 0 && <p>No products match your search.</p>}
      <div className="grid">
        {list.slice(0, shown).map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      <RecentlyViewed products={products} />
      {shown < list.length && (
        <p style={{ textAlign: 'center', marginTop: 24 }}>
          <button className="btn ghost" onClick={() => setShown(shown + 24)}>Load More ({list.length - shown} left)</button>
        </p>
      )}
    </div>
  );
}

export default function Shop() {
  return <Suspense fallback={<div className="wrap section"><h2>Shop</h2><SkeletonGrid count={12} /></div>}><ShopInner /></Suspense>;
}
