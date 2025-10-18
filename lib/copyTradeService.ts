/**
 * Copy Trade Service
 * 
 * Manages automated copy trading with simulated execution
 */

import { SupabaseService, type CopyTrade, type SimulatedTrade, type TraderRecord } from './supabase';
import { getLighterWebSocket, type PositionUpdate, type Position } from './lighterWebSocket';

export interface CopyTradeConfig {
  copierAddress: string;
  targetAccountIndex: number;
  amountUsd: number;
  leverage: number;
  autoMirror: boolean;
  positionSizeMethod: 'fixed' | 'percentage' | 'proportional';
  stopLossPercent?: number;
  takeProfitPercent?: number;
}

interface ActivePosition {
  marketSymbol: string;
  side: 'LONG' | 'SHORT';
  size: number;
  entryPrice: number;
  currentValue: number;
}

export class CopyTradeService {
  private activeCopyTrades: Map<string, CopyTrade> = new Map();
  private traderPositions: Map<number, Map<string, Position>> = new Map();
  private copyTradePositions: Map<string, Map<string, ActivePosition>> = new Map();
  private ws = getLighterWebSocket();

  constructor() {
    this.initialize();
  }

  /**
   * Initialize the service and load active copy trades
   */
  private async initialize(): Promise<void> {
    // Load all active copy trades
    const activeTrades = await SupabaseService.getAllActiveCopyTrades();
    
    for (const trade of activeTrades) {
      this.activeCopyTrades.set(trade.id!, trade);
      
      // Subscribe to trader's positions
      await this.ws.subscribeTraderPositions(trade.target_account_index);
    }

    // Listen for position updates
    this.ws.onPositionUpdate((update) => this.handlePositionUpdate(update));
    
    console.log(`[CopyTradeService] Initialized with ${activeTrades.length} active copy trades`);
  }

  /**
   * Create a new copy trade configuration
   */
  async createCopyTrade(config: CopyTradeConfig): Promise<CopyTrade | null> {
    try {
      // Get target trader
      const trader = await SupabaseService.getTraderByAccountIndex(config.targetAccountIndex);
      if (!trader || !trader.id) {
        console.error('Target trader not found');
        return null;
      }

      // Create copy trade in database
      const copyTrade = await SupabaseService.createCopyTrade({
        copier_address: config.copierAddress,
        target_trader_id: trader.id,
        target_account_index: config.targetAccountIndex,
        amount_usd: config.amountUsd,
        leverage: config.leverage,
        auto_mirror: config.autoMirror,
        position_size_method: config.positionSizeMethod,
        stop_loss_percent: config.stopLossPercent,
        take_profit_percent: config.takeProfitPercent,
        status: 'active'
      });

      if (!copyTrade || !copyTrade.id) {
        return null;
      }

      // Add to active copy trades
      this.activeCopyTrades.set(copyTrade.id, copyTrade);

      // Subscribe to trader's positions if not already subscribed
      this.ws.subscribeTraderPositions(config.targetAccountIndex);

      // Initialize positions map for this copy trade
      this.copyTradePositions.set(copyTrade.id, new Map());

      console.log(`[CopyTradeService] Created copy trade ${copyTrade.id} for trader ${config.targetAccountIndex}`);

      return copyTrade;
    } catch (error) {
      console.error('[CopyTradeService] Failed to create copy trade:', error);
      return null;
    }
  }

  /**
   * Pause a copy trade
   */
  async pauseCopyTrade(copyTradeId: string): Promise<boolean> {
    const success = await SupabaseService.updateCopyTradeStatus(copyTradeId, 'paused');
    
    if (success) {
      const copyTrade = this.activeCopyTrades.get(copyTradeId);
      if (copyTrade) {
        copyTrade.status = 'paused';
      }
    }
    
    return success;
  }

  /**
   * Resume a paused copy trade
   */
  async resumeCopyTrade(copyTradeId: string): Promise<boolean> {
    const success = await SupabaseService.updateCopyTradeStatus(copyTradeId, 'active');
    
    if (success) {
      const copyTrade = this.activeCopyTrades.get(copyTradeId);
      if (copyTrade) {
        copyTrade.status = 'active';
      }
    }
    
    return success;
  }

  /**
   * Close a copy trade and all its positions
   */
  async closeCopyTrade(copyTradeId: string): Promise<boolean> {
    try {
      const copyTrade = this.activeCopyTrades.get(copyTradeId);
      if (!copyTrade) {
        return false;
      }

      // Close all open positions
      const positions = this.copyTradePositions.get(copyTradeId);
      if (positions) {
        for (const [symbol, position] of positions.entries()) {
          await this.simulateCloseTrade(copyTrade, symbol, position);
        }
      }

      // Update status in database
      const success = await SupabaseService.updateCopyTradeStatus(copyTradeId, 'closed');
      
      if (success) {
        this.activeCopyTrades.delete(copyTradeId);
        this.copyTradePositions.delete(copyTradeId);
      }

      return success;
    } catch (error) {
      console.error('[CopyTradeService] Failed to close copy trade:', error);
      return false;
    }
  }

  /**
   * Handle position updates from WebSocket
   */
  private async handlePositionUpdate(update: PositionUpdate): Promise<void> {
    const accountIndex = update.account;
    
    // Store current trader positions
    this.traderPositions.set(accountIndex, new Map(Object.entries(update.positions)));

    // Find all copy trades for this trader
    const copyTrades = Array.from(this.activeCopyTrades.values()).filter(
      ct => ct.target_account_index === accountIndex && ct.status === 'active' && ct.auto_mirror
    );

    for (const copyTrade of copyTrades) {
      await this.syncPositions(copyTrade, update.positions);
    }
  }

  /**
   * Sync copy trade positions with trader's positions
   */
  private async syncPositions(copyTrade: CopyTrade, traderPositions: Record<string, Position>): Promise<void> {
    if (!copyTrade.id) return;

    const copyPositions = this.copyTradePositions.get(copyTrade.id) || new Map();
    const traderPositionMap = new Map(Object.entries(traderPositions));

    // Check for new positions or position changes
    for (const [symbol, traderPos] of traderPositionMap.entries()) {
      const positionSize = parseFloat(traderPos.position);
      const copyPos = copyPositions.get(symbol);

      // New position opened by trader
      if (!copyPos && positionSize !== 0) {
        await this.simulateOpenTrade(copyTrade, symbol, traderPos);
      }
      // Position closed by trader
      else if (copyPos && positionSize === 0) {
        await this.simulateCloseTrade(copyTrade, symbol, copyPos);
      }
      // Position size changed
      else if (copyPos && Math.abs(positionSize) !== Math.abs(copyPos.size)) {
        await this.simulateModifyTrade(copyTrade, symbol, traderPos, copyPos);
      }
    }

    // Check for positions closed by trader (not in new update)
    for (const [symbol, copyPos] of copyPositions.entries()) {
      if (!traderPositionMap.has(symbol)) {
        await this.simulateCloseTrade(copyTrade, symbol, copyPos);
      }
    }
  }

  /**
   * Simulate opening a new position
   */
  private async simulateOpenTrade(copyTrade: CopyTrade, symbol: string, traderPosition: Position): Promise<void> {
    if (!copyTrade.id) return;

    const traderSize = Math.abs(parseFloat(traderPosition.position));
    const entryPrice = parseFloat(traderPosition.avg_entry_price);
    const side = traderPosition.sign > 0 ? 'LONG' : 'SHORT';

    // Calculate copy trade size
    const copySize = this.calculatePositionSize(
      traderSize,
      copyTrade.amount_usd,
      copyTrade.position_size_method
    );

    // Store position
    const positions = this.copyTradePositions.get(copyTrade.id) || new Map();
    positions.set(symbol, {
      marketSymbol: symbol,
      side,
      size: copySize,
      entryPrice,
      currentValue: copySize * entryPrice
    });
    this.copyTradePositions.set(copyTrade.id, positions);

    // Record simulated trade
    const trade: SimulatedTrade = {
      copy_trade_id: copyTrade.id,
      trade_type: 'open',
      market_symbol: symbol,
      side,
      size: copySize,
      entry_price: entryPrice,
      status: 'simulated',
      original_trader_account: copyTrade.target_account_index
    };

    await SupabaseService.addSimulatedTrade(trade);

    console.log(`[CopyTradeService] Simulated OPEN: ${side} ${copySize} ${symbol} @ ${entryPrice}`);
  }

  /**
   * Simulate closing a position
   */
  private async simulateCloseTrade(copyTrade: CopyTrade, symbol: string, position: ActivePosition): Promise<void> {
    if (!copyTrade.id) return;

    // Get current price from trader's position
    const traderPositions = this.traderPositions.get(copyTrade.target_account_index);
    const traderPos = traderPositions?.get(symbol);
    const exitPrice = traderPos ? parseFloat(traderPos.avg_entry_price) : position.entryPrice;

    // Calculate PnL
    const priceDiff = position.side === 'LONG' 
      ? exitPrice - position.entryPrice 
      : position.entryPrice - exitPrice;
    const pnl = position.size * priceDiff * (copyTrade.leverage || 1);

    // Remove position
    const positions = this.copyTradePositions.get(copyTrade.id);
    positions?.delete(symbol);

    // Record simulated trade
    const trade: SimulatedTrade = {
      copy_trade_id: copyTrade.id,
      trade_type: 'close',
      market_symbol: symbol,
      side: position.side,
      size: position.size,
      entry_price: position.entryPrice,
      exit_price: exitPrice,
      pnl,
      status: 'simulated',
      original_trader_account: copyTrade.target_account_index
    };

    await SupabaseService.addSimulatedTrade(trade);

    console.log(`[CopyTradeService] Simulated CLOSE: ${position.side} ${position.size} ${symbol} @ ${exitPrice} | PnL: ${pnl.toFixed(2)}`);
  }

  /**
   * Simulate modifying a position
   */
  private async simulateModifyTrade(
    copyTrade: CopyTrade, 
    symbol: string, 
    traderPosition: Position, 
    copyPosition: ActivePosition
  ): Promise<void> {
    if (!copyTrade.id) return;

    const newSize = Math.abs(parseFloat(traderPosition.position));
    const copySize = this.calculatePositionSize(
      newSize,
      copyTrade.amount_usd,
      copyTrade.position_size_method
    );

    // Update position
    copyPosition.size = copySize;
    copyPosition.currentValue = copySize * copyPosition.entryPrice;

    // Record simulated trade
    const trade: SimulatedTrade = {
      copy_trade_id: copyTrade.id,
      trade_type: 'modify',
      market_symbol: symbol,
      side: copyPosition.side,
      size: copySize,
      entry_price: copyPosition.entryPrice,
      status: 'simulated',
      original_trader_account: copyTrade.target_account_index
    };

    await SupabaseService.addSimulatedTrade(trade);

    console.log(`[CopyTradeService] Simulated MODIFY: ${copyPosition.side} ${symbol} -> ${copySize}`);
  }

  /**
   * Calculate position size for copy trade
   */
  private calculatePositionSize(
    traderSize: number, 
    userCapital: number, 
    method: string
  ): number {
    switch (method) {
      case 'fixed':
        // Fixed amount in USD worth of the asset
        return traderSize; // Simplified - would need price conversion
      
      case 'percentage':
        // Percentage of user's capital
        return traderSize * 0.1; // 10% of trader size
      
      case 'proportional':
      default:
        // Proportional to trader's position relative to their capital
        // Simplified calculation
        return traderSize * (userCapital / 10000); // Assuming trader has ~10k
    }
  }

  /**
   * Get performance metrics for a copy trade
   */
  async getCopyTradePerformance(copyTradeId: string): Promise<{
    totalTrades: number;
    openPositions: number;
    realizedPnL: number;
    unrealizedPnL: number;
    totalPnL: number;
  }> {
    const trades = await SupabaseService.getSimulatedTrades(copyTradeId);
    const positions = this.copyTradePositions.get(copyTradeId) || new Map();

    const closedTrades = trades.filter(t => t.trade_type === 'close' && t.pnl !== null);
    const realizedPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

    // Calculate unrealized PnL from open positions
    let unrealizedPnL = 0;
    for (const position of positions.values()) {
      // Would need current market price to calculate properly
      // For now, using stored value
      unrealizedPnL += 0; // Placeholder
    }

    return {
      totalTrades: trades.length,
      openPositions: positions.size,
      realizedPnL,
      unrealizedPnL,
      totalPnL: realizedPnL + unrealizedPnL
    };
  }

  /**
   * Get active copy trades
   */
  getActiveCopyTrades(): CopyTrade[] {
    return Array.from(this.activeCopyTrades.values());
  }
}

// Singleton instance
let copyTradeService: CopyTradeService | null = null;

export function getCopyTradeService(): CopyTradeService {
  if (!copyTradeService) {
    copyTradeService = new CopyTradeService();
  }
  return copyTradeService;
}

