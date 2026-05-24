import { NextResponse } from 'next/server';
import { searchStocks } from '../../../../lib/stock-data';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';
    if (q.length < 1) {
      return NextResponse.json({ success: true, data: [] });
    }
    const results = await searchStocks(q);
    return NextResponse.json({ success: true, data: results });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
