const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem('tradeiq-auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed?.state?.tokens?.accessToken || null;
      }
    } catch { }
    return null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async register(data: { email: string; password: string; fullName?: string; phone?: string }) {
    return this.request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) });
  }

  async login(data: { email: string; password: string }) {
    return this.request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) });
  }

  async refreshToken(refreshToken: string) {
    return this.request<any>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) });
  }

  async logout() {
    return this.request<any>('/auth/logout', { method: 'POST' });
  }

  async getMe() {
    return this.request<any>('/auth/me');
  }

  // Stocks
  async searchStocks(query: string) {
    return this.request<any>(`/stocks/search?q=${encodeURIComponent(query)}`);
  }

  async getStocks(params?: Record<string, any>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/stocks${qs}`);
  }

  async getStockDetail(symbol: string) {
    return this.request<any>(`/stocks/${symbol}/detail`);
  }

  async getStockFundamentals(symbol: string) {
    return this.request<any>(`/stocks/${symbol}/fundamentals`);
  }

  async getStockTechnicals(symbol: string) {
    return this.request<any>(`/stocks/${symbol}/technicals`);
  }

  async getStockPatterns(symbol: string) {
    return this.request<any>(`/stocks/${symbol}/patterns`);
  }

  async getStockPeers(symbol: string) {
    return this.request<any>(`/stocks/${symbol}/peers`);
  }

  async getSectors() {
    return this.request<any>('/stocks/sectors');
  }

  // Market
  async getMarketOverview() {
    return this.request<any>('/market/overview');
  }

  async getTopGainers(limit = 10) {
    return this.request<any>(`/market/gainers?limit=${limit}`);
  }

  async getTopLosers(limit = 10) {
    return this.request<any>(`/market/losers?limit=${limit}`);
  }

  async getSectorHeatmap() {
    return this.request<any>('/market/sectors');
  }

  // Charts
  async getCandles(symbol: string, timeframe = '1D', from?: string, to?: string) {
    let url = `/charts/${symbol}/candles?timeframe=${timeframe}`;
    if (from) url += `&from=${from}`;
    if (to) url += `&to=${to}`;
    return this.request<any>(url);
  }

  async getIndicator(symbol: string, indicator: string) {
    return this.request<any>(`/charts/${symbol}/indicators/${indicator}`);
  }

  // Screener
  async getScreenerPresets() {
    return this.request<any>('/screeners/presets');
  }

  async runScreener(filters: any[], sortBy?: string, sortOrder?: string, page?: number, limit?: number) {
    return this.request<any>('/screeners/custom', {
      method: 'POST',
      body: JSON.stringify({ filters, sortBy, sortOrder, page, limit }),
    });
  }

  // Watchlists
  async getWatchlists() {
    return this.request<any>('/watchlists');
  }

  async getWatchlist(id: string) {
    return this.request<any>(`/watchlists/${id}`);
  }

  async createWatchlist(data: { name: string; description?: string }) {
    return this.request<any>('/watchlists', { method: 'POST', body: JSON.stringify(data) });
  }

  async addToWatchlist(watchlistId: string, stockId: string) {
    return this.request<any>(`/watchlists/${watchlistId}/items`, {
      method: 'POST', body: JSON.stringify({ stockId }),
    });
  }

  async removeFromWatchlist(watchlistId: string, itemId: string) {
    return this.request<any>(`/watchlists/${watchlistId}/items/${itemId}`, { method: 'DELETE' });
  }

  // Recommendations
  async getRecommendationFeed(page = 1, limit = 20, strategyType?: string) {
    let url = `/recommendations/feed?page=${page}&limit=${limit}`;
    if (strategyType) url += `&strategyType=${strategyType}`;
    return this.request<any>(url);
  }

  async getRecommendation(id: string) {
    return this.request<any>(`/recommendations/${id}`);
  }

  async getEventDrivenRecommendations() {
    return this.request<any>('/recommendations/event-driven');
  }

  // Events
  async getEvents(page = 1, limit = 20) {
    return this.request<any>(`/events?page=${page}&limit=${limit}`);
  }

  async getEarningsCalendar() {
    return this.request<any>('/events/earnings');
  }

  // Portfolio
  async getPortfolioSummary() {
    return this.request<any>('/portfolio/summary');
  }

  async getHoldings() {
    return this.request<any>('/portfolio/holdings');
  }

  // Orders
  async placeOrder(data: any) {
    return this.request<any>('/orders', { method: 'POST', body: JSON.stringify(data) });
  }

  async getOrders(status?: string) {
    const qs = status ? `?status=${status}` : '';
    return this.request<any>(`/orders${qs}`);
  }

  async cancelOrder(orderId: string) {
    return this.request<any>(`/orders/${orderId}/cancel`, { method: 'PATCH' });
  }

  // Alerts
  async getAlerts() {
    return this.request<any>('/alerts');
  }

  async createAlert(data: any) {
    return this.request<any>('/alerts', { method: 'POST', body: JSON.stringify(data) });
  }

  // Health
  async healthCheck() {
    return this.request<any>('/health/status');
  }
}

export const api = new ApiClient(API_BASE);
