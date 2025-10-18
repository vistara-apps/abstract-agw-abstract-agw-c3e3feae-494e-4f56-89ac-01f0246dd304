'use client';

import { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/solid';
import { SupabaseService, type TraderRecord } from '@/lib/supabase';
import { useWebSocket } from '@/app/websocketProvider';
import { type Position, type PositionUpdate } from '@/lib/lighterWebSocket';
import { fetchAccountPositions } from '@/lib/api';

interface TraderDetailModalProps {
  trader: TraderRecord;
  isOpen: boolean;
  onClose: () => void;
  onCopyClick: () => void;
}

export function TraderDetailModal({ trader, isOpen, onClose, onCopyClick }: TraderDetailModalProps) {
  const { ws } = useWebSocket();
  const [positions, setPositions] = useState<Record<string, Position>>({});
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'db' | 'websocket' | 'api'>('db');

  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    let wsUnsubscribe: (() => void) | null = null;

    const loadPositions = async () => {
      // Subscribe to WebSocket if available
      if (ws) {
        ws.subscribeTraderPositions(trader.account_index);

        wsUnsubscribe = ws.onPositionUpdate((update: PositionUpdate) => {
          if (update.account === trader.account_index && mounted) {
            console.log('[TraderDetailModal] Received WebSocket data for', trader.account_index, update.positions);
            setPositions(update.positions);
            setDataSource('websocket');
            setLoading(false);
          }
        });
      }

      // Wait 2 seconds for WebSocket data
      await new Promise(resolve => setTimeout(resolve, 2000));

      // If no WebSocket data and trader has positions, try REST API
      if (mounted && Object.keys(positions).length === 0 && trader.open_positions_count > 0) {
        console.log('[TraderDetailModal] No WebSocket data, fetching from API for', trader.account_index);
        const apiData = await fetchAccountPositions(trader.account_index);
        
        if (apiData && apiData.positions && Object.keys(apiData.positions).length > 0 && mounted) {
          console.log('[TraderDetailModal] Received API data with', Object.keys(apiData.positions).length, 'positions for', trader.account_index);
          setPositions(apiData.positions);
          setDataSource('api');
        } else if (mounted) {
          console.log('[TraderDetailModal] API returned no positions for', trader.account_index);
        }
      }

      if (mounted) {
        setLoading(false);
      }
    };

    loadPositions();

    return () => {
      mounted = false;
      if (wsUnsubscribe) {
        wsUnsubscribe();
      }
    };
  }, [isOpen, ws, trader.account_index, trader.open_positions_count]);

  if (!isOpen) return null;

  const positionArray = Object.values(positions);
  const openPositions = positionArray.filter(p => parseFloat(p.position) !== 0);
  
  // Use real-time data if available, otherwise use DB data
  const totalPositionValue = openPositions.length > 0 
    ? openPositions.reduce((sum, p) => sum + parseFloat(p.position_value), 0)
    : (trader.long_position_value + Math.abs(trader.short_position_value));
  
  const totalUnrealizedPnl = openPositions.length > 0
    ? openPositions.reduce((sum, p) => sum + parseFloat(p.unrealized_pnl), 0)
    : trader.unrealized_pnl;
  
  const totalRealizedPnl = openPositions.reduce((sum, p) => sum + parseFloat(p.realized_pnl || '0'), 0);
  
  // Use DB count if no real-time data
  const displayPositionCount = openPositions.length > 0 ? openPositions.length : trader.open_positions_count;

  return (
    <div className="fixed inset-0 z-50 bg-[var(--black)] bg-opacity-95 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-6xl my-8">
          <div className="terminal-card">
          {/* Header */}
          <div className="terminal-header">
            <span className="terminal-prompt">$</span>
            <span>./trader-details --account={trader.account_index} --realtime</span>
            <button
              onClick={onClose}
              className="ml-auto text-[var(--text-secondary)] hover:text-[var(--red-primary)] transition-colors"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="terminal-body space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto scroll-smooth">
            {/* Trader Overview */}
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-3">
                // TRADER PROFILE
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="data-ticker">
                  <div className="ticker-label">ACCOUNT_ID</div>
                  <div className="ticker-value text-sm">{trader.account_index}</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">TOTAL_BALANCE</div>
                  <div className="ticker-value text-sm">${trader.total_asset_value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">UNREALIZED_PNL</div>
                  <div className={`ticker-value text-sm ${trader.unrealized_pnl >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}`}>
                    {trader.unrealized_pnl >= 0 ? '+' : ''}{trader.unrealized_pnl.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">DIRECTION_BIAS</div>
                  <div className={`ticker-value text-sm ${
                    trader.direction_bias > 60 ? 'text-[var(--positive)]' : 
                    trader.direction_bias < 40 ? 'text-[var(--negative)]' : 
                    'text-[var(--text-secondary)]'
                  }`}>
                    {trader.direction_bias.toFixed(1)}% LONG
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1 text-xs text-[var(--text-secondary)]">
                <div>// WALLET: {trader.l1_address}</div>
                <div>// COLLATERAL: ${trader.collateral.toLocaleString()}</div>
                <div>// AVAILABLE: ${trader.available_balance.toLocaleString()}</div>
                <div>// TOTAL_ORDERS: {trader.total_order_count}</div>
              </div>
            </div>

            {/* Position Summary */}
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-3 flex items-center justify-between">
                <span>// POSITION SUMMARY</span>
                <span className={`text-xs ${
                  dataSource === 'websocket' ? 'text-[var(--green-primary)]' :
                  dataSource === 'api' ? 'text-[var(--yellow-primary)]' :
                  'text-[var(--text-tertiary)]'
                }`}>
                  [{dataSource === 'websocket' ? 'LIVE WS' : dataSource === 'api' ? 'API DATA' : 'DB DATA'}]
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="data-ticker">
                  <div className="ticker-label">OPEN_POSITIONS</div>
                  <div className="ticker-value">{displayPositionCount}</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">TOTAL_VALUE</div>
                  <div className="ticker-value">${totalPositionValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">UNREALIZED_PNL</div>
                  <div className={`ticker-value ${totalUnrealizedPnl >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}`}>
                    {totalUnrealizedPnl >= 0 ? '+' : ''}{totalUnrealizedPnl.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            </div>

            {/* Open Positions */}
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-3 flex items-center justify-between">
                <span>// OPEN POSITIONS [{displayPositionCount}]</span>
                {openPositions.length > 0 && (
                  <span className={`text-xs ${
                    dataSource === 'websocket' ? 'text-[var(--green-primary)]' :
                    dataSource === 'api' ? 'text-[var(--yellow-primary)]' :
                    'text-[var(--text-tertiary)]'
                  }`}>
                    [{dataSource === 'websocket' ? 'LIVE DATA' : dataSource === 'api' ? 'API DATA' : 'LOADING'}]
                  </span>
                )}
              </div>

              {loading ? (
                <div className="text-center py-8 text-[var(--text-secondary)]">
                  <div className="typing-text">Loading real-time positions...</div>
                </div>
              ) : openPositions.length === 0 && displayPositionCount > 0 ? (
                <div className="terminal-card bg-[var(--yellow-dim)] border-[var(--yellow-primary)]">
                  <div className="terminal-body text-center py-8 text-[var(--text-secondary)] text-xs space-y-2">
                    <div className="text-[var(--yellow-primary)]">// LOADING POSITION DETAILS</div>
                    <div className="text-[var(--text-tertiary)]">
                      Database shows {displayPositionCount} open position{displayPositionCount > 1 ? 's' : ''}.
                      <br/>Fetching detailed position data from Lighter API...
                    </div>
                    <div className="typing-text mt-2">Please wait...</div>
                  </div>
                </div>
              ) : openPositions.length === 0 ? (
                <div className="terminal-card bg-[var(--near-black)] border-[var(--medium-gray)]">
                  <div className="terminal-body text-center py-8 text-[var(--text-secondary)] text-xs space-y-2">
                    <div>// NO OPEN POSITIONS</div>
                    <div className="text-[var(--text-tertiary)]">
                      This trader has no active positions at the moment.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {openPositions.map((position) => {
                    const size = parseFloat(position.position);
                    const isLong = position.sign > 0;
                    const pnl = parseFloat(position.unrealized_pnl);
                    const isProfitable = pnl >= 0;

                    return (
                      <div 
                        key={position.market_id}
                        className="terminal-card bg-[var(--near-black)] border-[var(--medium-gray)]"
                      >
                        <div className="terminal-body">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <span className="text-lg font-bold text-[var(--text-primary)]">
                                {position.symbol}
                              </span>
                              <span className={`px-2 py-1 text-xs font-bold ${
                                isLong 
                                  ? 'text-[var(--positive)] bg-[var(--green-dim)]' 
                                  : 'text-[var(--negative)] bg-[var(--red-dim)]'
                              }`}>
                                {isLong ? 'LONG' : 'SHORT'}
                              </span>
                              <span className="text-xs text-[var(--text-secondary)]">
                                Market #{position.market_id}
                              </span>
                            </div>
                            <div className={`text-lg font-bold ${isProfitable ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}`}>
                              {isProfitable ? '+' : ''}{pnl.toFixed(2)} USD
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div>
                              <div className="text-[var(--text-tertiary)] mb-1">Position Size</div>
                              <div className="text-[var(--text-primary)] font-mono">
                                {Math.abs(size).toFixed(4)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[var(--text-tertiary)] mb-1">Entry Price</div>
                              <div className="text-[var(--text-primary)] font-mono">
                                ${parseFloat(position.avg_entry_price).toFixed(4)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[var(--text-tertiary)] mb-1">Position Value</div>
                              <div className="text-[var(--text-primary)] font-mono">
                                ${parseFloat(position.position_value).toFixed(2)}
                              </div>
                            </div>
                            <div>
                              <div className="text-[var(--text-tertiary)] mb-1">Margin</div>
                              <div className="text-[var(--text-primary)] font-mono">
                                {position.initial_margin_fraction}%
                              </div>
                            </div>
                          </div>

                          {position.liquidation_price && parseFloat(position.liquidation_price) > 0 && (
                            <div className="mt-3 pt-3 border-t border-[var(--dark-gray)] flex items-center justify-between text-xs">
                              <div>
                                <span className="text-[var(--text-tertiary)]">Liquidation Price: </span>
                                <span className="text-[var(--red-primary)] font-mono">
                                  ${parseFloat(position.liquidation_price).toFixed(4)}
                                </span>
                              </div>
                              <div>
                                <span className="text-[var(--text-tertiary)]">Margin Mode: </span>
                                <span className="text-[var(--text-primary)]">
                                  {position.margin_mode === 0 ? 'CROSS' : 'ISOLATED'}
                                </span>
                              </div>
                            </div>
                          )}

                          {(position.open_order_count > 0 || position.pending_order_count > 0) && (
                            <div className="mt-2 text-xs text-[var(--text-secondary)]">
                              <span>Open Orders: {position.open_order_count} | </span>
                              <span>Pending: {position.pending_order_count}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Debug Info */}
            <div className="text-xs text-[var(--text-tertiary)] space-y-1">
              <div>// DEBUG INFO</div>
              <div>Data Source: {dataSource.toUpperCase()}</div>
              <div>WebSocket: {ws ? 'Connected' : 'Disconnected'}</div>
              <div>Real-time Positions: {Object.keys(positions).length}</div>
              <div>DB Positions: {trader.open_positions_count}</div>
              {dataSource === 'db' && trader.open_positions_count > 0 && !loading && (
                <div className="text-[var(--yellow-primary)] mt-2">
                  → Showing DB data. Live data: {openPositions.length > 0 ? 'Loaded' : 'Waiting...'}
                </div>
              )}
              {dataSource === 'api' && (
                <div className="text-[var(--yellow-primary)] mt-2">
                  → Using REST API fallback (WebSocket unavailable)
                </div>
              )}
              {dataSource === 'websocket' && (
                <div className="text-[var(--green-primary)] mt-2">
                  → Live real-time data via WebSocket
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4 border-t border-[var(--medium-gray)]">
              <button
                onClick={onCopyClick}
                className="flex-1 command-input justify-center text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>./copy-trader --start</span>
              </button>
              <button
                onClick={onClose}
                className="flex-1 command-input justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>./close</span>
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

