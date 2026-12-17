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

// Look A2 emerald + white: browser chrome matches the emerald background.
export const viewport = { themeColor: '#06110d' };

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ScentHabit — Smell Better. Live Better.',
    template: '%s | ScentHabit',
  },
  description:
    'Premium 100% original perfume decants in Bangladesh — Rasasi, Armaf, Khadlaj, Lattafa, French Avenue & Nautica in 3/5/10/15/30ml, from ৳160. Cash on Delivery nationwide. Smell better. Live better.',
  keywords: [
    'perfume decant Bangladesh', 'original perfume decant', 'Lattafa decant', 'Armaf decant',
    'Rasasi Hawas decant', 'Khadlaj decant', 'Armaf decant', 'perfume Dhaka', 'ScentHabit',
  ],
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'ScentHabit',
    locale: 'en_BD',
    url: SITE_URL,
    title: 'ScentHabit — Smell Better. Live Better.',
    description:
      'Premium original perfume decants from ৳160 — 3/5/10/15/30ml, Cash on Delivery anywhere in Bangladesh. Smell better. Live better.',
    images: [{ url: 'https://scenthabit-noir.vercel.app/og-image-v5.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'ScentHabit — Smell Better. Live Better.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ScentHabit — Smell Better. Live Better.',
    description: 'Premium original perfume decants from ৳160. Cash on Delivery nationwide.',
    images: ['https://scenthabit-noir.vercel.app/og-image-v5.jpg'],
  },
  robots: { index: true, follow: true },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'ScentHabit',
  url: SITE_URL,
  description: 'Original perfume decants in Bangladesh, Cash on Delivery nationwide.',
  telephone: '+8801610844204',
  priceRange: '৳160–৳1,819',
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
