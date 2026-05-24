export function formatCurrency(value: number, compact = false): string {
  if (value == null || isNaN(value)) return '₹0.00';
  if (compact) {
    if (Math.abs(value) >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (Math.abs(value) >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (Math.abs(value) >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function formatNumber(value: number, decimals = 2): string {
  if (value == null || isNaN(value)) return '0';
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}

export function formatPercent(value: number): string {
  if (value == null || isNaN(value)) return '0.00%';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatVolume(volume: number): string {
  if (!volume) return '0';
  if (volume >= 10000000) return `${(volume / 10000000).toFixed(1)}Cr`;
  if (volume >= 100000) return `${(volume / 100000).toFixed(1)}L`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(0)}K`;
  return volume.toString();
}

export function formatMarketCap(mcap: number): string {
  if (!mcap) return '—';
  if (mcap >= 10000000000000) return `₹${(mcap / 10000000000000).toFixed(1)}L Cr`;
  if (mcap >= 100000000000) return `₹${(mcap / 100000000000).toFixed(0)}K Cr`;
  if (mcap >= 10000000) return `₹${(mcap / 10000000).toFixed(0)} Cr`;
  return formatCurrency(mcap);
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getChangeColor(value: number): string {
  if (value > 0) return 'text-gain';
  if (value < 0) return 'text-loss';
  return 'text-slate-500';
}

export function getChangeBg(value: number): string {
  if (value > 0) return 'bg-green-50 text-green-700';
  if (value < 0) return 'bg-red-50 text-red-700';
  return 'bg-slate-50 text-slate-600';
}

export function cleanSymbol(symbol: string): string {
  return symbol.replace('.NS', '').replace('.BO', '');
}

export function timeAgo(date: string | Date): string {
  const now = new Date();
  const d = new Date(date);
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
