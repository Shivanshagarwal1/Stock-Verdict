'use client';
import { formatCurrency, formatPercent, getChangeColor } from '../../../lib/utils';

const HOLDINGS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', qty: 10, avgPrice: 2850, currentPrice: 2920, sector: 'Energy' },
  { symbol: 'TCS', name: 'Tata Consultancy', qty: 5, avgPrice: 3700, currentPrice: 3810, sector: 'IT' },
  { symbol: 'HDFC BANK', name: 'HDFC Bank', qty: 15, avgPrice: 1720, currentPrice: 1780, sector: 'Banking' },
  { symbol: 'INFY', name: 'Infosys', qty: 20, avgPrice: 1450, currentPrice: 1520, sector: 'IT' },
  { symbol: 'ITC', name: 'ITC Ltd', qty: 50, avgPrice: 420, currentPrice: 445, sector: 'FMCG' },
];

export default function PortfolioPage() {
  const totalInvested = HOLDINGS.reduce((sum, h) => sum + h.qty * h.avgPrice, 0);
  const totalCurrent = HOLDINGS.reduce((sum, h) => sum + h.qty * h.currentPrice, 0);
  const totalPnl = totalCurrent - totalInvested;
  const totalPnlPct = (totalPnl / totalInvested) * 100;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Portfolio</h1>
        <p className="text-slate-500 text-sm mt-1">Paper trading portfolio · ₹10L virtual capital</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat-card"><div className="stat-label">Portfolio Value</div><div className="stat-value">{formatCurrency(totalCurrent)}</div></div>
        <div className="stat-card"><div className="stat-label">Invested</div><div className="stat-value">{formatCurrency(totalInvested)}</div></div>
        <div className="stat-card"><div className="stat-label">Total P&L</div><div className={`stat-value ${getChangeColor(totalPnl)}`}>{totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}</div></div>
        <div className="stat-card"><div className="stat-label">Returns</div><div className={`stat-value ${getChangeColor(totalPnlPct)}`}>{formatPercent(totalPnlPct)}</div></div>
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100"><h2 className="text-base font-semibold text-slate-900">Holdings ({HOLDINGS.length})</h2></div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Symbol</th><th>Company</th><th>Qty</th><th>Avg Price</th><th>Current</th><th>P&L</th><th>P&L %</th><th>Sector</th></tr></thead>
            <tbody>
              {HOLDINGS.map(h => {
                const pnl = (h.currentPrice - h.avgPrice) * h.qty;
                const pnlPct = ((h.currentPrice - h.avgPrice) / h.avgPrice) * 100;
                return (
                  <tr key={h.symbol}>
                    <td className="font-semibold text-slate-900">{h.symbol}</td>
                    <td className="text-slate-600">{h.name}</td>
                    <td>{h.qty}</td>
                    <td>{formatCurrency(h.avgPrice)}</td>
                    <td className="font-semibold">{formatCurrency(h.currentPrice)}</td>
                    <td className={getChangeColor(pnl)}>{pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}</td>
                    <td className={getChangeColor(pnlPct)}>{formatPercent(pnlPct)}</td>
                    <td><span className="badge-slate text-xs">{h.sector}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
