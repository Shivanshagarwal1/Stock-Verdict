import { NextResponse } from 'next/server';
import { getMarketOverview } from '../../../../lib/stock-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getMarketOverview();
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
