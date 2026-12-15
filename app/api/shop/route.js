import { NextResponse } from 'next/server';
import { all, ensureSeed, getSettings } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  await ensureSeed();
  const [products, settings] = await Promise.all([all('products'), getSettings()]);
  return NextResponse.json({
    products: products.filter((p) => p.active !== false),
    settings,
  });
}
