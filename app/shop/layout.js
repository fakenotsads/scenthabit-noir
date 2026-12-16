export const metadata = {
  title: 'Shop All Perfume Decants',
  description:
    'Shop 6 original perfume decants — Rasasi, Armaf, Khadlaj, Lattafa & French Avenue in 3/5/10/15/30ml from ৳180. Cash on Delivery anywhere in Bangladesh.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Shop All Perfume Decants | ScentHabit',
    description: '6 original perfume decants from ৳180. Cash on Delivery nationwide.',
    url: 'https://scenthabit-noir.vercel.app/shop',
    images: [{ url: 'https://scenthabit-noir.vercel.app/og-image-v3.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'ScentHabit — Original Perfume Decants in Bangladesh' }],
  },
};

export default function ShopLayout({ children }) {
  return children;
}
