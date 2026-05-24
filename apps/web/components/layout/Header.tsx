'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { cleanSymbol } from '../../lib/utils';

interface SearchResult {
  symbol: string;
  shortName: string;
  exchange: string;
  exchDisp: string;
}

export default function Header() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [indices, setIndices] = useState<any[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  // Fetch indices on mount
  useEffect(() => {
    fetch('/api/market/overview')
      .then(r => r.json())
      .then(d => { if (d.data?.indices) setIndices(d.data.indices); })
      .catch(() => {});
  }, []);

  // Click-outside to close
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowResults(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Search with debounce
  useEffect(() => {
    if (query.length < 1) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/stocks/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.data || []);
        setShowResults(true);
      } catch { setResults([]); }
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  function handleSelect(symbol: string) {
    setShowResults(false);
    setQuery('');
    router.push(`/dashboard/stocks/${encodeURIComponent(symbol)}`);
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 gap-6 sticky top-0 z-40">
      {/* Search */}
      <div ref={searchRef} className="flex-1 max-w-xl relative">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setShowResults(true)}
            placeholder="Search stocks, companies, symbols..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
          {loading && <span className="absolute right-3 top-1/2 -translate-y-1/2 spinner" />}
        </div>
        {showResults && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50 max-h-80 overflow-y-auto">
            {results.map((r) => (
              <button
                key={r.symbol}
                onClick={() => handleSelect(r.symbol)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 transition-colors text-left"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900">{cleanSymbol(r.symbol)}</div>
                  <div className="text-xs text-slate-500 truncate max-w-xs">{r.shortName}</div>
                </div>
                <span className="badge-slate text-2xs">{r.exchDisp || r.exchange}</span>
              </button>
            ))}
          </div>
        )}
        {showResults && query.length > 0 && results.length === 0 && !loading && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg p-6 text-center z-50">
            <p className="text-sm text-slate-500">No stocks found for "{query}"</p>
          </div>
        )}
      </div>

      {/* Live Index Tickers */}
      <div className="hidden lg:flex items-center gap-6">
        {indices.map((idx: any) => (
          <div key={idx.symbol} className="text-right">
            <div className="text-2xs text-slate-400 font-medium">{idx.name}</div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-900">{idx.price?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
              <span className={`text-xs font-semibold ${idx.changePct >= 0 ? 'text-gain' : 'text-loss'}`}>
                {idx.changePct >= 0 ? '▲' : '▼'} {Math.abs(idx.changePct || 0).toFixed(2)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </header>
  );
}
