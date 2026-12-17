import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ARTICLES, BLOG_PRODUCTS, articleBySlug } from '../../../lib/blog';

const SITE_URL = 'https://scenthabit-noir.vercel.app';
const taka = (n) => '৳' + Number(n || 0).toLocaleString('en-IN');
const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = articleBySlug(slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: `/blog/${a.slug}` },
    openGraph: {
      type: 'article', siteName: 'ScentHabit', locale: 'en_BD',
      url: `${SITE_URL}/blog/${a.slug}`,
      title: `${a.title} | ScentHabit`,
      description: a.description,
      publishedTime: a.date,
      images: [{ url: `${SITE_URL}/og-image-v4.jpg`, width: 1200, height: 630, type: 'image/jpeg', alt: 'ScentHabit — Smell Better. Live Better.' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${a.title} | ScentHabit`,
      description: a.description,
      images: [`${SITE_URL}/og-image-v4.jpg`],
    },
  };
}

function ProductMini({ slug }) {
  const p = BLOG_PRODUCTS[slug];
  if (!p) return null;
  const from = Math.min(...p.sizes.map((s) => s.price));
  return (
    <div className="blog-product">
      <Link href={`/product/${p.slug}`} className="blog-product-img">
        <Image src={p.image} alt={p.name} width={320} height={320} sizes="(max-width:760px) 40vw, 180px" />
      </Link>
      <div className="blog-product-body">
        <div className="brand">{p.brand}</div>
        <Link href={`/product/${p.slug}`}><h3>{p.name}</h3></Link>
        <p>{p.note}</p>
        <div className="blog-product-sizes">
          {p.sizes.map((s) => <span key={s.ml}>{s.ml}ml {taka(s.price)}</span>)}
        </div>
        <div className="blog-product-foot">
          <span className="price">From {taka(from)}</span>
          <Link href={`/product/${p.slug}`} className="btn">View &amp; Order</Link>
        </div>
      </div>
    </div>
  );
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const a = articleBySlug(slug);
  if (!a) notFound();
  const related = ARTICLES.filter((x) => x.slug !== a.slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    image: [`${SITE_URL}/og-image-v4.jpg`],
    datePublished: a.date,
    dateModified: a.date,
    author: { '@type': 'Organization', name: 'ScentHabit', url: SITE_URL },
    publisher: {
      '@type': 'Organization', name: 'ScentHabit',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/blog/${a.slug}` },
  };
  return (
    <div className="wrap blog-wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="blog-article fade-in">
        <div className="blog-meta"><span className="blog-cat">{a.category}</span><span>{fmtDate(a.date)} · {a.readMins} min read · ScentHabit</span></div>
        <h1>{a.title}</h1>
        <p className="blog-tagline">SMELL BETTER. LIVE BETTER.</p>
        <div className="blog-article-img">
          <Image src={a.image} alt={a.shortTitle} width={1200} height={630} sizes="(max-width:760px) 100vw, 820px" priority />
        </div>
        {a.intro.map((p, i) => <p key={i} className="blog-p">{p}</p>)}
        {a.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {(s.p || []).map((p, i) => <p key={i} className="blog-p">{p}</p>)}
            {s.list && (
              <ul className="blog-list">
                {s.list.map((li) => <li key={li}>{li}</li>)}
              </ul>
            )}
          </section>
        ))}
        <h2>Shop the perfumes in this article</h2>
        <div className="blog-products">
          {a.products.map((slug2) => <ProductMini key={slug2} slug={slug2} />)}
        </div>
        <div className="blog-cta">
          <h2>Original decants from ৳160</h2>
          <p>Cash on Delivery nationwide · Dhaka ৳70 / Outside ৳130 · Bundle deal auto-applied in cart</p>
          <Link href="/shop" className="btn">Shop Now</Link>
        </div>
      </article>
      <section className="blog-related">
        <h2>More from the blog</h2>
        <div className="blog-grid">
          {related.map((r) => (
            <article key={r.slug} className="blog-card">
              <Link href={`/blog/${r.slug}`} className="blog-card-img">
                <Image src={r.image} alt={r.shortTitle} width={640} height={400} sizes="(max-width:760px) 100vw, 360px" />
              </Link>
              <div className="blog-card-body">
                <div className="blog-meta"><span className="blog-cat">{r.category}</span><span>{r.readMins} min read</span></div>
                <Link href={`/blog/${r.slug}`}><h3>{r.title}</h3></Link>
                <Link href={`/blog/${r.slug}`} className="blog-read">Read article →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
