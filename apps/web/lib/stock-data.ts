// Yahoo Finance data layer — direct HTTP to public Yahoo Finance endpoints
// Uses crumb-based auth for quote endpoints

const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 60_000;

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) return entry.data;
  return null;
}
function setCache(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

// Crumb/cookie management for Yahoo Finance API
let crumbData: { crumb: string; cookie: string; ts: number } | null = null;

async function getCrumb(): Promise<{ crumb: string; cookie: string }> {
  if (crumbData && Date.now() - crumbData.ts < 300_000) {
    return crumbData;
  }
  try {
    // Step 1: Get cookie from consent page
    const consentRes = await fetch('https://fc.yahoo.com', { redirect: 'manual' });
    const setCookie = consentRes.headers.get('set-cookie') || '';
    const cookie = setCookie.split(';')[0] || '';

    // Step 2: Get crumb
    const crumbRes = await fetch('https://query2.finance.yahoo.com/v1/test/getcrumb', {
      headers: { 'User-Agent': 'Mozilla/5.0', Cookie: cookie },
    });
    const crumb = await crumbRes.text();

    crumbData = { crumb, cookie, ts: Date.now() };
    return crumbData;
  } catch (err: any) {
    console.error('Crumb fetch failed:', err.message);
    return { crumb: '', cookie: '' };
  }
}

async function yahooFetch(url: string): Promise<any> {
  const { crumb, cookie } = await getCrumb();
  const separator = url.includes('?') ? '&' : '?';
  const fullUrl = crumb ? `${url}${separator}crumb=${encodeURIComponent(crumb)}` : url;

  const res = await fetch(fullUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      Cookie: cookie,
    },
  });

  if (!res.ok) {
    // Retry once with fresh crumb
    crumbData = null;
    const { crumb: c2, cookie: ck2 } = await getCrumb();
    const retryUrl = c2 ? `${url}${separator}crumb=${encodeURIComponent(c2)}` : url;
    const res2 = await fetch(retryUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Cookie: ck2 },
    });
    if (!res2.ok) throw new Error(`Yahoo ${res2.status}: ${res2.statusText}`);
    return res2.json();
  }
  return res.json();
}

/** Search for stocks using Yahoo Finance */
export async function searchStocks(query: string) {
  if (!query || query.length < 1) return [];
  const cacheKey = `search:${query.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const data = await yahooFetch(
      `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=15&newsCount=0`
    );
    const stocks = (data.quotes || [])
      .filter((q: any) => q.quoteType === 'EQUITY')
      .map((q: any) => ({
        symbol: q.symbol,
        shortName: q.shortname || q.longname || q.symbol,
        longName: q.longname || q.shortname || '',
        exchange: q.exchange || '',
        exchDisp: q.exchDisp || '',
        isNSE: q.symbol?.endsWith('.NS'),
        isBSE: q.symbol?.endsWith('.BO'),
      }))
      .slice(0, 15);

    setCache(cacheKey, stocks);
    return stocks;
  } catch (err: any) {
    console.error('Search failed:', err.message);
    return [];
  }
}

/** Get full stock quote with fundamentals */
export async function getStockQuote(symbol: string) {
  const cacheKey = `quote:${symbol}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const raw = await yahooFetch(
      `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=price,summaryDetail,defaultKeyStatistics,summaryProfile`
    );
    const r = raw?.quoteSummary?.result?.[0];
    if (!r) return null;

    const p = r.price || {};
    const sd = r.summaryDetail || {};
    const ks = r.defaultKeyStatistics || {};
    const sp = r.summaryProfile || {};
    const v = (o: any) => o?.raw ?? o ?? null;

    const data = {
      symbol: p.symbol || symbol,
      shortName: p.shortName || p.longName || symbol,
      longName: p.longName || p.shortName || symbol,
      exchange: p.exchangeName || '',
      currency: p.currency || 'INR',
      price: v(p.regularMarketPrice) ?? 0,
      change: v(p.regularMarketChange) ?? 0,
      changePct: v(p.regularMarketChangePercent) ? v(p.regularMarketChangePercent) * 100 : 0,
      open: v(p.regularMarketOpen) ?? 0,
      high: v(p.regularMarketDayHigh) ?? 0,
      low: v(p.regularMarketDayLow) ?? 0,
      prevClose: v(p.regularMarketPreviousClose) ?? 0,
      volume: v(p.regularMarketVolume) ?? 0,
      marketCap: v(p.marketCap) ?? 0,
      fiftyTwoWeekHigh: v(sd.fiftyTwoWeekHigh) ?? 0,
      fiftyTwoWeekLow: v(sd.fiftyTwoWeekLow) ?? 0,
      pe: v(sd.trailingPE) ?? v(ks.trailingPE) ?? null,
      forwardPE: v(sd.forwardPE) ?? null,
      pb: v(ks.priceToBook) ?? null,
      dividendYield: v(sd.dividendYield) != null ? v(sd.dividendYield) * 100 : null,
      eps: v(ks.trailingEps) ?? null,
      beta: v(sd.beta) ?? null,
      sector: sp.sector || '',
      industry: sp.industry || '',
      website: sp.website || '',
      employees: sp.fullTimeEmployees ?? null,
      lastUpdated: new Date().toISOString(),
      dataDelay: '15 min delayed',
    };

    setCache(cacheKey, data);
    return data;
  } catch (err: any) {
    console.error(`Quote failed for ${symbol}:`, err.message);
    return null;
  }
}

/** Get historical chart data */
export async function getStockChart(symbol: string, range = '1mo') {
  const cacheKey = `chart:${symbol}:${range}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const intervalMap: Record<string, string> = {
    '1d': '5m', '5d': '15m', '1mo': '1d', '3mo': '1d',
    '6mo': '1wk', '1y': '1wk', '2y': '1mo', '5y': '1mo',
  };

  try {
    const raw = await yahooFetch(
      `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${intervalMap[range] || '1d'}`
    );
    const result = raw?.chart?.result?.[0];
    if (!result) return [];

    const ts = result.timestamp || [];
    const q = result.indicators?.quote?.[0] || {};
    const data = ts.map((t: number, i: number) => ({
      date: new Date(t * 1000).toISOString(),
      open: q.open?.[i] ?? 0, high: q.high?.[i] ?? 0,
      low: q.low?.[i] ?? 0, close: q.close?.[i] ?? 0,
      volume: q.volume?.[i] ?? 0,
    })).filter((c: any) => c.close > 0);

    setCache(cacheKey, data);
    return data;
  } catch (err: any) {
    console.error(`Chart failed for ${symbol}:`, err.message);
    return [];
  }
}

const NIFTY50 = [
  'RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'ICICIBANK.NS',
  'HINDUNILVR.NS', 'ITC.NS', 'BHARTIARTL.NS', 'SBIN.NS', 'BAJFINANCE.NS',
  'LT.NS', 'HCLTECH.NS', 'KOTAKBANK.NS', 'AXISBANK.NS', 'MARUTI.NS',
  'TITAN.NS', 'SUNPHARMA.NS', 'TATAMOTORS.NS', 'NTPC.NS', 'WIPRO.NS',
];

async function batchQuote(symbols: string[]) {
  try {
    const raw = await yahooFetch(
      `https://query2.finance.yahoo.com/v7/finance/quote?symbols=${symbols.join(',')}`
    );
    return (raw?.quoteResponse?.result || []).map((q: any) => ({
      symbol: q.symbol,
      shortName: q.shortName || q.longName || q.symbol?.replace('.NS', ''),
      price: q.regularMarketPrice ?? 0,
      change: q.regularMarketChange ?? 0,
      changePct: q.regularMarketChangePercent ?? 0,
      volume: q.regularMarketVolume ?? 0,
      marketCap: q.marketCap ?? 0,
    }));
  } catch (err: any) {
    console.error('Batch quote failed:', err.message);
    return [];
  }
}

/** Get market overview — indices + top gainers/losers */
export async function getMarketOverview() {
  const cacheKey = 'market:overview';
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const [indexResults, stockResults] = await Promise.all([
      batchQuote(['^NSEI', '^BSESN', '^NSEBANK']),
      batchQuote(NIFTY50),
    ]);

    const indices = indexResults.map((q: any) => ({
      symbol: q.symbol,
      name: q.symbol === '^NSEI' ? 'NIFTY 50' : q.symbol === '^BSESN' ? 'SENSEX' : 'BANK NIFTY',
      price: q.price, change: q.change, changePct: q.changePct,
    }));

    const gainers = [...stockResults].sort((a: any, b: any) => b.changePct - a.changePct).slice(0, 5);
    const losers = [...stockResults].sort((a: any, b: any) => a.changePct - b.changePct).slice(0, 5);

    const data = { indices, gainers, losers, allStocks: stockResults, lastUpdated: new Date().toISOString() };
    setCache(cacheKey, data);
    return data;
  } catch (err: any) {
    console.error('Market overview failed:', err.message);
    return { indices: [], gainers: [], losers: [], allStocks: [], lastUpdated: new Date().toISOString() };
  }
}
