import './globals.css';
import { CartProvider, Header, Footer } from './components';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata = {
  title: 'ScentHabit Noir — Original Perfume Decants in Bangladesh',
  description: 'Premium original perfume decants, 3/5/10/15/30ml. Cash on Delivery nationwide.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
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
