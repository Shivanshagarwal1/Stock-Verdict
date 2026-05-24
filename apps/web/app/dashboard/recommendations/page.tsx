'use client';
import { useState } from 'react';
import Link from 'next/link';
import { formatCurrency, getChangeColor } from '../../../lib/utils';

const RECOMMENDATIONS = [
  { id: '1', symbol: 'TCS.NS', name: 'Tata Consultancy Services', title: 'Swing Trade: Breakout above resistance', strategy: 'swing_long', direction: 'bullish', confidence: 82, entryLow: 3780, entryHigh: 3850, target1: 4050, stopLoss: 3650, timeHorizon: 'Swing (5-15 days)', isEvent: false, isPattern: true, explanation: 'TCS is forming a bullish flag pattern on the daily chart with RSI at 58, indicating room for upside. The stock has bounced from the 50-day SMA with increasing volumes. Sector tailwinds from strong Q4 deal wins support the thesis. Risk is limited with a tight stop-loss at the flag support.', factors: { 'Technical Pattern': 35, 'Momentum': 25, 'Sector Trend': 20, 'Volume': 20 } },
  { id: '2', symbol: 'RELIANCE.NS', name: 'Reliance Industries', title: 'Positional Buy: Event-driven momentum', strategy: 'event_driven', direction: 'bullish', confidence: 78, entryLow: 2900, entryHigh: 2940, target1: 3100, stopLoss: 2780, timeHorizon: 'Positional (2-4 weeks)', isEvent: true, isPattern: true, explanation: 'Reliance is showing accumulation patterns ahead of Jio financial demerger timeline. Institutional buying visible in delivery data. The refining margin cycle is turning favorable with crude prices stabilizing.', factors: { 'Event Catalyst': 40, 'Institutional Flow': 25, 'Technical': 20, 'Fundamentals': 15 } },
  { id: '3', symbol: 'HDFCBANK.NS', name: 'HDFC Bank', title: 'Long-term Investment: Value accumulation', strategy: 'investment', direction: 'bullish', confidence: 85, entryLow: 1750, entryHigh: 1790, target1: 1950, stopLoss: 1650, timeHorizon: 'Investment (3-12 months)', isEvent: false, isPattern: false, explanation: 'HDFC Bank trades at a significant discount to its historical PE average after the merger integration period. Asset quality metrics are improving, and credit growth is re-accelerating. The bank is well-positioned for the rate cut cycle.', factors: { 'Valuation': 40, 'Fundamentals': 30, 'Sector Outlook': 20, 'Technical': 10 } },
  { id: '4', symbol: 'BEL.NS', name: 'Bharat Electronics', title: 'Breakout: Defence sector momentum', strategy: 'breakout', direction: 'bullish', confidence: 79, entryLow: 280, entryHigh: 295, target1: 330, stopLoss: 265, timeHorizon: 'Swing (5-15 days)', isEvent: false, isPattern: true, explanation: 'BEL is breaking out from a consolidation pattern with record order book. Defence capex visibility remains strong with government push for indigenous manufacturing. Volume expansion confirms breakout validity.', factors: { 'Breakout Pattern': 35, 'Order Book': 25, 'Sector Policy': 25, 'Volume': 15 } },
  { id: '5', symbol: 'SUNPHARMA.NS', name: 'Sun Pharmaceutical', title: 'Mean Reversion: Oversold bounce setup', strategy: 'mean_reversion', direction: 'bullish', confidence: 71, entryLow: 1680, entryHigh: 1720, target1: 1850, stopLoss: 1620, timeHorizon: 'Swing (5-15 days)', isEvent: false, isPattern: false, explanation: 'Sun Pharma has corrected 12% from recent highs with RSI entering oversold territory at 28. Specialty segment continues to deliver double-digit growth. The risk-reward is favorable at current levels.', factors: { 'Mean Reversion': 40, 'Fundamentals': 25, 'RSI Oversold': 20, 'Support Level': 15 } },
];

const STRATEGIES = ['all', 'swing_long', 'breakout', 'investment', 'event_driven', 'mean_reversion'];
const STRATEGY_LABELS: Record<string, string> = { all: 'All', swing_long: 'Swing Trade', breakout: 'Breakout', investment: 'Investment', event_driven: 'Event Driven', mean_reversion: 'Mean Reversion' };

export default function RecommendationsPage() {
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = filter === 'all' ? RECOMMENDATIONS : RECOMMENDATIONS.filter(r => r.strategy === filter);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Recommendations</h1>
        <p className="text-slate-500 text-sm mt-1">Explainable buy/sell signals powered by multi-factor analysis</p>
      </div>

      {/* Strategy Filter */}
      <div className="flex flex-wrap gap-2">
        {STRATEGIES.map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {STRATEGY_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {filtered.map(rec => (
          <div key={rec.id} className="card overflow-hidden">
            <div className="p-5 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-brand-700 font-bold text-sm shrink-0">
                {rec.symbol.replace('.NS', '').slice(0, 3)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-slate-900">{rec.title}</h3>
                  <span className="badge-green text-xs">↑ Bullish</span>
                  {rec.isEvent && <span className="badge-amber text-xs">Event</span>}
                  {rec.isPattern && <span className="badge-blue text-xs">Pattern</span>}
                </div>
                <p className="text-sm text-slate-500 mt-1">{rec.name} · {rec.timeHorizon}</p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                  <span className="text-slate-500">Entry: <strong className="text-slate-800">{formatCurrency(rec.entryLow)}–{formatCurrency(rec.entryHigh)}</strong></span>
                  <span className="text-slate-500">Target: <strong className="text-gain">{formatCurrency(rec.target1)}</strong></span>
                  <span className="text-slate-500">Stop Loss: <strong className="text-loss">{formatCurrency(rec.stopLoss)}</strong></span>
                </div>
              </div>
              <div className="text-center shrink-0">
                <div className="relative w-14 h-14">
                  <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
                    <circle cx="18" cy="18" r="16" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                    <circle cx="18" cy="18" r="16" fill="none" stroke={rec.confidence >= 75 ? '#16a34a' : '#2563eb'} strokeWidth="3" strokeDasharray={`${rec.confidence} ${100 - rec.confidence}`} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-900">{rec.confidence}</span>
                </div>
                <div className="text-2xs text-slate-400 mt-1">Confidence</div>
              </div>
              <button onClick={() => setExpanded(expanded === rec.id ? null : rec.id)} className="text-slate-400 hover:text-brand-600 transition-colors text-lg shrink-0">
                {expanded === rec.id ? '▲' : '▼'}
              </button>
            </div>

            {expanded === rec.id && (
              <div className="border-t border-slate-100 p-5 bg-slate-50/50 animate-fade-in">
                <h4 className="font-semibold text-slate-900 mb-3">Analysis</h4>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{rec.explanation}</p>
                <h4 className="font-semibold text-slate-900 mb-3">Factor Attribution</h4>
                <div className="space-y-2">
                  {Object.entries(rec.factors).map(([factor, pct]) => (
                    <div key={factor} className="flex items-center gap-3">
                      <span className="text-sm text-slate-600 w-40">{factor}</span>
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 w-8">{pct}%</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-3">
                  <Link href={`/dashboard/stocks/${encodeURIComponent(rec.symbol)}`} className="btn-primary text-sm">View Stock Detail →</Link>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
