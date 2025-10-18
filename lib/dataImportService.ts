import { SupabaseService, type TraderRecord } from './supabase';
import { fetchLeaderboard, fetchMarkets } from './api';

interface ImportedTrader {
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

export class DataImportService {
  
  static convertToTraderRecord(importedTrader: ImportedTrader): TraderRecord {
    return {
      account_index: importedTrader.accountIndex,
      l1_address: importedTrader.l1Address,
      name: importedTrader.name || '',
      total_asset_value: importedTrader.totalAssetValue,
      collateral: importedTrader.collateral,
      available_balance: importedTrader.availableBalance,
      unrealized_pnl: importedTrader.unrealizedPnl,
      total_order_count: importedTrader.totalOrderCount,
      open_positions_count: importedTrader.openPositionsCount,
      last_updated: importedTrader.lastUpdated,
      main_position: importedTrader.mainPosition,
      direction_bias: importedTrader.directionBias ?? 0,
      long_position_value: importedTrader.longPositionValue ?? 0,
      short_position_value: importedTrader.shortPositionValue ?? 0,
      rank: importedTrader.rank
    };
  }

  static async importFromJSON(jsonData: any): Promise<{ success: boolean; imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    try {
      if (!jsonData.data || !Array.isArray(jsonData.data)) {
        return { success: false, imported: 0, errors: ['Invalid JSON structure: missing data array'] };
      }

      const traders: TraderRecord[] = jsonData.data.map((trader: any) => 
        this.convertToTraderRecord(trader)
      );

      // Batch import to Supabase
      const batchSize = 100;
      for (let i = 0; i < traders.length; i += batchSize) {
        const batch = traders.slice(i, i + batchSize);
        const success = await SupabaseService.batchUpsertTraders(batch);
        
        if (success) {
          imported += batch.length;
          console.log(`Imported batch ${Math.floor(i / batchSize) + 1}: ${batch.length} traders`);
        } else {
          errors.push(`Failed to import batch ${Math.floor(i / batchSize) + 1}`);
        }
      }

      return { success: errors.length === 0, imported, errors };
    } catch (error) {
      console.error('Error in importFromJSON:', error);
      return { success: false, imported, errors: [error instanceof Error ? error.message : 'Unknown error'] };
    }
  }

  static async importFromFile(filePath: string): Promise<{ success: boolean; imported: number; errors: string[] }> {
    try {
      // Read local JSON file (in a real environment, you'd use fs in Node.js)
      const response = await fetch(filePath);
      if (!response.ok) {
        return { success: false, imported: 0, errors: [`Failed to fetch file: ${response.statusText}`] };
      }
      
      const jsonData = await response.json();
      return this.importFromJSON(jsonData);
    } catch (error) {
      console.error('Error in importFromFile:', error);
      return { success: false, imported: 0, errors: [error instanceof Error ? error.message : 'Unknown error'] };
    }
  }

  static async importFromLighterAPI(): Promise<{ success: boolean; imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    try {
      const startTime = Date.now();
      
      // Log API call start
      await SupabaseService.logApiCall({
        endpoint: '/api/leaderboard',
        method: 'GET',
        response_status: 0, // Will update after response
        response_time_ms: 0 // Will update after response
      });

      const leaderboardData = await fetchLeaderboard('balance', 'desc', 1000, 0);
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // Log successful API call
      await SupabaseService.logApiCall({
        endpoint: '/api/leaderboard',
        method: 'GET',
        response_status: 200,
        response_time_ms: responseTime
      });

      if (!leaderboardData.success) {
        errors.push('API returned unsuccessful response');
        return { success: false, imported: 0, errors };
      }

      const traders: TraderRecord[] = leaderboardData.data.map((trader: any) => ({
        account_index: trader.accountIndex,
        l1_address: trader.l1Address,
        name: trader.name || '',
        total_asset_value: trader.totalAssetValue,
        collateral: trader.collateral,
        available_balance: trader.availableBalance,
        unrealized_pnl: trader.unrealizedPnl,
        total_order_count: trader.totalOrderCount,
        open_positions_count: trader.openPositionsCount,
        last_updated: trader.lastUpdated,
        main_position: trader.mainPosition,
        direction_bias: trader.directionBias ?? 0,
        long_position_value: trader.longPositionValue ?? 0,
        short_position_value: trader.shortPositionValue ?? 0,
        rank: trader.rank
      }));

      // Batch import to Supabase
      const success = await SupabaseService.batchUpsertTraders(traders);
      
      if (success) {
        imported = traders.length;
        
        // Also save historical snapshots
        for (const trader of traders.slice(0, 50)) { // Limit to top 50 for history
          const traderRecord = await SupabaseService.getTraderByAddress(trader.l1_address);
          if (traderRecord) {
            await SupabaseService.addTraderHistory({
              trader_id: traderRecord.id!,
              account_index: trader.account_index,
              total_asset_value: trader.total_asset_value,
              unrealized_pnl: trader.unrealized_pnl,
              direction_bias: trader.direction_bias,
              open_positions_count: trader.open_positions_count,
              snapshot_time: new Date().toISOString()
            });
          }
        }
      } else {
        errors.push('Failed to import traders to database');
      }

      return { success: errors.length === 0, imported, errors };
    } catch (error) {
      console.error('Error in importFromLighterAPI:', error);
      
      // Log failed API call
      await SupabaseService.logApiCall({
        endpoint: '/api/leaderboard',
        method: 'GET',
        response_status: 500,
        response_time_ms: Date.now(),
        error_message: error instanceof Error ? error.message : 'Unknown error'
      });

      return { success: false, imported, errors: [error instanceof Error ? error.message : 'Unknown error'] };
    }
  }

  static async getSupabaseTraders(sortBy: string = 'total_asset_value', limit: number = 100): Promise<TraderRecord[]> {
    try {
      return await SupabaseService.getTraders(limit, sortBy);
    } catch (error) {
      console.error('Error fetching traders from Supabase:', error);
      return [];
    }
  }

  static async getTraderAnalytics(accountIndex: number): Promise<{
    trader: TraderRecord | null;
    history: any[];
    performance: {
      totalPnlChange: number;
      balanceChange: number;
      averageDirectionBias: number;
      positionActivity: number;
    };
  }> {
    try {
      // Get current trader data
      const traders = await SupabaseService.getTraders(1000);
      const trader = traders.find(t => t.account_index === accountIndex) || null;

      if (!trader) {
        return {
          trader: null,
          history: [],
          performance: { totalPnlChange: 0, balanceChange: 0, averageDirectionBias: 0, positionActivity: 0 }
        };
      }

      // Get historical data
      const history = await SupabaseService.getTraderHistory(accountIndex, 30);

      // Calculate performance metrics
      let performance = {
        totalPnlChange: 0,
        balanceChange: 0,
        averageDirectionBias: 0,
        positionActivity: 0
      };

      if (history.length > 1) {
        const oldest = history[history.length - 1];
        const newest = history[0];
        
        performance.totalPnlChange = newest.unrealized_pnl - oldest.unrealized_pnl;
        performance.balanceChange = newest.total_asset_value - oldest.total_asset_value;
        performance.averageDirectionBias = history.reduce((sum, h) => sum + h.direction_bias, 0) / history.length;
        performance.positionActivity = newest.open_positions_count;
      }

      return { trader, history, performance };
    } catch (error) {
      console.error('Error in getTraderAnalytics:', error);
      return {
        trader: null,
        history: [],
        performance: { totalPnlChange: 0, balanceChange: 0, averageDirectionBias: 0, positionActivity: 0 }
      };
    }
  }

  // Automated sync function to run periodically
  static async syncData(): Promise<void> {
    try {
      console.log('Starting data sync...');
      const result = await this.importFromLighterAPI();
      
      if (result.success) {
        console.log(`Successfully synced ${result.imported} traders`);
      } else {
        console.error('Sync failed:', result.errors);
      }
    } catch (error) {
      console.error('Error in syncData:', error);
    }
  }
}