'use client';

import { useState, useEffect } from 'react';
import { fetchLocalLeaderboard, fetchLocalMarkets, USE_LOCAL_DATA, type Trader, type Market } from '@/lib/localApi';
import { formatUSD, formatPnL, getDirectionBiasText } from '@/lib/api';
import { MagnifyingGlassIcon, ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/outline';
import { DocumentDuplicateIcon } from '@heroicons/react/24/solid';
import { TerminalCopyModal } from './TerminalCopyModal';

export function TerminalLeaderboard() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'balance' | 'pnl' | 'positions'>('balance');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTrader, setSelectedTrader] = useState<Trader | null>(null);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [sortBy]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [leaderboardData, marketsData] = await Promise.all([
        fetchLocalLeaderboard(sortBy, 'desc', 100, 0),
        fetchLocalMarkets()
      ]);
      
      setTraders(leaderboardData.data);
      setMarkets(marketsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTraders = traders.filter(trader => 
    trader.l1Address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    trader.accountIndex.toString().includes(searchQuery)
  );

  const stats = {
    totalTraders: traders.length,
    profitableTraders: traders.filter(t => t.unrealizedPnl > 0).length,
    avgBalance: traders.reduce((sum, t) => sum + t.totalAssetValue, 0) / traders.length,
    longBias: Math.round((traders.filter(t => t.directionBias > 50).length / traders.length) * 100)
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
  };

  const handleCopyTrade = (trader: Trader) => {
    setSelectedTrader(trader);
  };

  const handleCopyConfirm = (amount: number, leverage: number) => {
    console.log(`Copying trader ${selectedTrader?.accountIndex} with $${amount} at ${leverage}x leverage`);
    setSelectedTrader(null);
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
          <span>./lighter-leaderboard --live --format=table</span>
          <div className="ml-auto flex items-center space-x-4 text-xs">
            <span className="text-[var(--text-secondary)]">
              {currentTime.toLocaleTimeString()} UTC
            </span>
            <div className="status-badge">
              <div className="status-dot active"></div>
              <span>STREAMING</span>
            </div>
          </div>
        </div>
        <div className="terminal-body">
          <div className="text-xs text-[var(--text-secondary)] mb-4">
            // LIGHTER PERPETUAL DEX - REAL-TIME TRADER LEADERBOARD
            <br />
            // DISPLAYING TOP {filteredTraders.length} ACTIVE TRADERS
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="metrics-grid m-4 mb-6">
        <div className="metric-cell">
          <div className="metric-label">TOTAL_TRADERS</div>
          <div className="metric-value">{stats.totalTraders.toLocaleString()}</div>
          <div className="metric-description">Active trading accounts</div>
        </div>
        <div className="metric-cell">
          <div className="metric-label">PROFITABLE_RATIO</div>
          <div className="metric-value" style={{ color: stats.profitableTraders > stats.totalTraders / 2 ? 'var(--positive)' : 'var(--negative)' }}>
            {((stats.profitableTraders / stats.totalTraders) * 100).toFixed(1)}%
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
            placeholder="grep -i [address|rank] traders.db"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="command-field"
          />
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-[var(--text-secondary)] text-xs font-mono">SORT:</span>
          {(['balance', 'pnl', 'positions'] as const).map((sort) => (
            <button
              key={sort}
              onClick={() => setSortBy(sort)}
              className={`text-xs font-mono px-3 py-1 transition-colors ${
                sortBy === sort 
                  ? 'text-[var(--green-primary)] bg-[var(--dark-gray)]' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--green-primary)]'
              }`}
            >
              --{sort}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="terminal-card m-4">
        <div className="terminal-header">
          <span className="terminal-prompt">$</span>
          <span>cat traders.db | head -{filteredTraders.length}</span>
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
                  <th className="text-center p-3">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-[var(--text-secondary)]">
                      <div className="typing-text">Loading traders data...</div>
                    </td>
                  </tr>
                ) : (
                  filteredTraders.map((trader) => {
                    const directionBias = getDirectionBiasText(trader.directionBias);
                    const isProfit = trader.unrealizedPnl >= 0;
                    
                    return (
                      <tr 
                        key={trader.accountIndex} 
                        className="border-b border-[var(--dark-gray)] hover:bg-[var(--dark-gray)] transition-colors group"
                      >
                        <td className="p-3">
                          <span className="text-[var(--green-primary)]">#{trader.rank.toString().padStart(3, '0')}</span>
                        </td>
                        
                        <td className="p-3">
                          <span className="text-[var(--text-primary)]">{trader.accountIndex}</span>
                        </td>
                        
                        <td className="p-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-[var(--text-secondary)]">
                              {trader.l1Address.slice(0, 8)}...{trader.l1Address.slice(-6)}
                            </span>
                            <button
                              onClick={() => copyAddress(trader.l1Address)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-[var(--green-primary)] hover:text-[var(--text-primary)]"
                            >
                              <DocumentDuplicateIcon className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        
                        <td className="p-3">
                          {trader.mainPosition ? (
                            <div className="flex items-center space-x-2">
                              <span className={`px-1 py-0.5 text-xs ${
                                trader.mainPosition.side === 'LONG' 
                                  ? 'text-[var(--positive)] bg-[var(--green-dim)]' 
                                  : 'text-[var(--negative)] bg-[var(--red-dim)]'
                              }`}>
                                {trader.mainPosition.side}
                              </span>
                              <span className="text-[var(--text-primary)]">{trader.mainPosition.symbol}</span>
                            </div>
                          ) : (
                            <span className="text-[var(--text-secondary)]">NULL</span>
                          )}
                        </td>
                        
                        <td className="p-3 text-right text-[var(--text-primary)]">
                          ${trader.totalAssetValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </td>
                        
                        <td className={`p-3 text-right font-bold ${
                          isProfit ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                        }`}>
                          {isProfit ? '+' : ''}{trader.unrealizedPnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </td>
                        
                        <td className="p-3 text-center">
                          <span className={`text-xs ${directionBias.color}`}>
                            {trader.directionBias}%
                          </span>
                        </td>
                        
                        <td className="p-3 text-center text-[var(--text-primary)]">
                          {trader.openPositionsCount}
                        </td>
                        
                        <td className="p-3 text-center">
                          <button 
                            onClick={() => handleCopyTrade(trader)}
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

      {/* Footer */}
      <div className="terminal-card m-4 mt-8">
        <div className="terminal-header">
          <span className="terminal-prompt">$</span>
          <span>tail -f /var/log/lighter.log</span>
        </div>
        <div className="terminal-body">
          <div className="text-xs text-[var(--text-secondary)] space-y-1">
            <div>[{currentTime.toISOString()}] INFO: Leaderboard updated</div>
            <div>[{currentTime.toISOString()}] INFO: {filteredTraders.length} traders displayed</div>
            <div>[{currentTime.toISOString()}] INFO: Connection stable - {Math.floor(Math.random() * 100)}ms latency</div>
          </div>
        </div>
      </div>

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