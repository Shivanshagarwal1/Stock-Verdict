'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useWatchlistStore } from '../../../stores/watchlist-store';
import { useToastStore } from '../../../stores/toast-store';
import { formatCurrency, formatPercent, getChangeColor, cleanSymbol } from '../../../lib/utils';

export default function WatchlistsPage() {
  const { stocks, removeStock } = useWatchlistStore();
  const { addToast } = useToastStore();
  const [prices, setPrices] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  // Fetch live prices for watchlist stocks
  useEffect(() => {
    if (stocks.length === 0) return;
    setLoading(true);
    Promise.all(
      stocks.map(async (s) => {
        try {
          const res = await fetch(`/api/stocks/${encodeURIComponent(s.symbol)}`);
          const data = await res.json();
          return { symbol: s.symbol, ...(data.data || {}) };
        } catch { return { symbol: s.symbol }; }
      })
    ).then(results => {
      const map: Record<string, any> = {};
      results.forEach(r => { map[r.symbol] = r; });
      setPrices(map);
    }).finally(() => setLoading(false));
  }, [stocks]);

  function handleRemove(symbol: string) {
    removeStock(symbol);
    addToast(`${cleanSymbol(symbol)} removed from watchlist`, 'info');
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Watchlist</h1>
          <p className="text-slate-500 text-sm mt-1">{stocks.length} stock{stocks.length !== 1 ? 's' : ''} tracked · Prices auto-refresh</p>
        </div>
        <Link href="/dashboard/stocks" className="btn-primary text-sm">+ Add Stocks</Link>
      </div>

      {stocks.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">⭐</div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Your watchlist is empty</h3>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">Search for stocks and click "Add to Watchlist" to start tracking companies you're interested in.</p>
          <Link href="/dashboard/stocks" className="btn-primary">Browse Stocks →</Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr><th>Symbol</th><th>Company</th><th>Price</th><th>Change</th><th>Change %</th><th>Day High</th><th>Day Low</th><th></th></tr>
              </thead>
              <tbody>
                {stocks.map((s) => {
                  const p = prices[s.symbol];
                  return (
                    <tr key={s.symbol}>
                      <td>
                        <Link href={`/dashboard/stocks/${encodeURIComponent(s.symbol)}`} className="font-semibold text-brand-600 hover:underline">
                          {cleanSymbol(s.symbol)}
                        </Link>
                      </td>
                      <td className="text-slate-600">{s.shortName || p?.shortName || '—'}</td>
                      <td className="font-semibold text-slate-900">{p?.price ? formatCurrency(p.price) : <span className="skeleton inline-block w-16 h-4"></span>}</td>
                      <td className={p?.change ? getChangeColor(p.change) : ''}>{p?.change != null ? `${p.change >= 0 ? '+' : ''}${p.change.toFixed(2)}` : '—'}</td>
                      <td className={p?.changePct ? getChangeColor(p.changePct) : ''}>{p?.changePct != null ? formatPercent(p.changePct) : '—'}</td>
                      <td className="text-slate-600">{p?.high ? formatCurrency(p.high) : '—'}</td>
                      <td className="text-slate-600">{p?.low ? formatCurrency(p.low) : '—'}</td>
                      <td>
                        <button onClick={() => handleRemove(s.symbol)} className="text-slate-400 hover:text-red-600 text-sm font-medium transition-colors" title="Remove from watchlist">✕</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {loading && <div className="p-4 text-center text-sm text-slate-400">Refreshing prices...</div>}
        </div>
      )}
    </div>
  );
}
