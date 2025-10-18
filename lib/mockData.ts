export interface Trader {
  id: string;
  nickname: string;
  description: string;
  totalPnL: number;
  winRate: number;
  totalTrades: number;
  maxDrawdown: number;
  verified: boolean;
  copiers: number;
}

export interface Trade {
  id: string;
  traderId: string;
  asset: string;
  direction: 'long' | 'short';
  entryPrice: number;
  exitPrice: number | null;
  size: number;
  leverage: number;
  pnl: number;
  status: 'open' | 'closed';
  openTime: string;
  closeTime: string | null;
}

export interface CopyConfig {
  id: string;
  copierId: string;
  traderId: string;
  allocatedCapital: number;
  maxDrawdownPercent: number;
  maxPositionSizeRatio: number;
  dailyLossLimit: number;
  isActive: boolean;
  createdAt: string;
}

export const mockTraders: Trader[] = [
  {
    id: '0x1234567890123456789012345678901234567890',
    nickname: 'CryptoWhale',
    description: 'Professional perpetual trader with 5+ years experience',
    totalPnL: 145.8,
    winRate: 68.5,
    totalTrades: 342,
    maxDrawdown: 12.3,
    verified: true,
    copiers: 156,
  },
  {
    id: '0x2345678901234567890123456789012345678901',
    nickname: 'DeFiMaster',
    description: 'Specialized in ETH and BTC perpetuals',
    totalPnL: 98.2,
    winRate: 72.1,
    totalTrades: 218,
    maxDrawdown: 8.7,
    verified: true,
    copiers: 89,
  },
  {
    id: '0x3456789012345678901234567890123456789012',
    nickname: 'AlphaSeeker',
    description: 'High-frequency trading strategy',
    totalPnL: 76.5,
    winRate: 65.3,
    totalTrades: 567,
    maxDrawdown: 15.2,
    verified: false,
    copiers: 45,
  },
  {
    id: '0x4567890123456789012345678901234567890123',
    nickname: 'RiskManager',
    description: 'Conservative approach with strict risk controls',
    totalPnL: 54.3,
    winRate: 78.9,
    totalTrades: 156,
    maxDrawdown: 5.4,
    verified: true,
    copiers: 123,
  },
  {
    id: '0x5678901234567890123456789012345678901234',
    nickname: 'TrendFollower',
    description: 'Momentum-based trading strategy',
    totalPnL: 112.7,
    winRate: 61.2,
    totalTrades: 289,
    maxDrawdown: 18.9,
    verified: true,
    copiers: 67,
  },
];

export const mockTrades: Trade[] = [
  {
    id: '1',
    traderId: '0x1234567890123456789012345678901234567890',
    asset: 'ETH-PERP',
    direction: 'long',
    entryPrice: 2450,
    exitPrice: 2580,
    size: 10,
    leverage: 5,
    pnl: 26.5,
    status: 'closed',
    openTime: '2024-01-15T10:30:00Z',
    closeTime: '2024-01-15T14:20:00Z',
  },
  {
    id: '2',
    traderId: '0x1234567890123456789012345678901234567890',
    asset: 'BTC-PERP',
    direction: 'short',
    entryPrice: 48500,
    exitPrice: 47200,
    size: 2,
    leverage: 3,
    pnl: 8.1,
    status: 'closed',
    openTime: '2024-01-14T08:15:00Z',
    closeTime: '2024-01-14T16:45:00Z',
  },
  {
    id: '3',
    traderId: '0x1234567890123456789012345678901234567890',
    asset: 'ETH-PERP',
    direction: 'long',
    entryPrice: 2520,
    exitPrice: null,
    size: 8,
    leverage: 5,
    pnl: 3.2,
    status: 'open',
    openTime: '2024-01-16T12:00:00Z',
    closeTime: null,
  },
];

export const mockCopyConfigs: CopyConfig[] = [
  {
    id: '1',
    copierId: '0xYOUR_WALLET_ADDRESS',
    traderId: '0x1234567890123456789012345678901234567890',
    allocatedCapital: 5.0,
    maxDrawdownPercent: 20,
    maxPositionSizeRatio: 50,
    dailyLossLimit: 10,
    isActive: true,
    createdAt: '2024-01-10T00:00:00Z',
  },
];

export const mockPerformanceData: Record<string, Array<{ date: string; pnl: number }>> = {
  '0x1234567890123456789012345678901234567890': [
    { date: 'Jan 1', pnl: 0 },
    { date: 'Jan 5', pnl: 12.3 },
    { date: 'Jan 10', pnl: 28.7 },
    { date: 'Jan 15', pnl: 45.2 },
    { date: 'Jan 20', pnl: 67.8 },
    { date: 'Jan 25', pnl: 89.4 },
    { date: 'Jan 30', pnl: 112.5 },
    { date: 'Feb 4', pnl: 145.8 },
  ],
  '0x2345678901234567890123456789012345678901': [
    { date: 'Jan 1', pnl: 0 },
    { date: 'Jan 5', pnl: 8.5 },
    { date: 'Jan 10', pnl: 22.1 },
    { date: 'Jan 15', pnl: 38.9 },
    { date: 'Jan 20', pnl: 54.3 },
    { date: 'Jan 25', pnl: 71.2 },
    { date: 'Jan 30', pnl: 85.6 },
    { date: 'Feb 4', pnl: 98.2 },
  ],
};
