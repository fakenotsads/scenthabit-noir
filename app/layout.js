import './globals.css';
import { CartProvider, Header, Footer } from './components';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const SITE_URL = 'https://scenthabit-noir.vercel.app';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ScentHabit Noir — Original Perfume Decants in Bangladesh',
    template: '%s | ScentHabit Noir',
  },
  description:
    'Premium 100% original perfume decants in Bangladesh — Lattafa, Armaf, Afnan & Rasasi in 3/5/10/15/30ml, from ৳90. Cash on Delivery nationwide, Dhaka ৳70 / outside ৳130.',
  keywords: [
    'perfume decant Bangladesh', 'original perfume decant', 'Lattafa decant', 'Armaf decant',
    'Afnan decant', 'Rasasi decant', 'Khamrah decant', 'perfume Dhaka', 'ScentHabit',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'ScentHabit Noir',
    locale: 'en_BD',
    url: SITE_URL,
    title: 'ScentHabit Noir — Original Perfume Decants in Bangladesh',
    description:
      'Premium original perfume decants from ৳90 — 3/5/10/15/30ml, Cash on Delivery anywhere in Bangladesh.',
    images: [{ url: '/products/lattafa-khamrah-eau-de-parfum.jpeg', width: 800, height: 800, alt: 'ScentHabit Noir original perfume decants' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ScentHabit Noir — Original Perfume Decants in Bangladesh',
    description: 'Premium original perfume decants from ৳90. Cash on Delivery nationwide.',
    images: ['/products/lattafa-khamrah-eau-de-parfum.jpeg'],
  },
  robots: { index: true, follow: true },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'ScentHabit Noir',
  url: SITE_URL,
  description: 'Original perfume decants in Bangladesh, Cash on Delivery nationwide.',
  telephone: '+8801610844204',
  priceRange: '৳90–৳4,200',
  currenciesAccepted: 'BDT',
  paymentAccepted: 'Cash on Delivery',
  areaServed: 'BD',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
