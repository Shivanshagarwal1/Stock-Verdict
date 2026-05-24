# TradeIQ Pro — Indian Stock Market Trading Platform

A fully functional, production-ready stock market analysis platform for Indian investors. Features real-time stock data from NSE and BSE, AI recommendations, watchlists, and a premium UI.

## Features

- 🔐 **Authentication** — Register, login, logout with JWT sessions
- 📊 **Live Market Data** — Real prices for 5,000+ NSE/BSE stocks (15-min delayed)
- 🔍 **Smart Search** — Search by company name, symbol, or ISIN with autocomplete
- 📈 **Stock Details** — Price, day stats, 52-week range, PE, market cap, chart, sector info
- ⭐ **Watchlists** — Add/remove stocks, auto-refresh prices, persists across sessions
- 🎯 **AI Recommendations** — Explainable buy/sell signals with factor attribution
- 📋 **Paper Trading** — Practice with virtual capital, order book
- 🔔 **Price Alerts** — Set alerts for price breakouts and indicators
- 💼 **Portfolio** — Holdings, P&L tracking, sector allocation
- ⚙️ **Settings** — Profile, preferences, notifications, security

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| State | Zustand (persisted) |
| Auth | bcryptjs + JWT (jose) |
| Stock Data | Yahoo Finance API (direct HTTP) |
| Deployment | Vercel / any Node.js host |

## Quick Start

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Start development server
cd apps/web && npm run dev

# 3. Open in browser
open http://localhost:3000
```

## Project Structure

```
Stock Verdict/
├── apps/web/                   # Next.js frontend + API routes
│   ├── app/
│   │   ├── api/                # Backend API routes
│   │   │   ├── auth/           # Register, login, me
│   │   │   ├── stocks/         # Search, quote, chart
│   │   │   └── market/         # Market overview
│   │   ├── dashboard/          # Protected dashboard pages
│   │   │   ├── stocks/         # Stock listing + detail
│   │   │   ├── watchlists/     # Watchlist management
│   │   │   ├── recommendations/# AI signals
│   │   │   ├── portfolio/      # Holdings & P&L
│   │   │   ├── orders/         # Paper trading
│   │   │   ├── alerts/         # Price alerts
│   │   │   ├── events/         # Market events
│   │   │   ├── screener/       # Stock screener
│   │   │   └── settings/       # User settings
│   │   ├── login/              # Login page
│   │   └── register/           # Register page
│   ├── components/layout/      # Sidebar, Header
│   ├── lib/                    # Auth, stock-data, utils
│   └── stores/                 # Zustand stores
├── data/                       # User data (auto-created)
└── package.json                # Monorepo root
```

## Environment Variables

Create a `.env.local` file in `apps/web/`:

```env
JWT_SECRET=your-secret-key-change-in-production
```

## Deployment

### Vercel (Recommended)
```bash
cd apps/web
npx vercel
```

### Docker
```bash
cd apps/web
npm run build
npm run start
```

### Manual
```bash
cd apps/web
npm run build
NODE_ENV=production npm run start
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/stocks/search?q=reliance` | Search stocks |
| GET | `/api/stocks/RELIANCE.NS` | Stock quote |
| GET | `/api/stocks/RELIANCE.NS/chart?range=1mo` | Price chart |
| GET | `/api/market/overview` | Indices + top stocks |

## Data Sources

Stock data is sourced from Yahoo Finance (15-minute delayed). The app supports:
- All NSE listed stocks (append `.NS` to symbol)
- All BSE listed stocks (append `.BO` to symbol)
- Major indices: NIFTY 50, SENSEX, BANK NIFTY

## License

MIT
