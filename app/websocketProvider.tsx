'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getLighterWebSocket, LighterWebSocket } from '@/lib/lighterWebSocket';
import { SupabaseService } from '@/lib/supabase';

interface WebSocketContextType {
  ws: LighterWebSocket | null;
  isConnected: boolean;
  subscribeTrader: (accountIndex: number) => void;
  unsubscribeTrader: (accountIndex: number) => void;
}

const WebSocketContext = createContext<WebSocketContextType>({
  ws: null,
  isConnected: false,
  subscribeTrader: () => {},
  unsubscribeTrader: () => {}
});

export function useWebSocket() {
  return useContext(WebSocketContext);
}

interface WebSocketProviderProps {
  children: ReactNode;
}

export function WebSocketProvider({ children }: WebSocketProviderProps) {
  const [ws, setWs] = useState<LighterWebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [hasLoadedTraders, setHasLoadedTraders] = useState(false);

  useEffect(() => {
    // Initialize WebSocket connection
    const websocket = getLighterWebSocket();
    setWs(websocket);

    // Listen for connection status changes
    const unsubscribe = websocket.onConnectionChange((connected) => {
      setIsConnected(connected);
      console.log(`[WebSocketProvider] Connection status: ${connected ? 'Connected' : 'Disconnected'}`);
    });

    // Load and subscribe to tracked traders ONLY ONCE
    if (!hasLoadedTraders) {
      loadTrackedTraders(websocket);
      setHasLoadedTraders(true);
    }

    return () => {
      unsubscribe();
    };
  }, [hasLoadedTraders]);

  const loadTrackedTraders = async (websocket: LighterWebSocket) => {
    try {
      // Get all traders from database
      const traders = await SupabaseService.getTraders(200);
      
      console.log(`[WebSocketProvider] Loading ${traders.length} traders for real-time tracking`);

      // Subscribe in batches with rate limiting to avoid overwhelming the WebSocket
      const batchSize = 10;
      const delayBetweenBatches = 1000; // 1 second between batches
      
      for (let i = 0; i < traders.length; i += batchSize) {
        const batch = traders.slice(i, i + batchSize);
        
        // Subscribe to batch
        batch.forEach(trader => {
          websocket.subscribeTraderPositions(trader.account_index);
        });
        
        console.log(`[WebSocketProvider] Subscribed to batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(traders.length / batchSize)}`);
        
        // Wait before next batch (except for last batch)
        if (i + batchSize < traders.length) {
          await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
        }
      }

      console.log(`[WebSocketProvider] Subscribed to ${traders.length} traders`);
    } catch (error) {
      console.error('[WebSocketProvider] Failed to load tracked traders:', error);
    }
  };

  const subscribeTrader = (accountIndex: number) => {
    if (ws) {
      ws.subscribeTraderPositions(accountIndex);
      ws.subscribeTraderTrades(accountIndex);
    }
  };

  const unsubscribeTrader = (accountIndex: number) => {
    if (ws) {
      ws.unsubscribeTrader(accountIndex);
    }
  };

  return (
    <WebSocketContext.Provider value={{ ws, isConnected, subscribeTrader, unsubscribeTrader }}>
      {children}
    </WebSocketContext.Provider>
  );
}

