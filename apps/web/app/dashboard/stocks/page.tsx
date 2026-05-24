'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatCurrency, formatPercent, getChangeColor, cleanSymbol } from '../../../lib/utils';

export default function StocksPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (query.length < 2) { setResults([]); setSearched(false); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      setSearched(true);
      try {
        const res = await fetch(`/api/stocks/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.data || []);
      } catch { setResults([]); }
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Stock Universe</h1>
        <p className="text-slate-500 text-sm mt-1">Search any NSE or BSE listed stock by name, symbol, or ISIN</p>
      </div>

      {/* Search */}
      <div className="card p-5">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">🔍</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type company name or symbol... (e.g. Reliance, TCS, INFY)"
            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
          {loading && <span className="absolute right-4 top-1/2 -translate-y-1/2 spinner" />}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {['Reliance', 'TCS', 'HDFC Bank', 'Infosys', 'ITC'].map(s => (
            <button key={s} onClick={() => setQuery(s)} className="badge-slate hover:bg-brand-50 hover:text-brand-700 hover:border-brand-200 transition-colors cursor-pointer">{s}</button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-24"></div>)}
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((r: any) => (
            <Link key={r.symbol} href={`/dashboard/stocks/${encodeURIComponent(r.symbol)}`} className="card-hover p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold text-slate-900">{cleanSymbol(r.symbol)}</div>
                  <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{r.shortName || r.longName}</div>
                </div>
                <span className={`badge text-2xs ${r.isNSE ? 'badge-blue' : r.isBSE ? 'badge-purple' : 'badge-slate'}`}>
                  {r.isNSE ? 'NSE' : r.isBSE ? 'BSE' : r.exchDisp || r.exchange}
                </span>
              </div>
              <div className="mt-3 text-xs text-brand-600 font-medium">View Details →</div>
            </Link>
          ))}
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-lg font-semibold text-slate-900">No stocks found</h3>
          <p className="text-sm text-slate-500 mt-1">Try searching with a different name or symbol</p>
        </div>
      )}

      {!searched && (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">📈</div>
          <h3 className="text-lg font-semibold text-slate-900">Search for any stock</h3>
          <p className="text-sm text-slate-500 mt-1">Type at least 2 characters to find NSE and BSE listed companies</p>
        </div>
      )}
    </div>
  );
}
