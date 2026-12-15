export const metadata = {
  title: 'Shop All Perfume Decants',
  description:
    'Shop 58 original perfume decants — Lattafa, Armaf, Afnan & Rasasi in 3/5/10/15/30ml from ৳90. Cash on Delivery anywhere in Bangladesh.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Shop All Perfume Decants | ScentHabit Noir',
    description: '58 original perfume decants from ৳90. Cash on Delivery nationwide.',
    url: 'https://scenthabit-noir.vercel.app/shop',
    images: [{ url: '/products/lattafa-khamrah-eau-de-parfum.jpeg', width: 800, height: 800, alt: 'ScentHabit Noir decants' }],
  },
};

export default function ShopLayout({ children }) {
  return children;
}
