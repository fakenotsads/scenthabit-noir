export const metadata = {
  title: { absolute: 'Shop — ScentHabit | Smell Better. Live Better.' },
  description:
    'Shop 7 original perfume decants — Rasasi, Armaf, Khadlaj, Lattafa, French Avenue & Nautica in 3/5/10/15/30ml from ৳160. Cash on Delivery anywhere in Bangladesh.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Shop — ScentHabit | Smell Better. Live Better.',
    description: '7 original perfume decants from ৳160. Cash on Delivery nationwide.',
    url: 'https://scenthabit-noir.vercel.app/shop',
    images: [{ url: 'https://scenthabit-noir.vercel.app/og-image-v5.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'ScentHabit — Smell Better. Live Better.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shop — ScentHabit | Smell Better. Live Better.',
    description: '7 original perfume decants from ৳160. Cash on Delivery nationwide.',
    images: ['https://scenthabit-noir.vercel.app/og-image-v5.jpg'],
  },
};

export default function ShopLayout({ children }) {
  return children;
}
