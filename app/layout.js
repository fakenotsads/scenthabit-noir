import './globals.css';
import { Archivo, Oswald, Hind_Siliguri } from 'next/font/google';
import { CartProvider, Header, Footer } from './components';

// Same type system as the owner's reference design: Archivo body/UI +
// Oswald uppercase display for headings/logo, self-hosted by next/font.
const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});
const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});
// Archivo/Oswald have no Bengali glyphs, so the taka sign ৳ (U+09F3) falls
// back to Hind Siliguri (Bengali subset) instead of an unmatched system font.
const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali'],
  weight: ['400', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});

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
    <html lang="en" className={`${archivo.variable} ${oswald.variable} ${hindSiliguri.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
