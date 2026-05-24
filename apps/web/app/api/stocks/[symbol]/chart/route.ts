import { NextResponse } from 'next/server';
import { getStockChart } from '../../../../../lib/stock-data';

export async function GET(request: Request, { params }: { params: { symbol: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '1mo';
    const data = await getStockChart(params.symbol, range);
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
