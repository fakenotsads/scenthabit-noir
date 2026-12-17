import Link from 'next/link';
import Image from 'next/image';
import { ARTICLES } from '../../lib/blog';

export const metadata = {
  title: 'Blog — Perfume Guides & Comparisons',
  description: 'Honest perfume guides from ScentHabit: best decants in Bangladesh, Hawas Ice vs Freeze, and how to choose 3ml, 5ml or 10ml. Smell better. Live better.',
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website', siteName: 'ScentHabit', locale: 'en_BD',
    url: 'https://scenthabit-noir.vercel.app/blog',
    title: 'ScentHabit Blog — Smell Better. Live Better.',
    description: 'Honest perfume guides and comparisons. Original decants from ৳160, Cash on Delivery in Bangladesh.',
    images: [{ url: 'https://scenthabit-noir.vercel.app/og-image-v5.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'ScentHabit — Smell Better. Live Better.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ScentHabit Blog — Smell Better. Live Better.',
    description: 'Honest perfume guides and comparisons. Original decants from ৳160, Cash on Delivery in Bangladesh.',
    images: ['https://scenthabit-noir.vercel.app/og-image-v5.jpg'],
  },
};

const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function BlogPage() {
  return (
    <div className="wrap blog-wrap">
      <div className="blog-hero fade-in">
        <div className="hero-eyebrow">SCENTHABIT BLOG</div>
        <h1>Smell Better. Live Better.</h1>
        <p>Honest perfume guides, comparisons and decant advice — written to help you choose right before you spend.</p>
      </div>
      <div className="blog-grid">
        {ARTICLES.map((a) => (
          <article key={a.slug} className="blog-card">
            <Link href={`/blog/${a.slug}`} className={`blog-card-img${a.image.includes('og-image') ? ' banner' : ''}`}>
              <Image src={a.image} alt={a.shortTitle} width={640} height={400} sizes="(max-width:760px) 100vw, 360px" />
            </Link>
            <div className="blog-card-body">
              <div className="blog-meta"><span className="blog-cat">{a.category}</span><span>{fmtDate(a.date)} · {a.readMins} min read</span></div>
              <Link href={`/blog/${a.slug}`}><h2>{a.title}</h2></Link>
              <p>{a.description}</p>
              <Link href={`/blog/${a.slug}`} className="blog-read">Read article →</Link>
            </div>
          </article>
        ))}
      </div>
      <div className="blog-cta">
        <h2>Ready to try?</h2>
        <p>Original decants from ৳160 · Cash on Delivery nationwide · Dhaka ৳70 / Outside ৳130</p>
        <Link href="/shop" className="btn">Shop Now</Link>
      </div>
    </div>
  );
}
