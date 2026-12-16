import products from '../../../data/products.json';
import { KEEP_FIVE_SLUGS, NEW_PRODUCTS, VULCAN_FEU, ATOMIZER_PRODUCT } from '../../../lib/db';
import ProductClient from './ProductClient';

const SITE_URL = 'https://scenthabit-noir.vercel.app';
const ALL = [...products.filter((p) => KEEP_FIVE_SLUGS.includes(p.slug)), ...NEW_PRODUCTS, VULCAN_FEU, ATOMIZER_PRODUCT];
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
  const title = isAtomizer ? `${p.name} 10ml — ৳${low}` : `${p.name} Decant — from ৳${low}`;
  const description = isAtomizer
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
