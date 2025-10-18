'use client';

import { useState, useEffect } from 'react';
import { SupabaseService, type CopyTrade, type SimulatedTrade } from '@/lib/supabase';
import { getCopyTradeService } from '@/lib/copyTradeService';
import { PlayIcon, PauseIcon, XMarkIcon } from '@heroicons/react/24/solid';

export function ActiveCopyTrades() {
  const [copyTrades, setCopyTrades] = useState<CopyTrade[]>([]);
  const [tradeHistory, setTradeHistory] = useState<Map<string, SimulatedTrade[]>>(new Map());
  const [pnlMap, setPnlMap] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [expandedTrade, setExpandedTrade] = useState<string | null>(null);

  useEffect(() => {
    loadCopyTrades();
    // Refresh every 10 seconds
    const interval = setInterval(loadCopyTrades, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadCopyTrades = async () => {
    try {
      setLoading(true);
      // For demo, using a placeholder address
      const trades = await SupabaseService.getCopyTrades('user_wallet_address');
      setCopyTrades(trades);

      // Load trade history and PnL for each copy trade
      const newPnlMap = new Map<string, number>();
      const newTradeHistory = new Map<string, SimulatedTrade[]>();

      for (const trade of trades) {
        if (trade.id) {
          const pnl = await SupabaseService.getCopyTradePnL(trade.id);
          newPnlMap.set(trade.id, pnl);

          const history = await SupabaseService.getSimulatedTrades(trade.id, 10);
          newTradeHistory.set(trade.id, history);
        }
      }

      setPnlMap(newPnlMap);
      setTradeHistory(newTradeHistory);
    } catch (error) {
      console.error('Failed to load copy trades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async (id: string) => {
    const copyTradeService = getCopyTradeService();
    await copyTradeService.pauseCopyTrade(id);
    await loadCopyTrades();
  };

  const handleResume = async (id: string) => {
    const copyTradeService = getCopyTradeService();
    await copyTradeService.resumeCopyTrade(id);
    await loadCopyTrades();
  };

  const handleClose = async (id: string) => {
    const copyTradeService = getCopyTradeService();
    await copyTradeService.closeCopyTrade(id);
    await loadCopyTrades();
  };

  if (loading && copyTrades.length === 0) {
    return (
      <div className="terminal-card">
        <div className="terminal-header">
          <span className="terminal-prompt">$</span>
          <span>./active-copy-trades --list</span>
        </div>
        <div className="terminal-body">
          <div className="typing-text">Loading active copy trades...</div>
        </div>
      </div>
    );
  }

  if (copyTrades.length === 0) {
    return (
      <div className="terminal-card">
        <div className="terminal-header">
          <span className="terminal-prompt">$</span>
          <span>./active-copy-trades --list</span>
        </div>
        <div className="terminal-body text-center text-[var(--text-secondary)] py-8">
          <div className="text-xs">
            // NO ACTIVE COPY TRADES<br />
            // START COPYING A TRADER FROM THE LEADERBOARD
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {copyTrades.map((trade) => {
        if (!trade.id) return null;
        
        const pnl = pnlMap.get(trade.id) || 0;
        const history = tradeHistory.get(trade.id) || [];
        const isExpanded = expandedTrade === trade.id;
        const isProfitable = pnl >= 0;

        return (
          <div key={trade.id} className="terminal-card">
            <div className="terminal-header cursor-pointer" onClick={() => setExpandedTrade(isExpanded ? null : trade.id)}>
              <span className="terminal-prompt">$</span>
              <span>./copy-trade --id={trade.id.slice(0, 8)} --status={trade.status}</span>
              <div className="ml-auto flex items-center space-x-3">
                <div className={`text-xs font-bold ${isProfitable ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}`}>
                  {isProfitable ? '+' : ''}{pnl.toFixed(2)} USD
                </div>
                <div className={`status-badge ${
                  trade.status === 'active' ? '' : 
                  trade.status === 'paused' ? 'bg-[var(--yellow-dim)]' : 'bg-[var(--red-dim)]'
                }`}>
                  <div className={`status-dot ${
                    trade.status === 'active' ? 'active' : ''
                  }`}></div>
                  <span>{trade.status.toUpperCase()}</span>
                </div>
              </div>
            </div>

            <div className="terminal-body">
              {/* Summary Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="data-ticker">
                  <div className="ticker-label">TARGET_TRADER</div>
                  <div className="ticker-value text-sm">#{trade.target_account_index}</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">CAPITAL_ALLOCATED</div>
                  <div className="ticker-value text-sm">${trade.amount_usd.toLocaleString()}</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">LEVERAGE</div>
                  <div className="ticker-value text-sm">{trade.leverage}x</div>
                </div>
                <div className="data-ticker">
                  <div className="ticker-label">TOTAL_TRADES</div>
                  <div className="ticker-value text-sm">{history.length}</div>
                </div>
              </div>

              {/* Config Details */}
              <div className="text-xs text-[var(--text-secondary)] space-y-1">
                <div>// AUTO_MIRROR: {trade.auto_mirror ? 'ENABLED' : 'DISABLED'}</div>
                <div>// POSITION_SIZE: {trade.position_size_method.toUpperCase()}</div>
                {trade.stop_loss_percent && <div>// STOP_LOSS: {trade.stop_loss_percent}%</div>}
                {trade.take_profit_percent && <div>// TAKE_PROFIT: {trade.take_profit_percent}%</div>}
                <div>// STARTED: {new Date(trade.start_time!).toLocaleString()}</div>
              </div>

              {/* Trade History */}
              {isExpanded && history.length > 0 && (
                <div className="mt-4 space-y-2">
                  <div className="text-[var(--text-secondary)] text-xs">// RECENT_TRADES</div>
                  <div className="space-y-1">
                    {history.map((simTrade, idx) => (
                      <div 
                        key={simTrade.id || idx}
                        className="text-xs font-mono flex items-center justify-between p-2 bg-[var(--near-black)] border border-[var(--dark-gray)]"
                      >
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-0.5 ${
                            simTrade.trade_type === 'open' ? 'text-[var(--green-primary)] bg-[var(--green-dim)]' :
                            simTrade.trade_type === 'close' ? 'text-[var(--red-primary)] bg-[var(--red-dim)]' :
                            'text-[var(--text-secondary)] bg-[var(--dark-gray)]'
                          }`}>
                            {simTrade.trade_type.toUpperCase()}
                          </span>
                          <span className={`${
                            simTrade.side === 'LONG' ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                          }`}>
                            {simTrade.side}
                          </span>
                          <span className="text-[var(--text-primary)]">{simTrade.market_symbol}</span>
                          <span className="text-[var(--text-secondary)]">{simTrade.size.toFixed(4)}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          {simTrade.entry_price && (
                            <span className="text-[var(--text-secondary)]">
                              @{simTrade.entry_price.toFixed(2)}
                            </span>
                          )}
                          {simTrade.pnl !== null && simTrade.pnl !== undefined && (
                            <span className={`font-bold ${simTrade.pnl >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}`}>
                              {simTrade.pnl >= 0 ? '+' : ''}{simTrade.pnl.toFixed(2)}
                            </span>
                          )}
                          <span className="text-[var(--text-tertiary)]">
                            {new Date(simTrade.timestamp!).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-2 mt-4">
                {trade.status === 'active' ? (
                  <button
                    onClick={() => handlePause(trade.id!)}
                    className="flex items-center space-x-2 text-[var(--yellow-primary)] hover:text-[var(--text-primary)] transition-colors text-xs px-3 py-2 border border-[var(--medium-gray)] hover:border-[var(--yellow-primary)]"
                  >
                    <PauseIcon className="w-3 h-3" />
                    <span>PAUSE</span>
                  </button>
                ) : trade.status === 'paused' ? (
                  <button
                    onClick={() => handleResume(trade.id!)}
                    className="flex items-center space-x-2 text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors text-xs px-3 py-2 border border-[var(--medium-gray)] hover:border-[var(--green-primary)]"
                  >
                    <PlayIcon className="w-3 h-3" />
                    <span>RESUME</span>
                  </button>
                ) : null}
                
                {trade.status !== 'closed' && (
                  <button
                    onClick={() => handleClose(trade.id!)}
                    className="flex items-center space-x-2 text-[var(--red-primary)] hover:text-[var(--text-primary)] transition-colors text-xs px-3 py-2 border border-[var(--medium-gray)] hover:border-[var(--red-primary)]"
                  >
                    <XMarkIcon className="w-3 h-3" />
                    <span>CLOSE</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

