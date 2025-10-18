/**
 * Lighter WebSocket Service
 * 
 * Connects to Lighter's WebSocket API for real-time trader tracking
 * Documentation: https://apidocs.lighter.xyz/docs/websocket-reference
 */

import { SupabaseService } from './supabase';

export interface Position {
  market_id: number;
  symbol: string;
  initial_margin_fraction: string;
  open_order_count: number;
  pending_order_count: number;
  position_tied_order_count: number;
  sign: number;
  position: string;
  avg_entry_price: string;
  position_value: string;
  unrealized_pnl: string;
  realized_pnl: string;
  liquidation_price: string;
  total_funding_paid_out?: string;
  margin_mode: number;
  allocated_margin: string;
}

export interface Trade {
  trade_id: number;
  tx_hash: string;
  type: string;
  market_id: number;
  size: string;
  price: string;
  usd_amount: string;
  ask_id: number;
  bid_id: number;
  ask_account_id: number;
  bid_account_id: number;
  is_maker_ask: boolean;
  block_height: number;
  timestamp: number;
}

export interface PositionUpdate {
  channel: string;
  positions: Record<string, Position>;
  type: string;
  account: number;
}

export interface TradeUpdate {
  channel: string;
  trades: Record<string, Trade[]>;
  type: string;
}

type PositionCallback = (update: PositionUpdate) => void;
type TradeCallback = (update: TradeUpdate) => void;
type ConnectionCallback = (connected: boolean) => void;

export class LighterWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 3000;
  private isConnecting = false;
  private shouldReconnect = true;
  private subscriptions = new Set<string>();
  
  private positionCallbacks: PositionCallback[] = [];
  private tradeCallbacks: TradeCallback[] = [];
  private connectionCallbacks: ConnectionCallback[] = [];
  
  private readonly WS_URL = 'wss://mainnet.zklighter.elliot.ai/stream';
  
  constructor() {
    this.connect();
  }

  /**
   * Establish WebSocket connection
   */
  connect(): void {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;
    console.log('[LighterWS] Connecting to', this.WS_URL);

    try {
      this.ws = new WebSocket(this.WS_URL);

      this.ws.onopen = () => {
        console.log('[LighterWS] Connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.notifyConnection(true);
        
        // Re-subscribe to all previous subscriptions
        this.subscriptions.forEach(channel => {
          this.sendSubscribe(channel);
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('[LighterWS] Failed to parse message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('[LighterWS] Error:', error);
      };

      this.ws.onclose = () => {
        console.log('[LighterWS] Disconnected');
        this.isConnecting = false;
        this.ws = null;
        this.notifyConnection(false);

        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts);
          console.log(`[LighterWS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts + 1})`);
          this.reconnectAttempts++;
          setTimeout(() => this.connect(), delay);
        }
      };
    } catch (error) {
      console.error('[LighterWS] Connection failed:', error);
      this.isConnecting = false;
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    this.shouldReconnect = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Subscribe to a trader's positions
   */
  subscribeTraderPositions(accountIndex: number): void {
    const channel = `account_all_positions/${accountIndex}`;
    
    // Prevent duplicate subscriptions
    if (this.subscriptions.has(channel)) {
      return;
    }
    
    this.subscriptions.add(channel);
    this.sendSubscribe(channel);
  }

  /**
   * Subscribe to a trader's trades
   */
  subscribeTraderTrades(accountIndex: number): void {
    const channel = `account_all_trades/${accountIndex}`;
    
    // Prevent duplicate subscriptions
    if (this.subscriptions.has(channel)) {
      return;
    }
    
    this.subscriptions.add(channel);
    this.sendSubscribe(channel);
  }

  /**
   * Unsubscribe from a trader
   */
  unsubscribeTrader(accountIndex: number): void {
    const positionsChannel = `account_all_positions/${accountIndex}`;
    const tradesChannel = `account_all_trades/${accountIndex}`;
    
    this.subscriptions.delete(positionsChannel);
    this.subscriptions.delete(tradesChannel);
    
    this.sendUnsubscribe(positionsChannel);
    this.sendUnsubscribe(tradesChannel);
  }

  /**
   * Send subscribe message
   */
  private sendSubscribe(channel: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({
        type: 'subscribe',
        channel: channel
      });
      this.ws.send(message);
      console.log('[LighterWS] Subscribed to', channel);
    }
  }

  /**
   * Send unsubscribe message
   */
  private sendUnsubscribe(channel: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({
        type: 'unsubscribe',
        channel: channel
      });
      this.ws.send(message);
      console.log('[LighterWS] Unsubscribed from', channel);
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(data: any): void {
    if (!data.type || !data.channel) {
      return;
    }

    // Position updates
    if (data.type === 'update/account_all_positions' || data.type === 'subscribed/account_all_positions') {
      this.positionCallbacks.forEach(callback => callback(data));
      
      // Store position update in database
      if (data.account) {
        this.updateTraderInDatabase(data.account, data.positions);
      }
    }

    // Trade updates
    if (data.type === 'update/account_all_trades' || data.type === 'subscribed/account_all_trades') {
      this.tradeCallbacks.forEach(callback => callback(data));
    }
  }

  /**
   * Update trader data in Supabase based on WebSocket position update
   */
  private async updateTraderInDatabase(accountIndex: number, positions: Record<string, Position>): Promise<void> {
    try {
      const trader = await SupabaseService.getTraderByAccountIndex(accountIndex);
      if (!trader) {
        return;
      }

      // Calculate totals from positions
      let totalUnrealizedPnl = 0;
      let openPositionsCount = 0;
      let longValue = 0;
      let shortValue = 0;
      let mainPosition: any = null;
      let largestPositionValue = 0;

      Object.values(positions).forEach(pos => {
        const pnl = parseFloat(pos.unrealized_pnl);
        const value = parseFloat(pos.position_value);
        
        totalUnrealizedPnl += pnl;
        
        if (parseFloat(pos.position) !== 0) {
          openPositionsCount++;
          
          if (pos.sign > 0) {
            longValue += value;
          } else if (pos.sign < 0) {
            shortValue += value;
          }
          
          // Track largest position as main position
          if (Math.abs(value) > largestPositionValue) {
            largestPositionValue = Math.abs(value);
            mainPosition = {
              symbol: pos.symbol,
              side: pos.sign > 0 ? 'LONG' : 'SHORT',
              size: parseFloat(pos.position),
              value: value
            };
          }
        }
      });

      // Calculate direction bias
      const totalValue = longValue + Math.abs(shortValue);
      const directionBias = totalValue > 0 ? (longValue / totalValue) * 100 : 0;

      // Update trader
      await SupabaseService.upsertTrader({
        ...trader,
        unrealized_pnl: totalUnrealizedPnl,
        open_positions_count: openPositionsCount,
        direction_bias: directionBias,
        long_position_value: longValue,
        short_position_value: shortValue,
        main_position: mainPosition,
        last_updated: new Date().toISOString()
      });
    } catch (error) {
      console.error('[LighterWS] Failed to update trader in database:', error);
    }
  }

  /**
   * Register callback for position updates
   */
  onPositionUpdate(callback: PositionCallback): () => void {
    this.positionCallbacks.push(callback);
    // Return unsubscribe function
    return () => {
      const index = this.positionCallbacks.indexOf(callback);
      if (index > -1) {
        this.positionCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Register callback for trade updates
   */
  onTradeUpdate(callback: TradeCallback): () => void {
    this.tradeCallbacks.push(callback);
    // Return unsubscribe function
    return () => {
      const index = this.tradeCallbacks.indexOf(callback);
      if (index > -1) {
        this.tradeCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Register callback for connection status changes
   */
  onConnectionChange(callback: ConnectionCallback): () => void {
    this.connectionCallbacks.push(callback);
    // Immediately call with current status
    callback(this.isConnected());
    // Return unsubscribe function
    return () => {
      const index = this.connectionCallbacks.indexOf(callback);
      if (index > -1) {
        this.connectionCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Notify all connection callbacks
   */
  private notifyConnection(connected: boolean): void {
    this.connectionCallbacks.forEach(callback => callback(connected));
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Get active subscriptions
   */
  getSubscriptions(): Set<string> {
    return new Set(this.subscriptions);
  }
}

// Singleton instance
let lighterWS: LighterWebSocket | null = null;

export function getLighterWebSocket(): LighterWebSocket {
  if (!lighterWS) {
    lighterWS = new LighterWebSocket();
  }
  return lighterWS;
}

