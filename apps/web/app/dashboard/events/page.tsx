'use client';

const EVENTS = [
  { id: '1', type: 'earnings', title: 'TCS Q4 Results', date: '2026-04-15', severity: 'high', sector: 'IT', status: 'upcoming', icon: '📊' },
  { id: '2', type: 'rbi_policy', title: 'RBI Monetary Policy Review', date: '2026-04-10', severity: 'critical', sector: 'Banking', status: 'completed', icon: '🏦' },
  { id: '3', type: 'earnings', title: 'Infosys Q4 Results', date: '2026-04-17', severity: 'high', sector: 'IT', status: 'upcoming', icon: '📊' },
  { id: '4', type: 'corporate_action', title: 'Reliance Industries AGM', date: '2026-04-25', severity: 'medium', sector: 'Energy', status: 'upcoming', icon: '🏢' },
  { id: '5', type: 'budget', title: 'GST Council Meeting', date: '2026-04-20', severity: 'high', sector: 'Broad Market', status: 'upcoming', icon: '📋' },
  { id: '6', type: 'earnings', title: 'HDFC Bank Q4 Results', date: '2026-04-20', severity: 'high', sector: 'Banking', status: 'upcoming', icon: '📊' },
];

const SEVERITY_BADGE: Record<string, string> = { critical: 'badge-red', high: 'badge-amber', medium: 'badge-blue', low: 'badge-slate' };

export default function EventsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Market Events</h1>
        <p className="text-slate-500 text-sm mt-1">Earnings, policy decisions, and corporate events</p>
      </div>

      <div className="space-y-3">
        {EVENTS.map(ev => (
          <div key={ev.id} className="card-hover p-5 flex items-center gap-4">
            <div className="text-2xl">{ev.icon}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-900">{ev.title}</h3>
                <span className={SEVERITY_BADGE[ev.severity] || 'badge-slate'}>{ev.severity}</span>
                {ev.status === 'completed' && <span className="badge-green text-xs">Completed</span>}
              </div>
              <p className="text-sm text-slate-500 mt-1">{ev.sector} · {new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className="text-sm font-medium text-slate-400">{ev.status === 'upcoming' ? '🕐 Upcoming' : '✓'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
