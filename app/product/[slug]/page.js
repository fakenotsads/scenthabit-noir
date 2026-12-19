import products from '../../../data/products.json';
import { KEEP_FIVE_SLUGS, NEW_PRODUCTS, VULCAN_FEU, GO_MANGO, ATOMIZER_PRODUCT } from '../../../lib/db';
import { COMBO_SLUG, COMBO_SIZES } from '../../../lib/combo';
import ProductClient from './ProductClient';

const SITE_URL = 'https://scenthabit-noir.vercel.app';
// Discovery Set combo is virtual (lib/combo.js); listed here only so its
// page + share meta exist like a normal product.
const COMBO_PAGE = {
  slug: COMBO_SLUG,
  name: 'Discovery Set — Choose Any 5',
  brand: 'ScentHabit',
  categories: ['ScentHabit', 'Combo'],
  description: 'Choose any 5 original perfumes as hand-poured 3ml or 5ml decants in sealed atomizers.',
  image: '/og-image-v5.jpg',
  sizes: COMBO_SIZES,
};
const ALL = [...products.filter((p) => KEEP_FIVE_SLUGS.includes(p.slug)), ...NEW_PRODUCTS, VULCAN_FEU, GO_MANGO, ATOMIZER_PRODUCT, COMBO_PAGE];
const find = (slug) => ALL.find((p) => p.slug === slug);
const priceRange = (p) => {
  const prices = p.sizes.map((s) => s.price);
  return { low: Math.min(...prices), high: Math.max(...prices) };
};

export function generateStaticParams() {
  return ALL.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = find(slug);
  if (!p) return { title: 'Product not found' };
  const { low } = priceRange(p);
  const isAtomizer = p.categories?.includes('Atomizer');
  const isCombo = p.categories?.includes('Combo');
  const title = isCombo
    ? `Discovery Set — Choose Any 5 Perfumes from ৳${low}`
    : isAtomizer ? `${p.name} 10ml — ৳${low}` : `${p.name} Decant — from ৳${low}`;
  const description = isCombo
    ? `${p.description} 5 x 3ml ৳849 or 5 x 5ml ৳1,249, Cash on Delivery anywhere in Bangladesh.`
    : isAtomizer
      ? `${p.description} ৳${low}, Cash on Delivery anywhere in Bangladesh.`
      : `${p.description} Original ${p.name} decant in ${p.sizes.map((s) => s.ml).join('/')}ml from ৳${low}. Cash on Delivery anywhere in Bangladesh.`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: {
      type: 'website',
      siteName: 'ScentHabit',
      title: `${title} | ScentHabit`,
      description,
      url: `${SITE_URL}/product/${p.slug}`,
      images: [{ url: p.image, width: 800, height: 800, alt: p.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [p.image] },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = find(slug);
  const jsonLd = p && {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.categories?.includes('Atomizer') ? p.name : `${p.name} Decant`,
    description: p.description,
    image: (p.images?.length ? p.images : [p.image]).map((src) => `${SITE_URL}${src}`),
    brand: { '@type': 'Brand', name: p.brand || p.name.split(' ')[0] },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'BDT',
      lowPrice: priceRange(p).low,
      highPrice: priceRange(p).high,
      offerCount: p.sizes.length,
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/product/${p.slug}`,
    },
  };
  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <ProductClient slug={slug} />
    </>
  );
}
