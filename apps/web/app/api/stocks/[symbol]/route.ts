import { NextResponse } from 'next/server';
import { getStockQuote } from '../../../../lib/stock-data';

export async function GET(request: Request, { params }: { params: { symbol: string } }) {
  try {
    const symbol = params.symbol;
    if (!symbol) {
      return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
    }
    const data = await getStockQuote(symbol);
    if (!data) {
      return NextResponse.json({ error: `Stock ${symbol} not found` }, { status: 404 });
    }
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
