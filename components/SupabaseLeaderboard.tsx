'use client';

import { useState, useEffect } from 'react';
import { DataImportService } from '@/lib/dataImportService';
import { SupabaseService, type TraderRecord } from '@/lib/supabase';
import { formatUSD, formatPnL, getDirectionBiasText } from '@/lib/api';
import { DocumentDuplicateIcon, ArrowPathIcon, CloudArrowUpIcon } from '@heroicons/react/24/solid';
import { TerminalCopyModal } from './TerminalCopyModal';
import { TraderDetailModal } from './TraderDetailModal';
import { useWebSocket } from '@/app/websocketProvider';

export function SupabaseLeaderboard() {
  const { isConnected } = useWebSocket();
  const [traders, setTraders] = useState<TraderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [sortBy, setSortBy] = useState<'total_asset_value' | 'unrealized_pnl' | 'open_positions_count'>('total_asset_value');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTrader, setSelectedTrader] = useState<any>(null);
  const [detailTrader, setDetailTrader] = useState<TraderRecord | null>(null);
  const [importStatus, setImportStatus] = useState<string>('');
  const [updatedTraders, setUpdatedTraders] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadData();
    // Only update clock, not data (WebSocket handles data updates)
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [sortBy]);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await DataImportService.getSupabaseTraders(sortBy, 100);
      setTraders(data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncWithLighterAPI = async () => {
    try {
      setSyncing(true);
      setImportStatus('Connecting to Lighter API...');
      
      const result = await DataImportService.importFromLighterAPI();
      
      if (result.success) {
        setImportStatus(`Successfully imported ${result.imported} traders`);
        await loadData(); // Refresh the display
      } else {
        setImportStatus(`Import failed: ${result.errors.join(', ')}`);
      }
      
      setTimeout(() => setImportStatus(''), 5000);
    } catch (error) {
      console.error('Sync failed:', error);
      setImportStatus('Sync failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setSyncing(false);
    }
  };

  const importLocalJSON = async () => {
    try {
      setSyncing(true);
      setImportStatus('Reading local JSON data...');
      
      // For demo purposes, we'll use the local data from our localApi
      const { default: LOCAL_LEADERBOARD_DATA } = await import('@/lib/lighter-leaderboard.json');
      const result = await DataImportService.importFromJSON(LOCAL_LEADERBOARD_DATA);
      
      if (result.success) {
        setImportStatus(`Successfully imported ${result.imported} traders from local JSON`);
        await loadData(); // Refresh the display
      } else {
        setImportStatus(`Import failed: ${result.errors.join(', ')}`);
      }
      
      setTimeout(() => setImportStatus(''), 5000);
    } catch (error) {
      console.error('JSON import failed:', error);
      setImportStatus('JSON import failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setSyncing(false);
    }
  };

  const filteredTraders = traders.filter(trader => 
    trader.l1_address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    trader.account_index.toString().includes(searchQuery)
  );

  const stats = {
    totalTraders: traders.length,
    profitableTraders: traders.filter(t => t.unrealized_pnl > 0).length,
    avgBalance: traders.length > 0 ? traders.reduce((sum, t) => sum + t.total_asset_value, 0) / traders.length : 0,
    longBias: traders.length > 0 ? Math.round((traders.filter(t => t.direction_bias > 50).length / traders.length) * 100) : 0
  };

  const copyAddress = (address: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(address);
  };

  const handleCopyTrade = (trader: TraderRecord) => {
    // Convert TraderRecord to the format expected by the modal
    const modalTrader = {
      rank: trader.rank || 0,
      accountIndex: trader.account_index,
      l1Address: trader.l1_address,
      name: trader.name || '',
      totalAssetValue: trader.total_asset_value,
      collateral: trader.collateral,
      availableBalance: trader.available_balance,
      unrealizedPnl: trader.unrealized_pnl,
      totalOrderCount: trader.total_order_count,
      openPositionsCount: trader.open_positions_count,
      lastUpdated: trader.last_updated,
      mainPosition: trader.main_position,
      directionBias: trader.direction_bias,
      longPositionValue: trader.long_position_value,
      shortPositionValue: trader.short_position_value
    };
    setSelectedTrader(modalTrader);
  };

  const handleCopyConfirm = (copyTradeId: string) => {
    console.log(`Created copy trade ${copyTradeId} for trader ${selectedTrader?.accountIndex}`);
    setImportStatus(`Successfully created copy trade ${copyTradeId.slice(0, 8)}`);
    setSelectedTrader(null);
    setTimeout(() => setImportStatus(''), 5000);
  };

  return (
    <div className="min-h-screen bg-[var(--black)] text-[var(--text-primary)] relative">
      {/* Matrix Background */}
      <div className="matrix-bg"></div>
      <div className="scan-line"></div>

      {/* Terminal Header */}
      <div className="terminal-card m-4 mb-6">
        <div className="terminal-header">
          <span className="terminal-prompt">$</span>
          <span>./supabase-leaderboard --live --sync</span>
          <div className="ml-auto flex items-center space-x-4 text-xs">
            <span className="text-[var(--text-secondary)]">
              {currentTime.toLocaleTimeString()} UTC
            </span>
            {isConnected && (
              <div className="status-badge bg-[var(--green-dim)]">
                <div className="status-dot active"></div>
                <span>LIVE WS</span>
              </div>
            )}
            <div className="status-badge">
              <div className="status-dot active"></div>
              <span>DB CONNECTED</span>
            </div>
          </div>
        </div>
        <div className="terminal-body">
          <div className="text-xs text-[var(--text-secondary)] mb-4">
            // SUPABASE ENHANCED TRADER LEADERBOARD
            <br />
            // REAL-TIME DATABASE SYNC WITH LIGHTER API
            <br />
            // DISPLAYING {filteredTraders.length} TRACKED TRADERS
          </div>
          
          {/* Import Controls */}
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={syncWithLighterAPI}
              disabled={syncing}
              className="flex items-center space-x-2 text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors text-xs"
            >
              {syncing ? (
                <ArrowPathIcon className="w-3 h-3 animate-spin" />
              ) : (
                <CloudArrowUpIcon className="w-3 h-3" />
              )}
              <span>SYNC_LIGHTER_API</span>
            </button>
            
            <button
              onClick={importLocalJSON}
              disabled={syncing}
              className="flex items-center space-x-2 text-[var(--text-secondary)] hover:text-[var(--green-primary)] transition-colors text-xs"
            >
              <DocumentDuplicateIcon className="w-3 h-3" />
              <span>IMPORT_LOCAL_JSON</span>
            </button>
            
            <button
              onClick={loadData}
              disabled={loading}
              className="text-[var(--text-secondary)] hover:text-[var(--green-primary)] transition-colors text-xs"
            >
              REFRESH_DB
            </button>
          </div>

          {/* Import Status */}
          {importStatus && (
            <div className="text-xs text-[var(--green-primary)] mb-2">
              // {importStatus}
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="metrics-grid m-4 mb-6">
        <div className="metric-cell">
          <div className="metric-label">TOTAL_TRADERS</div>
          <div className="metric-value">{stats.totalTraders.toLocaleString()}</div>
          <div className="metric-description">Active in database</div>
        </div>
        <div className="metric-cell">
          <div className="metric-label">PROFITABLE_RATIO</div>
          <div className="metric-value" style={{ color: stats.profitableTraders > stats.totalTraders / 2 ? 'var(--positive)' : 'var(--negative)' }}>
            {stats.totalTraders > 0 ? ((stats.profitableTraders / stats.totalTraders) * 100).toFixed(1) : 0}%
          </div>
          <div className="metric-description">{stats.profitableTraders} profitable traders</div>
        </div>
        <div className="metric-cell">
          <div className="metric-label">AVG_BALANCE</div>
          <div className="metric-value">${stats.avgBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div className="metric-description">Mean account value</div>
        </div>
        <div className="metric-cell">
          <div className="metric-label">MARKET_BIAS</div>
          <div className="metric-value" style={{ color: stats.longBias > 50 ? 'var(--positive)' : 'var(--negative)' }}>
            {stats.longBias}% LONG
          </div>
          <div className="metric-description">{100 - stats.longBias}% short positions</div>
        </div>
      </div>

      {/* Command Interface */}
      <div className="m-4 mb-6 space-y-4">
        <div className="command-input">
          <span className="terminal-prompt">$</span>
          <input
            type="text"
            placeholder="grep -i [address|account_index] traders.db"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="command-field"
          />
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-[var(--text-secondary)] text-xs font-mono">SORT:</span>
          {(['total_asset_value', 'unrealized_pnl', 'open_positions_count'] as const).map((sort) => (
            <button
              key={sort}
              onClick={() => setSortBy(sort)}
              className={`text-xs font-mono px-3 py-1 transition-colors ${
                sortBy === sort 
                  ? 'text-[var(--green-primary)] bg-[var(--dark-gray)]' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--green-primary)]'
              }`}
            >
              --{sort.replace('_', '-')}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="terminal-card m-4">
        <div className="terminal-header">
          <span className="terminal-prompt">$</span>
          <span>SELECT * FROM traders ORDER BY {sortBy} DESC LIMIT {filteredTraders.length}</span>
        </div>
        
        <div className="terminal-body p-0">
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--medium-gray)] text-[var(--text-secondary)]">
                  <th className="text-left p-3">RANK</th>
                  <th className="text-left p-3">ACCOUNT_ID</th>
                  <th className="text-left p-3">WALLET_ADDR</th>
                  <th className="text-left p-3">MAIN_POS</th>
                  <th className="text-right p-3">BALANCE_USD</th>
                  <th className="text-right p-3">UNREALIZED_PNL</th>
                  <th className="text-center p-3">BIAS</th>
                  <th className="text-center p-3">OPEN_POS</th>
                  <th className="text-center p-3">LAST_UPDATE</th>
                  <th className="text-center p-3">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-[var(--text-secondary)]">
                      <div className="typing-text">Loading from database...</div>
                    </td>
                  </tr>
                ) : (
                  filteredTraders.map((trader, index) => {
                    const directionBias = getDirectionBiasText(trader.direction_bias);
                    const isProfit = trader.unrealized_pnl >= 0;
                    const lastUpdate = new Date(trader.last_updated);
                    
                    return (
                      <tr 
                        key={trader.id} 
                        onClick={() => setDetailTrader(trader)}
                        className="border-b border-[var(--dark-gray)] hover:bg-[var(--dark-gray)] transition-colors group cursor-pointer"
                      >
                        <td className="p-3">
                          <span className="text-[var(--green-primary)]">#{(trader.rank || index + 1).toString().padStart(3, '0')}</span>
                        </td>
                        
                        <td className="p-3">
                          <span className="text-[var(--text-primary)]">{trader.account_index}</span>
                        </td>
                        
                        <td className="p-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-[var(--text-secondary)]">
                              {trader.l1_address.slice(0, 8)}...{trader.l1_address.slice(-6)}
                            </span>
                            <button
                              onClick={(e) => copyAddress(trader.l1_address, e)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-[var(--green-primary)] hover:text-[var(--text-primary)]"
                            >
                              <DocumentDuplicateIcon className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        
                        <td className="p-3">
                          {trader.main_position ? (
                            <div className="flex items-center space-x-2">
                              <span className={`px-1 py-0.5 text-xs ${
                                trader.main_position.side === 'LONG' 
                                  ? 'text-[var(--positive)] bg-[var(--green-dim)]' 
                                  : 'text-[var(--negative)] bg-[var(--red-dim)]'
                              }`}>
                                {trader.main_position.side}
                              </span>
                              <span className="text-[var(--text-primary)]">{trader.main_position.symbol}</span>
                            </div>
                          ) : (
                            <span className="text-[var(--text-secondary)]">NULL</span>
                          )}
                        </td>
                        
                        <td className="p-3 text-right text-[var(--text-primary)]">
                          ${trader.total_asset_value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </td>
                        
                        <td className={`p-3 text-right font-bold ${
                          isProfit ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                        }`}>
                          {isProfit ? '+' : ''}{trader.unrealized_pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </td>
                        
                        <td className="p-3 text-center">
                          <span className={`text-xs ${directionBias.color}`}>
                            {trader.direction_bias.toFixed(0)}%
                          </span>
                        </td>
                        
                        <td className="p-3 text-center text-[var(--text-primary)]">
                          {trader.open_positions_count}
                        </td>

                        <td className="p-3 text-center text-[var(--text-secondary)] text-xs">
                          {lastUpdate.toLocaleDateString()} {lastUpdate.toLocaleTimeString()}
                        </td>
                        
                        <td className="p-3 text-center">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyTrade(trader);
                            }}
                            className="text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors text-xs"
                          >
                            [COPY]
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Trader Detail Modal */}
      {detailTrader && (
        <TraderDetailModal
          trader={detailTrader}
          isOpen={!!detailTrader}
          onClose={() => setDetailTrader(null)}
          onCopyClick={() => {
            setDetailTrader(null);
            handleCopyTrade(detailTrader);
          }}
        />
      )}

      {/* Copy Trading Modal */}
      {selectedTrader && (
        <TerminalCopyModal
          trader={selectedTrader}
          isOpen={!!selectedTrader}
          onClose={() => setSelectedTrader(null)}
          onConfirm={handleCopyConfirm}
        />
      )}
    </div>
  );
}