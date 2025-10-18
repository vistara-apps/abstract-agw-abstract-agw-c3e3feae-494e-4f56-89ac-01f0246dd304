import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface TraderRecord {
  id?: string;
  account_index: number;
  l1_address: string;
  name?: string;
  total_asset_value: number;
  collateral: number;
  available_balance: number;
  unrealized_pnl: number;
  total_order_count: number;
  open_positions_count: number;
  last_updated: string;
  main_position?: {
    symbol: string;
    side: 'LONG' | 'SHORT';
    size: number;
    value: number;
  };
  direction_bias: number;
  long_position_value: number;
  short_position_value: number;
  rank?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TraderHistory {
  id?: string;
  trader_id: string;
  account_index: number;
  total_asset_value: number;
  unrealized_pnl: number;
  direction_bias: number;
  open_positions_count: number;
  snapshot_time: string;
  created_at?: string;
}

export interface ApiCall {
  id?: string;
  endpoint: string;
  method: string;
  response_status: number;
  response_time_ms: number;
  error_message?: string;
  created_at?: string;
}

export interface CopyTrade {
  id?: string;
  copier_address: string;
  target_trader_id: string;
  target_account_index: number;
  amount_usd: number;
  leverage: number;
  auto_mirror: boolean;
  position_size_method: 'fixed' | 'percentage' | 'proportional';
  stop_loss_percent?: number;
  take_profit_percent?: number;
  status: 'active' | 'paused' | 'closed';
  start_time?: string;
  end_time?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SimulatedTrade {
  id?: string;
  copy_trade_id: string;
  trade_type: 'open' | 'close' | 'modify';
  market_symbol: string;
  side: 'LONG' | 'SHORT';
  size: number;
  entry_price?: number;
  exit_price?: number;
  pnl?: number;
  status: 'simulated' | 'executed' | 'failed';
  original_trader_account: number;
  timestamp?: string;
  created_at?: string;
}

export interface WebSocketSubscription {
  id?: string;
  account_index: number;
  channel_type: string;
  is_active: boolean;
  last_update?: string;
  created_at?: string;
}

// Supabase service functions
export class SupabaseService {
  
  // Trader operations
  static async upsertTrader(trader: TraderRecord): Promise<TraderRecord | null> {
    try {
      const { data, error } = await supabase
        .from('traders')
        .upsert({
          account_index: trader.account_index,
          l1_address: trader.l1_address,
          name: trader.name || '',
          total_asset_value: trader.total_asset_value,
          collateral: trader.collateral,
          available_balance: trader.available_balance,
          unrealized_pnl: trader.unrealized_pnl,
          total_order_count: trader.total_order_count,
          open_positions_count: trader.open_positions_count,
          last_updated: trader.last_updated,
          main_position: trader.main_position,
          direction_bias: trader.direction_bias,
          long_position_value: trader.long_position_value,
          short_position_value: trader.short_position_value,
          rank: trader.rank,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'account_index'
        })
        .select()
        .single();

      if (error) {
        console.error('Error upserting trader:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in upsertTrader:', error);
      return null;
    }
  }

  static async getTraders(limit: number = 100, sortBy: string = 'total_asset_value'): Promise<TraderRecord[]> {
    try {
      const { data, error } = await supabase
        .from('traders')
        .select('*')
        .order(sortBy, { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching traders:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getTraders:', error);
      return [];
    }
  }

  static async getTraderByAddress(address: string): Promise<TraderRecord | null> {
    try {
      const { data, error } = await supabase
        .from('traders')
        .select('*')
        .eq('l1_address', address)
        .single();

      if (error) {
        console.error('Error fetching trader by address:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getTraderByAddress:', error);
      return null;
    }
  }

  static async getTraderByAccountIndex(accountIndex: number): Promise<TraderRecord | null> {
    try {
      const { data, error } = await supabase
        .from('traders')
        .select('*')
        .eq('account_index', accountIndex)
        .single();

      if (error) {
        console.error('Error fetching trader by account index:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getTraderByAccountIndex:', error);
      return null;
    }
  }

  // Trader history operations
  static async addTraderHistory(history: TraderHistory): Promise<TraderHistory | null> {
    try {
      const { data, error } = await supabase
        .from('trader_history')
        .insert({
          trader_id: history.trader_id,
          account_index: history.account_index,
          total_asset_value: history.total_asset_value,
          unrealized_pnl: history.unrealized_pnl,
          direction_bias: history.direction_bias,
          open_positions_count: history.open_positions_count,
          snapshot_time: history.snapshot_time
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding trader history:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in addTraderHistory:', error);
      return null;
    }
  }

  static async getTraderHistory(accountIndex: number, limit: number = 100): Promise<TraderHistory[]> {
    try {
      const { data, error } = await supabase
        .from('trader_history')
        .select('*')
        .eq('account_index', accountIndex)
        .order('snapshot_time', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching trader history:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getTraderHistory:', error);
      return [];
    }
  }

  // API call logging
  static async logApiCall(apiCall: ApiCall): Promise<void> {
    try {
      const { error } = await supabase
        .from('api_calls')
        .insert({
          endpoint: apiCall.endpoint,
          method: apiCall.method,
          response_status: apiCall.response_status,
          response_time_ms: apiCall.response_time_ms,
          error_message: apiCall.error_message
        });

      if (error) {
        console.error('Error logging API call:', error);
      }
    } catch (error) {
      console.error('Error in logApiCall:', error);
    }
  }

  static async getApiStats(): Promise<{
    totalCalls: number;
    successRate: number;
    avgResponseTime: number;
    recentCalls: ApiCall[];
  }> {
    try {
      // Get total calls and success rate
      const { data: callStats, error: statsError } = await supabase
        .from('api_calls')
        .select('response_status, response_time_ms');

      if (statsError) {
        console.error('Error fetching API stats:', statsError);
        return { totalCalls: 0, successRate: 0, avgResponseTime: 0, recentCalls: [] };
      }

      const totalCalls = callStats?.length || 0;
      const successfulCalls = callStats?.filter(call => call.response_status >= 200 && call.response_status < 300).length || 0;
      const successRate = totalCalls > 0 ? (successfulCalls / totalCalls) * 100 : 0;
      const avgResponseTime = totalCalls > 0 
        ? callStats.reduce((sum, call) => sum + call.response_time_ms, 0) / totalCalls 
        : 0;

      // Get recent calls
      const { data: recentCalls, error: recentError } = await supabase
        .from('api_calls')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (recentError) {
        console.error('Error fetching recent API calls:', recentError);
      }

      return {
        totalCalls,
        successRate,
        avgResponseTime,
        recentCalls: recentCalls || []
      };
    } catch (error) {
      console.error('Error in getApiStats:', error);
      return { totalCalls: 0, successRate: 0, avgResponseTime: 0, recentCalls: [] };
    }
  }

  // Batch operations
  static async batchUpsertTraders(traders: TraderRecord[]): Promise<boolean> {
    try {
      const traderRecords = traders.map(trader => ({
        account_index: trader.account_index,
        l1_address: trader.l1_address,
        name: trader.name || '',
        total_asset_value: trader.total_asset_value,
        collateral: trader.collateral,
        available_balance: trader.available_balance,
        unrealized_pnl: trader.unrealized_pnl,
        total_order_count: trader.total_order_count,
        open_positions_count: trader.open_positions_count,
        last_updated: trader.last_updated,
        main_position: trader.main_position,
        direction_bias: trader.direction_bias,
        long_position_value: trader.long_position_value,
        short_position_value: trader.short_position_value,
        rank: trader.rank,
        updated_at: new Date().toISOString()
      }));

      const { error } = await supabase
        .from('traders')
        .upsert(traderRecords, {
          onConflict: 'account_index'
        });

      if (error) {
        console.error('Error batch upserting traders:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in batchUpsertTraders:', error);
      return false;
    }
  }

  // Copy trade operations
  static async createCopyTrade(config: CopyTrade): Promise<CopyTrade | null> {
    try {
      const { data, error } = await supabase
        .from('copy_trades')
        .insert({
          copier_address: config.copier_address,
          target_trader_id: config.target_trader_id,
          target_account_index: config.target_account_index,
          amount_usd: config.amount_usd,
          leverage: config.leverage,
          auto_mirror: config.auto_mirror,
          position_size_method: config.position_size_method,
          stop_loss_percent: config.stop_loss_percent,
          take_profit_percent: config.take_profit_percent,
          status: 'active'
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating copy trade:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in createCopyTrade:', error);
      return null;
    }
  }

  static async getCopyTrades(copierAddress: string, status?: string): Promise<CopyTrade[]> {
    try {
      let query = supabase
        .from('copy_trades')
        .select('*')
        .eq('copier_address', copierAddress);

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching copy trades:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getCopyTrades:', error);
      return [];
    }
  }

  static async getAllActiveCopyTrades(): Promise<CopyTrade[]> {
    try {
      const { data, error } = await supabase
        .from('copy_trades')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching active copy trades:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getAllActiveCopyTrades:', error);
      return [];
    }
  }

  static async updateCopyTradeStatus(id: string, status: 'active' | 'paused' | 'closed'): Promise<boolean> {
    try {
      const updateData: any = { status };
      
      if (status === 'closed') {
        updateData.end_time = new Date().toISOString();
      }

      const { error } = await supabase
        .from('copy_trades')
        .update(updateData)
        .eq('id', id);

      if (error) {
        console.error('Error updating copy trade status:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateCopyTradeStatus:', error);
      return false;
    }
  }

  // Simulated trade operations
  static async addSimulatedTrade(trade: SimulatedTrade): Promise<SimulatedTrade | null> {
    try {
      const { data, error } = await supabase
        .from('simulated_trades')
        .insert({
          copy_trade_id: trade.copy_trade_id,
          trade_type: trade.trade_type,
          market_symbol: trade.market_symbol,
          side: trade.side,
          size: trade.size,
          entry_price: trade.entry_price,
          exit_price: trade.exit_price,
          pnl: trade.pnl,
          status: trade.status,
          original_trader_account: trade.original_trader_account,
          timestamp: trade.timestamp || new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding simulated trade:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in addSimulatedTrade:', error);
      return null;
    }
  }

  static async getSimulatedTrades(copyTradeId: string, limit: number = 100): Promise<SimulatedTrade[]> {
    try {
      const { data, error } = await supabase
        .from('simulated_trades')
        .select('*')
        .eq('copy_trade_id', copyTradeId)
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching simulated trades:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getSimulatedTrades:', error);
      return [];
    }
  }

  static async getCopyTradePnL(copyTradeId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('simulated_trades')
        .select('pnl')
        .eq('copy_trade_id', copyTradeId)
        .not('pnl', 'is', null);

      if (error) {
        console.error('Error calculating copy trade PnL:', error);
        return 0;
      }

      return data?.reduce((sum, trade) => sum + (trade.pnl || 0), 0) || 0;
    } catch (error) {
      console.error('Error in getCopyTradePnL:', error);
      return 0;
    }
  }

  // WebSocket subscription operations
  static async upsertSubscription(accountIndex: number, channelType: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('websocket_subscriptions')
        .upsert({
          account_index: accountIndex,
          channel_type: channelType,
          is_active: true,
          last_update: new Date().toISOString()
        }, {
          onConflict: 'account_index,channel_type'
        });

      if (error) {
        console.error('Error upserting subscription:', error);
      }
    } catch (error) {
      console.error('Error in upsertSubscription:', error);
    }
  }

  static async getActiveSubscriptions(): Promise<WebSocketSubscription[]> {
    try {
      const { data, error } = await supabase
        .from('websocket_subscriptions')
        .select('*')
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching active subscriptions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getActiveSubscriptions:', error);
      return [];
    }
  }

  static async deactivateSubscription(accountIndex: number, channelType: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('websocket_subscriptions')
        .update({ is_active: false })
        .eq('account_index', accountIndex)
        .eq('channel_type', channelType);

      if (error) {
        console.error('Error deactivating subscription:', error);
      }
    } catch (error) {
      console.error('Error in deactivateSubscription:', error);
    }
  }
}