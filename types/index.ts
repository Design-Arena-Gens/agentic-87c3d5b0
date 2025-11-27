export interface Trade {
  id: string;
  timestamp: string;
  symbol: string;
  type: 'shares' | 'options' | 'cfds' | 'futures';
  action: 'buy' | 'sell';
  quantity: number;
  entryPrice: number;
  exitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  broker: 'IBKR' | 'Netwealth' | 'MetaTrader' | 'Other';
  strategy: string;
  status: 'open' | 'closed' | 'stopped';
  pnl?: number;
  pnlPercent?: number;
  emotionalState?: 'confident' | 'anxious' | 'neutral' | 'euphoric' | 'fearful';
  preTradeNotes?: string;
  postTradeNotes?: string;
  tags?: string[];
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  type: 'trade_review' | 'daily_reflection' | 'strategy_note' | 'emotional_check';
  title: string;
  content: string;
  emotionalState: 'confident' | 'anxious' | 'neutral' | 'euphoric' | 'fearful';
  marketConditions?: string;
  lessonsLearned?: string[];
  linkedTradeIds?: string[];
  tags?: string[];
}

export interface Strategy {
  id: string;
  name: string;
  timeframe: string;
  active: boolean;
  description?: string;
  rules?: string[];
  winRate?: number;
  avgReturn?: number;
  maxDrawdown?: number;
}

export interface RiskMetrics {
  dailyPnL: number;
  weeklyPnL: number;
  monthlyPnL: number;
  totalPnL: number;
  winRate: number;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
  avgWin: number;
  avgLoss: number;
  riskRewardRatio: number;
  openPositionsCount: number;
  totalExposure: number;
}

export interface PerformanceMetric {
  date: string;
  pnl: number;
  winRate: number;
  trades: number;
}
