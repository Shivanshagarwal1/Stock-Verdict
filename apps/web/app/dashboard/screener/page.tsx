'use client';
import { useState } from 'react';
import Link from 'next/link';

const PRESETS = [
  { id: 'value', name: 'Value Picks', desc: 'Low PE, high ROE stocks trading below intrinsic value', icon: '💎', count: 24 },
  { id: 'growth', name: 'Growth Champions', desc: 'Companies with 20%+ revenue and profit growth YoY', icon: '🚀', count: 18 },
  { id: 'momentum', name: 'Momentum Leaders', desc: 'Stocks with strong RSI and trend scores', icon: '⚡', count: 31 },
  { id: 'dividend', name: 'Dividend Stars', desc: 'High dividend yield with consistent payout track record', icon: '💰', count: 15 },
  { id: 'quality', name: 'Quality Compounders', desc: 'High ROE, low debt, consistent earnings growth', icon: '🏆', count: 22 },
  { id: 'breakout', name: 'Breakout Candidates', desc: 'Stocks near resistance with volume buildup', icon: '📈', count: 12 },
  { id: 'fno', name: 'F&O Opportunities', desc: 'F&O stocks with favorable technical setups', icon: '🎲', count: 28 },
];

export default function ScreenerPage() {
  const [activePreset, setActivePreset] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Stock Screener</h1>
        <p className="text-slate-500 text-sm mt-1">Filter stocks using 50+ parameters with preset and custom screeners</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PRESETS.map(p => (
          <button key={p.id} onClick={() => setActivePreset(activePreset === p.id ? null : p.id)}
            className={`card-hover p-5 text-left transition-all ${activePreset === p.id ? 'ring-2 ring-brand-600 border-brand-300' : ''}`}>
            <div className="flex items-start justify-between">
              <span className="text-2xl">{p.icon}</span>
              <span className="badge-slate text-xs">{p.count} stocks</span>
            </div>
            <h3 className="font-semibold text-slate-900 mt-3">{p.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{p.desc}</p>
          </button>
        ))}
      </div>

      {activePreset && (
        <div className="card p-6 animate-fade-in">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            {PRESETS.find(p => p.id === activePreset)?.name} — Results
          </h3>
          <p className="text-sm text-slate-500 mb-4">Showing top matching stocks based on latest data</p>
          <div className="text-center py-8">
            <div className="spinner w-8 h-8 mb-4 mx-auto"></div>
            <p className="text-sm text-slate-400">Connect to backend to run screener queries...</p>
            <Link href="/dashboard/stocks" className="btn-primary text-sm mt-4 inline-block">Browse All Stocks →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
