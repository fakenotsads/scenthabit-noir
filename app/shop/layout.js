export const metadata = {
  title: { absolute: 'Shop — ScentHabit | Smell Better. Live Better.' },
  description:
    'Shop 6 original perfume decants — Rasasi, Armaf, Khadlaj, Lattafa & French Avenue in 3/5/10/15/30ml from ৳180. Cash on Delivery anywhere in Bangladesh.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Shop — ScentHabit | Smell Better. Live Better.',
    description: '6 original perfume decants from ৳180. Cash on Delivery nationwide.',
    url: 'https://scenthabit-noir.vercel.app/shop',
    images: [{ url: 'https://scenthabit-noir.vercel.app/og-image-v4.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'ScentHabit — Smell Better. Live Better.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shop — ScentHabit | Smell Better. Live Better.',
    description: '6 original perfume decants from ৳180. Cash on Delivery nationwide.',
    images: ['https://scenthabit-noir.vercel.app/og-image-v4.jpg'],
  },
};

export default function ShopLayout({ children }) {
  return children;
}
