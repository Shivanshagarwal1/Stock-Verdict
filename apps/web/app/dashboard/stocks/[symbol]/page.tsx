'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatCurrency, formatPercent, formatVolume, formatMarketCap, getChangeColor, cleanSymbol, formatNumber } from '../../../../lib/utils';
import { useWatchlistStore } from '../../../../stores/watchlist-store';
import { useToastStore } from '../../../../stores/toast-store';

export default function StockDetailPage() {
  const params = useParams();
  const router = useRouter();
  const symbol = decodeURIComponent(params.symbol as string);
  const [stock, setStock] = useState<any>(null);
  const [chart, setChart] = useState<any[]>([]);
  const [chartRange, setChartRange] = useState('1mo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isInWatchlist, addStock, removeStock } = useWatchlistStore();
  const { addToast } = useToastStore();
  const inWatchlist = isInWatchlist(symbol);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`/api/stocks/${encodeURIComponent(symbol)}`)
      .then(r => r.json())
      .then(d => { if (d.data) setStock(d.data); else setError(d.error || 'Stock not found'); })
      .catch(() => setError('Failed to fetch stock data'))
      .finally(() => setLoading(false));
  }, [symbol]);

  useEffect(() => {
    fetch(`/api/stocks/${encodeURIComponent(symbol)}/chart?range=${chartRange}`)
      .then(r => r.json())
      .then(d => setChart(d.data || []))
      .catch(() => setChart([]));
  }, [symbol, chartRange]);

  function toggleWatchlist() {
    if (inWatchlist) {
      removeStock(symbol);
      addToast(`${cleanSymbol(symbol)} removed from watchlist`, 'info');
    } else {
      addStock(symbol, stock?.shortName || cleanSymbol(symbol));
      addToast(`${cleanSymbol(symbol)} added to watchlist`, 'success');
    }
  }

  // Switch exchange
  function switchExchange() {
    const newSym = symbol.endsWith('.NS') ? symbol.replace('.NS', '.BO') : symbol.replace('.BO', '.NS');
    router.push(`/dashboard/stocks/${encodeURIComponent(newSym)}`);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 skeleton h-96"></div>
          <div className="skeleton h-96"></div>
        </div>
      </div>
    );
  }

  if (error || !stock) {
    return (
      <div className="text-center py-20">
        <div className="text-4xl mb-4">❌</div>
        <h2 className="text-xl font-semibold text-slate-900 mb-2">{error || 'Stock not found'}</h2>
        <p className="text-slate-500 mb-6">Could not load data for {symbol}</p>
        <button onClick={() => router.back()} className="btn-secondary">← Go Back</button>
      </div>
    );
  }

  const pctFromHigh = stock.fiftyTwoWeekHigh ? ((stock.price - stock.fiftyTwoWeekHigh) / stock.fiftyTwoWeekHigh * 100) : 0;
  const rangePosition = stock.fiftyTwoWeekHigh && stock.fiftyTwoWeekLow
    ? ((stock.price - stock.fiftyTwoWeekLow) / (stock.fiftyTwoWeekHigh - stock.fiftyTwoWeekLow) * 100)
    : 50;

  // Simple sparkline from chart data
  const sparkPoints = chart.length > 0 ? (() => {
    const prices = chart.map(c => c.close);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    const w = 600, h = 120;
    return prices.map((p, i) => `${(i / (prices.length - 1)) * w},${h - ((p - min) / range) * h}`).join(' ');
  })() : '';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600 text-xl">←</button>
            <h1 className="text-2xl font-bold text-slate-900">{cleanSymbol(symbol)}</h1>
            <span className="badge-blue text-xs">{symbol.endsWith('.NS') ? 'NSE' : 'BSE'}</span>
            {stock.sector && <span className="badge-slate text-xs">{stock.sector}</span>}
          </div>
          <p className="text-slate-500 text-sm mt-1 ml-9">{stock.longName}</p>
        </div>
        <div className="flex items-center gap-3 ml-9 md:ml-0">
          <button onClick={switchExchange} className="btn-secondary text-sm">
            Switch to {symbol.endsWith('.NS') ? 'BSE' : 'NSE'}
          </button>
          <button onClick={toggleWatchlist} className={`text-sm px-4 py-2.5 rounded-lg font-semibold transition-all ${inWatchlist ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100' : 'btn-primary'}`}>
            {inWatchlist ? '⭐ In Watchlist' : '☆ Add to Watchlist'}
          </button>
        </div>
      </div>

      {/* Price Banner */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div>
            <div className="text-4xl font-bold text-slate-900">{formatCurrency(stock.price)}</div>
            <div className={`text-lg font-semibold mt-1 ${getChangeColor(stock.change)}`}>
              {stock.change >= 0 ? '▲' : '▼'} {formatCurrency(Math.abs(stock.change))} ({formatPercent(stock.changePct)})
            </div>
          </div>
          <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-4 md:ml-8">
            {[{ l: 'Open', v: formatCurrency(stock.open) }, { l: 'High', v: formatCurrency(stock.high) }, { l: 'Low', v: formatCurrency(stock.low) }, { l: 'Prev Close', v: formatCurrency(stock.prevClose) }, { l: 'Volume', v: formatVolume(stock.volume) }].map(i => (
              <div key={i.l}>
                <div className="text-xs text-slate-400 font-medium">{i.l}</div>
                <div className="text-sm font-semibold text-slate-800">{i.v}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 text-xs text-slate-400">{stock.dataDelay} · Last updated: {new Date(stock.lastUpdated).toLocaleTimeString('en-IN')}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Price Chart</h2>
            <div className="flex gap-1">
              {['1d', '5d', '1mo', '3mo', '6mo', '1y', '5y'].map(r => (
                <button key={r} onClick={() => setChartRange(r)} className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${chartRange === r ? 'bg-brand-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          {chart.length > 0 ? (
            <svg viewBox="0 0 600 120" className="w-full h-40">
              <polyline fill="none" stroke={stock.change >= 0 ? '#16a34a' : '#dc2626'} strokeWidth="2" points={sparkPoints} />
            </svg>
          ) : (
            <div className="h-40 flex items-center justify-center text-sm text-slate-400">Loading chart...</div>
          )}
        </div>

        {/* Key Stats */}
        <div className="card p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Key Statistics</h2>
          <div className="space-y-3">
            {[
              { l: 'Market Cap', v: formatMarketCap(stock.marketCap) },
              { l: 'P/E Ratio', v: stock.pe ? formatNumber(stock.pe) : '—' },
              { l: 'Forward P/E', v: stock.forwardPE ? formatNumber(stock.forwardPE) : '—' },
              { l: 'P/B Ratio', v: stock.pb ? formatNumber(stock.pb) : '—' },
              { l: 'Dividend Yield', v: stock.dividendYield ? `${formatNumber(stock.dividendYield)}%` : '—' },
              { l: 'EPS', v: stock.eps ? formatCurrency(stock.eps) : '—' },
              { l: 'ROE', v: stock.roe ? `${formatNumber(stock.roe)}%` : '—' },
              { l: 'Debt/Equity', v: stock.debtToEquity ? formatNumber(stock.debtToEquity) : '—' },
              { l: 'Beta', v: stock.beta ? formatNumber(stock.beta) : '—' },
            ].map(stat => (
              <div key={stat.l} className="flex justify-between items-center py-1.5 border-b border-slate-50 last:border-0">
                <span className="text-sm text-slate-500">{stat.l}</span>
                <span className="text-sm font-semibold text-slate-800">{stat.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 52 Week Range */}
      <div className="card p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">52 Week Range</h2>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-600">{formatCurrency(stock.fiftyTwoWeekLow)}</span>
          <div className="flex-1 relative h-2 bg-slate-200 rounded-full">
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-brand-600 rounded-full border-2 border-white shadow-sm" style={{ left: `${Math.min(Math.max(rangePosition, 0), 100)}%` }}></div>
          </div>
          <span className="text-sm font-medium text-slate-600">{formatCurrency(stock.fiftyTwoWeekHigh)}</span>
        </div>
        <div className="text-xs text-slate-400 mt-2 text-center">{pctFromHigh.toFixed(1)}% from 52W High</div>
      </div>

      {/* Company Info */}
      {(stock.sector || stock.industry) && (
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Company Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stock.sector && <div><span className="text-xs text-slate-400 font-medium block">Sector</span><span className="text-sm font-semibold text-slate-800">{stock.sector}</span></div>}
            {stock.industry && <div><span className="text-xs text-slate-400 font-medium block">Industry</span><span className="text-sm font-semibold text-slate-800">{stock.industry}</span></div>}
            {stock.employees && <div><span className="text-xs text-slate-400 font-medium block">Employees</span><span className="text-sm font-semibold text-slate-800">{stock.employees.toLocaleString('en-IN')}</span></div>}
            {stock.website && <div><span className="text-xs text-slate-400 font-medium block">Website</span><a href={stock.website} target="_blank" rel="noopener" className="text-sm text-brand-600 hover:underline">{stock.website}</a></div>}
          </div>
        </div>
      )}
    </div>
  );
}
