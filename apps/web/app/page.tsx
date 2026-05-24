'use client';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">TQ</div>
            <span className="text-xl font-bold text-slate-900">TradeIQ<span className="text-brand-600">Pro</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-brand-600 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-brand-600 transition-colors">Pricing</a>
            <a href="#about" className="hover:text-brand-600 transition-colors">About</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost text-sm">Log in</Link>
            <Link href="/register" className="btn-primary text-sm">Start Free →</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-sm font-medium mb-8">
          🇮🇳 Built for Indian Markets · NSE & BSE
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight max-w-4xl mx-auto text-balance">
          Everything you need to<br />
          <span className="text-brand-600">trade with confidence</span>
        </h1>
        <p className="mt-6 text-lg text-slate-500 max-w-2xl mx-auto">
          Real-time stock data, smart recommendations, and a complete toolkit for
          Indian equity investing. From Nifty 50 to small-caps — all in one place.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/register" className="btn-primary text-base px-8 py-3">
            Create Free Account →
          </Link>
          <Link href="/login" className="btn-secondary text-base px-8 py-3">
            Sign In
          </Link>
        </div>
        <p className="mt-4 text-xs text-slate-400">Free forever · No credit card required</p>
      </section>

      {/* Live Stats Banner */}
      <section className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { label: 'NSE + BSE Stocks', value: '5,000+' },
            { label: 'Data Refresh', value: '15 min' },
            { label: 'Stock Metrics', value: '20+' },
            { label: 'Completely', value: 'Free' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-bold text-slate-900">{s.value}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">Powerful features for serious investors</h2>
        <p className="text-center text-slate-500 mb-12 max-w-2xl mx-auto">From quick stock lookups to advanced screeners — everything you need is built in.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: '📊', title: 'Live Market Data', desc: 'Real prices for all NSE and BSE stocks with day change, volume, and 52-week range.' },
            { icon: '🔍', title: 'Smart Search', desc: 'Search by company name, NSE symbol, BSE code, or ISIN. Get instant results.' },
            { icon: '📋', title: 'Watchlists', desc: 'Track your favorite stocks with auto-refreshing prices. Persists across sessions.' },
            { icon: '📈', title: 'Stock Details', desc: 'PE ratio, market cap, dividend yield, 52W range, sector info — all on one page.' },
            { icon: '🎯', title: 'AI Recommendations', desc: 'Explainable buy/sell signals with factor attribution and risk analysis.' },
            { icon: '🔔', title: 'Price Alerts', desc: 'Set alerts for price breakouts, RSI signals, and volume spikes.' },
          ].map((f) => (
            <div key={f.title} className="card-hover p-6">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">Simple, transparent pricing</h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { name: 'Free', price: '₹0', period: 'forever', features: ['Live stock prices', 'Search all NSE/BSE', '1 watchlist', 'Basic stock details'], cta: 'Start Free', highlight: false },
              { name: 'Pro', price: '₹499', period: '/month', features: ['Everything in Free', 'Unlimited watchlists', 'AI recommendations', 'Advanced screener', 'Price alerts'], cta: 'Start Pro Trial', highlight: true },
              { name: 'Enterprise', price: '₹1,999', period: '/month', features: ['Everything in Pro', 'API access', 'Portfolio analytics', 'Dedicated support', 'Custom screeners'], cta: 'Contact Sales', highlight: false },
            ].map((plan) => (
              <div key={plan.name} className={`card p-8 ${plan.highlight ? 'ring-2 ring-brand-600 shadow-lg relative' : ''}`}>
                {plan.highlight && <div className="absolute -top-3 left-1/2 -translate-x-1/2 badge-blue px-4">Most Popular</div>}
                <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
                <div className="mt-4 flex items-end gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
                  <span className="text-slate-500 text-sm mb-1">{plan.period}</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="text-green-500">✓</span>{f}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className={`mt-8 block text-center py-2.5 rounded-lg font-semibold text-sm ${plan.highlight ? 'btn-primary w-full' : 'btn-secondary w-full'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">TQ</div>
            <span className="font-semibold text-slate-800">TradeIQ Pro</span>
          </div>
          <p className="text-sm text-slate-400">© 2026 TradeIQ Pro. Stock data is 15 min delayed. Not investment advice.</p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-brand-600">Privacy</a>
            <a href="#" className="hover:text-brand-600">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
