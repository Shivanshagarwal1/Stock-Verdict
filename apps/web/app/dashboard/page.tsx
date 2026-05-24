'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatCurrency, formatPercent, getChangeColor, cleanSymbol, formatVolume, formatMarketCap } from '../../lib/utils';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch('/api/market/overview')
      .then(r => r.json())
      .then(d => { if (d.data) setData(d.data); else setError('Failed to load market data'); })
      .catch(() => setError('Network error — please try again'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Market Dashboard</h1><p className="text-slate-500 text-sm mt-1">Loading real-time market data...</p></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{[1,2,3].map(i => <div key={i} className="skeleton h-28"></div>)}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{[1,2].map(i => <div key={i} className="skeleton h-72"></div>)}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-slate-900 mb-2">Could not load market data</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-primary">Try Again</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Market Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time overview of Indian markets · <span className="text-xs text-slate-400">15 min delayed</span></p>
        </div>
        <button onClick={() => window.location.reload()} className="btn-secondary text-sm">↻ Refresh</button>
      </div>

      {/* Index Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(data?.indices || []).map((idx: any) => (
          <div key={idx.symbol} className="card p-5">
            <div className="text-sm font-medium text-slate-500 mb-1">{idx.name}</div>
            <div className="text-2xl font-bold text-slate-900">{idx.price?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
            <div className={`text-sm font-semibold mt-1 ${getChangeColor(idx.changePct)}`}>
              {idx.changePct >= 0 ? '▲' : '▼'} {Math.abs(idx.change || 0).toFixed(0)} ({formatPercent(idx.changePct)})
            </div>
          </div>
        ))}
      </div>

      {/* Gainers / Losers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">🟢 Top Gainers</h2>
            <Link href="/dashboard/stocks" className="text-xs text-brand-600 font-medium hover:underline">View All →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {(data?.gainers || []).map((s: any) => (
              <Link key={s.symbol} href={`/dashboard/stocks/${encodeURIComponent(s.symbol)}`} className="flex items-center justify-between px-5 py-3 hover:bg-green-50/50 transition-colors">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{cleanSymbol(s.symbol)}</div>
                  <div className="text-xs text-slate-400">{s.shortName}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm text-slate-900">{formatCurrency(s.price)}</div>
                  <div className="text-xs text-gain font-semibold">+{s.changePct?.toFixed(2)}%</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">🔴 Top Losers</h2>
            <Link href="/dashboard/stocks" className="text-xs text-brand-600 font-medium hover:underline">View All →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {(data?.losers || []).map((s: any) => (
              <Link key={s.symbol} href={`/dashboard/stocks/${encodeURIComponent(s.symbol)}`} className="flex items-center justify-between px-5 py-3 hover:bg-red-50/50 transition-colors">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{cleanSymbol(s.symbol)}</div>
                  <div className="text-xs text-slate-400">{s.shortName}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm text-slate-900">{formatCurrency(s.price)}</div>
                  <div className="text-xs text-loss font-semibold">{s.changePct?.toFixed(2)}%</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* All Stocks Table */}
      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Nifty 50 Stocks</h2>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Symbol</th><th>Company</th><th>Price</th><th>Change</th><th>Change %</th><th>Volume</th><th>Market Cap</th>
              </tr>
            </thead>
            <tbody>
              {(data?.allStocks || []).map((s: any) => (
                <tr key={s.symbol} onClick={() => window.location.href = `/dashboard/stocks/${encodeURIComponent(s.symbol)}`}>
                  <td className="font-semibold text-slate-900">{cleanSymbol(s.symbol)}</td>
                  <td className="text-slate-600 max-w-[200px] truncate">{s.shortName}</td>
                  <td className="font-semibold text-slate-900">{formatCurrency(s.price)}</td>
                  <td className={getChangeColor(s.change)}>{s.change >= 0 ? '+' : ''}{s.change?.toFixed(2)}</td>
                  <td className={getChangeColor(s.changePct)}>{formatPercent(s.changePct)}</td>
                  <td className="text-slate-500">{formatVolume(s.volume)}</td>
                  <td className="text-slate-500">{formatMarketCap(s.marketCap)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
