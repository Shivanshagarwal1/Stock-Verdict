import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WatchlistStock {
  symbol: string;
  shortName: string;
  addedAt: string;
}

interface WatchlistState {
  stocks: WatchlistStock[];
  addStock: (symbol: string, shortName: string) => void;
  removeStock: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      stocks: [],
      addStock: (symbol, shortName) => {
        const exists = get().stocks.find(s => s.symbol === symbol);
        if (!exists) {
          set({ stocks: [...get().stocks, { symbol, shortName, addedAt: new Date().toISOString() }] });
        }
      },
      removeStock: (symbol) => {
        set({ stocks: get().stocks.filter(s => s.symbol !== symbol) });
      },
      isInWatchlist: (symbol) => {
        return get().stocks.some(s => s.symbol === symbol);
      },
    }),
    { name: 'tradeiq-watchlist' }
  )
);
