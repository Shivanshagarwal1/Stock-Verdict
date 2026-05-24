import type { Metadata } from 'next';
import './globals.css';
import ToastContainer from '../components/ui/ToastContainer';

export const metadata: Metadata = {
  title: 'TradeIQ Pro — Indian Stock Market Trading Platform',
  description: 'Trade smarter with real-time stock data, AI recommendations, and complete NSE/BSE coverage. Built for Indian investors.',
  keywords: 'stocks, NSE, BSE, trading, investment, India, Nifty, Sensex',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface-0 text-slate-800 antialiased">
        {children}
        <ToastContainer />
      </body>
    </html>
  );
}
