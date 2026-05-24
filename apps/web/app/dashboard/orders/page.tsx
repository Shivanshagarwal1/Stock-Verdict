'use client';
import { useState } from 'react';
import { useToastStore } from '../../../stores/toast-store';
import { formatCurrency } from '../../../lib/utils';

export default function OrdersPage() {
  const { addToast } = useToastStore();
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [symbol, setSymbol] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [orderType, setOrderType] = useState('market');
  const [orders, setOrders] = useState([
    { id: '1', symbol: 'RELIANCE', side: 'buy', qty: 10, price: 2920, status: 'executed', time: '2026-04-12 10:30 AM' },
    { id: '2', symbol: 'TCS', side: 'buy', qty: 5, price: 3810, status: 'executed', time: '2026-04-12 11:15 AM' },
    { id: '3', symbol: 'INFY', side: 'buy', qty: 20, price: 1520, status: 'pending', time: '2026-04-13 09:20 AM' },
  ]);

  function handlePlace(e: React.FormEvent) {
    e.preventDefault();
    if (!symbol || !qty) { addToast('Symbol and quantity are required', 'error'); return; }
    const newOrder = {
      id: Date.now().toString(),
      symbol: symbol.toUpperCase(),
      side,
      qty: parseInt(qty),
      price: price ? parseFloat(price) : 0,
      status: orderType === 'market' ? 'executed' : 'pending',
      time: new Date().toLocaleString('en-IN'),
    };
    setOrders([newOrder, ...orders]);
    addToast(`${side.toUpperCase()} order placed for ${symbol.toUpperCase()}`, 'success');
    setSymbol(''); setQty(''); setPrice('');
  }

  function handleCancel(id: string) {
    setOrders(orders.map(o => o.id === id ? { ...o, status: 'cancelled' } : o));
    addToast('Order cancelled', 'info');
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paper Trading</h1>
        <p className="text-slate-500 text-sm mt-1">Practice trading with virtual capital</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Place Order</h2>
          <div className="flex gap-2 mb-4">
            <button onClick={() => setSide('buy')} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${side === 'buy' ? 'bg-green-600 text-white' : 'bg-slate-50 text-slate-600 border border-slate-200'}`}>BUY</button>
            <button onClick={() => setSide('sell')} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${side === 'sell' ? 'bg-red-600 text-white' : 'bg-slate-50 text-slate-600 border border-slate-200'}`}>SELL</button>
          </div>
          <form onSubmit={handlePlace} className="space-y-3">
            <div><label className="label">Symbol</label><input value={symbol} onChange={e => setSymbol(e.target.value)} placeholder="e.g. RELIANCE" className="input-field" /></div>
            <div><label className="label">Quantity</label><input type="number" value={qty} onChange={e => setQty(e.target.value)} placeholder="10" className="input-field" min="1" /></div>
            <div>
              <label className="label">Order Type</label>
              <select value={orderType} onChange={e => setOrderType(e.target.value)} className="input-field">
                <option value="market">Market</option><option value="limit">Limit</option>
              </select>
            </div>
            {orderType === 'limit' && <div><label className="label">Price</label><input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" className="input-field" step="0.05" /></div>}
            <button type="submit" className={`w-full py-3 rounded-lg font-semibold text-white ${side === 'buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} transition-colors`}>
              Place {side.toUpperCase()} Order
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 card">
          <div className="px-5 py-4 border-b border-slate-100"><h2 className="text-base font-semibold text-slate-900">Order Book</h2></div>
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Time</th><th>Symbol</th><th>Side</th><th>Qty</th><th>Price</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td className="text-xs text-slate-400">{o.time}</td>
                    <td className="font-semibold text-slate-900">{o.symbol}</td>
                    <td><span className={o.side === 'buy' ? 'text-gain font-semibold' : 'text-loss font-semibold'}>{o.side.toUpperCase()}</span></td>
                    <td>{o.qty}</td>
                    <td>{o.price ? formatCurrency(o.price) : 'Market'}</td>
                    <td><span className={`badge text-xs ${o.status === 'executed' ? 'badge-green' : o.status === 'pending' ? 'badge-amber' : 'badge-red'}`}>{o.status}</span></td>
                    <td>{o.status === 'pending' && <button onClick={() => handleCancel(o.id)} className="text-xs text-red-500 hover:underline">Cancel</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
