export interface Trader {
  rank: number;
  accountIndex: number;
  l1Address: string;
  name: string;
  totalAssetValue: number;
  collateral: number;
  availableBalance: number;
  unrealizedPnl: number;
  totalOrderCount: number;
  openPositionsCount: number;
  lastUpdated: string;
  mainPosition?: {
    symbol: string;
    side: 'LONG' | 'SHORT';
    size: number;
    value: number;
  };
  directionBias: number;
  longPositionValue: number;
  shortPositionValue: number;
}

export interface Market {
  marketId: number;
  symbol: string;
  price: string;
  priceChange24h: number;
  priceChangePercent24h: number;
  high24h: string;
  low24h: string;
  volume24h: string;
  quoteVolume24h: string;
  openInterest: string;
  fundingRate: string;
  nextFundingTime: number;
  indexPrice: string;
  markPrice: string;
  trades24h: number;
  status: string;
  takerFee: string;
  makerFee: string;
}

export interface LeaderboardResponse {
  success: boolean;
  total: number;
  limit: number;
  offset: number;
  data: Trader[];
}

const API_BASE_URL = 'https://lighter.gelora.study/api';

/**
 * Fetch account positions from Lighter API
 * Transforms array response to WebSocket-compatible format (keyed by market_id)
 */
export async function fetchAccountPositions(accountIndex: number): Promise<{
  positions: Record<string, any>;
  total_asset_value?: string;
  available_balance?: string;
  collateral?: string;
} | null> {
  try {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/account?by=index&value=${accountIndex}`,
      {
        headers: {
          'Accept': 'application/json',
          'Origin': 'https://zaara.trade',
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Check if we got account data
    if (!data.accounts || data.accounts.length === 0) {
      console.warn('No account data found for index:', accountIndex);
      return null;
    }
    
    const account = data.accounts[0];
    
    // Transform positions array to object keyed by market_id (WebSocket format)
    const positionsObject: Record<string, any> = {};
    if (account.positions && Array.isArray(account.positions)) {
      account.positions.forEach((position: any) => {
        positionsObject[position.market_id] = position;
      });
    }
    
    console.log(`[API] Fetched ${account.positions?.length || 0} positions for account ${accountIndex}`);
    
    return {
      positions: positionsObject,
      total_asset_value: account.total_asset_value,
      available_balance: account.available_balance,
      collateral: account.collateral,
    };
  } catch (error) {
    console.error('Failed to fetch account positions:', error);
    return null;
  }
}

export async function fetchLeaderboard(
  sortBy: string = 'balance',
  order: string = 'desc',
  limit: number = 200,
  minBalance: number = 0,
  activeOnly: boolean = false
): Promise<LeaderboardResponse> {
  const params = new URLSearchParams({
    sortBy,
    order,
    limit: limit.toString(),
    minBalance: minBalance.toString(),
    activeOnly: activeOnly.toString()
  });

  const response = await fetch(`${API_BASE_URL}/leaderboard?${params}`, {
    headers: {
      'accept': '*/*',
      'accept-language': 'en-US,en;q=0.5',
      'cache-control': 'no-cache'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch leaderboard: ${response.statusText}`);
  }

  return response.json();
}

export async function fetchMarkets(): Promise<Market[]> {
  const response = await fetch(`${API_BASE_URL}/stats?type=market`, {
    headers: {
      'accept': '*/*',
      'accept-language': 'en-US,en;q=0.5'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch markets: ${response.statusText}`);
  }

  return response.json();
}

export function formatPnL(pnl: number): string {
  const prefix = pnl >= 0 ? '+' : '';
  return `${prefix}${pnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatUSD(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  } else if (value >= 1_000) {
    return `${(value / 1_000).toFixed(2)}K`;
  }
  return value.toFixed(2);
}

export function getDirectionBiasText(bias: number): { text: string; color: string } {
  if (bias === 100) {
    return { text: '100% Long', color: 'text-green-400' };
  } else if (bias === 0) {
    return { text: '100% Short', color: 'text-red-400' };
  } else if (bias > 50) {
    return { text: `${bias}% Long`, color: 'text-green-400' };
  } else {
    return { text: `${100 - bias}% Short`, color: 'text-red-400' };
  }
}