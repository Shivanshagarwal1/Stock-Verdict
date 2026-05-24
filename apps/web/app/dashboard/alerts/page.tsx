'use client';
import { useState } from 'react';
import { useToastStore } from '../../../stores/toast-store';

export default function AlertsPage() {
  const { addToast } = useToastStore();
  const [symbol, setSymbol] = useState('');
  const [alertType, setAlertType] = useState('price_above');
  const [value, setValue] = useState('');
  const [alerts, setAlerts] = useState([
    { id: '1', symbol: 'RELIANCE', type: 'price_above', value: 3000, active: true, triggered: false },
    { id: '2', symbol: 'TCS', type: 'price_below', value: 3600, active: true, triggered: false },
    { id: '3', symbol: 'INFY', type: 'price_above', value: 1600, active: false, triggered: true },
  ]);

  const ALERT_TYPES: Record<string, string> = { price_above: 'Price Above', price_below: 'Price Below', volume_spike: 'Volume Spike', rsi_oversold: 'RSI Oversold (<30)', rsi_overbought: 'RSI Overbought (>70)' };

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!symbol || !value) { addToast('Fill all fields', 'error'); return; }
    setAlerts([{ id: Date.now().toString(), symbol: symbol.toUpperCase(), type: alertType, value: parseFloat(value), active: true, triggered: false }, ...alerts]);
    addToast(`Alert created for ${symbol.toUpperCase()}`, 'success');
    setSymbol(''); setValue('');
  }

  function toggleAlert(id: string) {
    setAlerts(alerts.map(a => a.id === id ? { ...a, active: !a.active } : a));
  }

  function deleteAlert(id: string) {
    setAlerts(alerts.filter(a => a.id !== id));
    addToast('Alert deleted', 'info');
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-slate-900">Price Alerts</h1><p className="text-slate-500 text-sm mt-1">Get notified when stocks hit your target</p></div>

      <div className="card p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Create Alert</h2>
        <form onSubmit={handleCreate} className="flex flex-col md:flex-row gap-3">
          <input value={symbol} onChange={e => setSymbol(e.target.value)} placeholder="Symbol (e.g. RELIANCE)" className="input-field flex-1" />
          <select value={alertType} onChange={e => setAlertType(e.target.value)} className="input-field w-full md:w-48">
            {Object.entries(ALERT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input type="number" value={value} onChange={e => setValue(e.target.value)} placeholder="Value" className="input-field w-full md:w-32" step="0.01" />
          <button type="submit" className="btn-primary whitespace-nowrap">Create Alert</button>
        </form>
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100"><h2 className="text-base font-semibold text-slate-900">Active Alerts ({alerts.filter(a => a.active).length})</h2></div>
        {alerts.length === 0 ? (
          <div className="p-12 text-center"><div className="text-4xl mb-3">🔔</div><h3 className="text-lg font-semibold text-slate-900">No alerts set</h3><p className="text-sm text-slate-500 mt-1">Create your first price alert above</p></div>
        ) : (
          <div className="divide-y divide-slate-50">
            {alerts.map(a => (
              <div key={a.id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className={`text-lg ${a.triggered ? '🟢' : a.active ? '🔔' : '🔕'}`}></span>
                  <div>
                    <div className="font-semibold text-sm text-slate-900">{a.symbol}</div>
                    <div className="text-xs text-slate-500">{ALERT_TYPES[a.type]} ₹{a.value.toLocaleString('en-IN')}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {a.triggered && <span className="badge-green text-xs">Triggered</span>}
                  <button onClick={() => toggleAlert(a.id)} className={`px-3 py-1 rounded text-xs font-medium transition-colors ${a.active ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-500'}`}>
                    {a.active ? 'Active' : 'Paused'}
                  </button>
                  <button onClick={() => deleteAlert(a.id)} className="text-slate-400 hover:text-red-600 text-sm">✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
