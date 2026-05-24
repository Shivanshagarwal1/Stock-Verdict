// ===== User & Auth Types =====
export type UserRole = 'user' | 'admin' | 'moderator';
export type UserStatus = 'active' | 'suspended' | 'pending_verification';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface UserProfile {
  fullName?: string;
  displayName?: string;
  phone?: string;
  experienceLevel?: ExperienceLevel;
  userType?: 'investor' | 'trader' | 'both';
  investmentHorizon?: string;
  capitalRange?: string;
  riskTolerance?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ===== Stock Types =====
export type MarketCapCategory = 'large' | 'mid' | 'small' | 'micro';
export type TrendState = 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';

export interface Stock {
  id: string;
  companyName: string;
  isin: string;
  sectorId: number;
  industryId: number;
  marketCapCategory: MarketCapCategory;
  isFnO: boolean;
  isActive: boolean;
  listings: StockListing[];
}

export interface StockListing {
  id: string;
  stockId: string;
  exchangeId: number;
  symbol: string;
  series: string;
  lotSize: number;
}

export interface StockFundamental {
  peRatio?: number;
  pbRatio?: number;
  roe?: number;
  roce?: number;
  debtEquity?: number;
  dividendYield?: number;
  promoterHolding?: number;
  marketCap?: number;
  revenue?: number;
  netProfit?: number;
  eps?: number;
}

export interface StockTechnical {
  closePrice: number;
  sma20?: number;
  sma50?: number;
  sma200?: number;
  rsi14?: number;
  macdLine?: number;
  macdSignal?: number;
  trendState?: TrendState;
  technicalScore?: number;
  support1?: number;
  resistance1?: number;
}

// ===== Recommendation Types =====
export type StrategyType = 'swing_long' | 'swing_short' | 'breakout' | 'investment' | 'event_driven' | 'mean_reversion';
export type Direction = 'bullish' | 'bearish';
export type TimeHorizon = 'intraday' | 'swing' | 'positional' | 'investment';

export interface Recommendation {
  id: string;
  stockId: string;
  title: string;
  summary: string;
  strategyType: StrategyType;
  direction: Direction;
  confidenceScore: number;
  riskScore: number;
  convictionScore: number;
  timeHorizon: TimeHorizon;
  entryLow: number;
  entryHigh: number;
  stopLoss: number;
  target1: number;
  target2?: number;
  isEventDriven: boolean;
  isPatternBacked: boolean;
  publishedAt: string;
  explanation?: RecommendationExplanation;
}

export interface RecommendationExplanation {
  fullExplanation: string;
  technicalSummary: string;
  fundamentalSummary: string;
  riskSummary: string;
  factorAttribution: Record<string, number>;
}

// ===== Market Types =====
export interface MarketIndex {
  name: string;
  value: number;
  change: number;
  changePct: number;
}

export interface SectorPerformance {
  name: string;
  changePct: number;
}

// ===== Trading Types =====
export type OrderSide = 'buy' | 'sell';
export type OrderType = 'market' | 'limit' | 'SL' | 'SL-M';
export type OrderStatus = 'pending' | 'executed' | 'cancelled' | 'rejected';

export interface Order {
  id: string;
  stockId: string;
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  price?: number;
  status: OrderStatus;
  executedPrice?: number;
}

export interface Holding {
  stockId: string;
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPct: number;
}

// ===== Alert Types =====
export type AlertType = 'price_above' | 'price_below' | 'rsi_oversold' | 'rsi_overbought' | 'volume_spike' | 'pattern_detected' | 'macd_crossover';

export interface Alert {
  id: string;
  stockId: string;
  alertType: AlertType;
  condition: any;
  isActive: boolean;
  isTriggered: boolean;
}

// ===== API Response =====
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ===== Event Types =====
export type EventType = 'rbi_policy' | 'budget' | 'earnings' | 'election' | 'corporate_action';
export type EventLifecycle = 'scheduled' | 'live' | 'completed';

export interface MarketEvent {
  id: string;
  eventType: EventType;
  title: string;
  description: string;
  scheduledAt: string;
  lifecycle: EventLifecycle;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impactedSectors: string[];
}
