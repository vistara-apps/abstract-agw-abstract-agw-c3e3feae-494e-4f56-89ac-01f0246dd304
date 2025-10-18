'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchLeaderboard, fetchMarkets, formatUSD, formatPnL, formatCompactNumber, getDirectionBiasText, type Trader, type Market } from '@/lib/api';
import { fetchLocalLeaderboard, fetchLocalMarkets, USE_LOCAL_DATA } from '@/lib/localApi';
import { ChevronDownIcon, MagnifyingGlassIcon, FunnelIcon, ArrowUpIcon, ArrowDownIcon, UserIcon } from '@heroicons/react/24/outline';
import { DocumentDuplicateIcon } from '@heroicons/react/24/solid';
import { CopyTradeModalNew } from './CopyTradeModalNew';

export function LighterLeaderboard() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'balance' | 'pnl' | 'winRate'>('balance');
  const [searchQuery, setSearchQuery] = useState('');
  const [minBalance, setMinBalance] = useState(0);
  const [selectedTrader, setSelectedTrader] = useState<Trader | null>(null);
  const [stats, setStats] = useState({
    totalTraders: 0,
    profitableTraders: 0,
    avgPnL: 0,
    mostTradedAsset: 'BTC',
    marketSentiment: { long: 0, short: 0 }
  });

  useEffect(() => {
    loadData();
  }, [sortBy, minBalance]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [leaderboardData, marketsData] = await Promise.all([
        USE_LOCAL_DATA 
          ? fetchLocalLeaderboard(sortBy, 'desc', 200, minBalance)
          : fetchLeaderboard(sortBy, 'desc', 200, minBalance),
        USE_LOCAL_DATA 
          ? fetchLocalMarkets()
          : fetchMarkets()
      ]);
      
      setTraders(leaderboardData.data);
      setMarkets(marketsData);
      
      // Calculate stats
      const profitableCount = leaderboardData.data.filter(t => t.unrealizedPnl > 0).length;
      const totalLong = leaderboardData.data.filter(t => t.directionBias > 50).length;
      const totalShort = leaderboardData.data.filter(t => t.directionBias <= 50).length;
      const avgPnL = leaderboardData.data.reduce((sum, t) => sum + t.unrealizedPnl, 0) / leaderboardData.data.length;
      
      setStats({
        totalTraders: leaderboardData.total,
        profitableTraders: profitableCount,
        avgPnL,
        mostTradedAsset: 'BTC',
        marketSentiment: {
          long: Math.round((totalLong / leaderboardData.data.length) * 100),
          short: Math.round((totalShort / leaderboardData.data.length) * 100)
        }
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTraders = traders.filter(trader => 
    trader.l1Address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    trader.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    // TODO: Show toast notification
  };

  const copyTrade = (trader: Trader) => {
    setSelectedTrader(trader);
  };

  const handleCopyConfirm = (amount: number, leverage: number) => {
    console.log(`Copying trader ${selectedTrader?.accountIndex} with $${amount} at ${leverage}x leverage`);
    // TODO: Implement actual copy trading logic
    setSelectedTrader(null);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white">
      {/* Header Stats */}
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-[var(--text-secondary)] uppercase tracking-wider">Market Sentiment</div>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <span className="text-[var(--accent-green)] font-bold">{stats.marketSentiment.long}% LONG</span>
                <span className="text-[var(--text-secondary)]">/</span>
                <span className="text-[var(--accent-red)] font-bold">{stats.marketSentiment.short}% SHORT</span>
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">Based on position value</div>
            </div>
            
            <div className="text-center">
              <div className="text-sm text-[var(--text-secondary)] uppercase tracking-wider">Top Performer</div>
              <div className="text-2xl font-bold text-[var(--accent-green)] mt-2">#{traders[0]?.rank || 1}</div>
              <div className="text-sm text-[var(--accent-green)]">{formatPnL(traders[0]?.unrealizedPnl || 0)}</div>
            </div>
            
            <div className="text-center">
              <div className="text-sm text-[var(--text-secondary)] uppercase tracking-wider">Most Traded</div>
              <div className="text-2xl font-bold mt-2">{stats.mostTradedAsset}</div>
              <div className="text-sm text-[var(--text-secondary)]">{traders.filter(t => t.mainPosition?.symbol === 'BTC').length} traders</div>
            </div>
            
            <div className="text-center">
              <div className="text-sm text-[var(--text-secondary)] uppercase tracking-wider">Profitability</div>
              <div className="text-2xl font-bold text-[var(--accent-green)] mt-2">
                {((stats.profitableTraders / stats.totalTraders) * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                {stats.profitableTraders} / {stats.totalTraders} profitable
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Title and Description */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-green)] bg-clip-text text-transparent">
            TOP TRADERS
          </h1>
          <p className="text-[var(--text-secondary)]">
            Live leaderboard of active traders on Lighter L2
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Address or #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg focus:border-[var(--accent-blue)] focus:outline-none transition-colors"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('balance')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                sortBy === 'balance' 
                  ? 'bg-[var(--accent-green)] text-black' 
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-white border border-[var(--border-color)]'
              }`}
            >
              <ArrowDownIcon className="w-4 h-4 inline mr-2" />
              WINNERS
            </button>

            <button
              onClick={() => setSortBy('pnl')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                sortBy === 'pnl' 
                  ? 'bg-[var(--accent-green)] text-black' 
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-white border border-[var(--border-color)]'
              }`}
            >
              <ArrowUpIcon className="w-4 h-4 inline mr-2" />
              LOSERS
            </button>

            <button
              className="px-6 py-3 rounded-lg font-medium bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-white border border-[var(--border-color)] transition-all flex items-center"
            >
              <FunnelIcon className="w-4 h-4 mr-2" />
              BALANCE
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex items-center gap-4 mb-6 text-sm">
          <span className="text-[var(--text-secondary)]">FILTERS:</span>
          <select 
            className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded px-4 py-2"
            value={minBalance}
            onChange={(e) => setMinBalance(Number(e.target.value))}
          >
            <option value={0}>ALL TOKENS</option>
            <option value={1000}>MIN: $1K</option>
            <option value={5000}>MIN: $5K</option>
            <option value={10000}>MIN: $10K</option>
          </select>
        </div>

        {/* Traders Table */}
        <div className="overflow-hidden rounded-lg border border-[var(--border-color)]">
          <table className="w-full">
            <thead>
              <tr className="bg-[var(--bg-secondary)] text-[var(--text-secondary)] text-sm">
                <th className="text-left py-4 px-4">#</th>
                <th className="text-left py-4 px-4">TRADER</th>
                <th className="text-left py-4 px-4">MAIN POSITION</th>
                <th className="text-left py-4 px-4">DIRECTION BIAS</th>
                <th className="text-right py-4 px-4">BALANCE</th>
                <th className="text-right py-4 px-4">LIVE PNL</th>
                <th className="text-center py-4 px-4">TRADES</th>
                <th className="text-center py-4 px-4">POSITIONS</th>
                <th className="text-center py-4 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-8">
                    <div className="animate-pulse">Loading traders...</div>
                  </td>
                </tr>
              ) : (
                filteredTraders.map((trader) => {
                  const directionBias = getDirectionBiasText(trader.directionBias);
                  return (
                    <tr 
                      key={trader.accountIndex} 
                      className="border-t border-[var(--border-color)] hover:bg-[var(--bg-secondary)] transition-colors group"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center">
                          <span className="text-[var(--text-secondary)] mr-2">#{trader.rank}</span>
                          <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <UserIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                          </button>
                        </div>
                      </td>
                      
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-medium">#{trader.accountIndex}</div>
                          <div className="text-xs text-[var(--text-secondary)] flex items-center">
                            {trader.l1Address.slice(0, 6)}...{trader.l1Address.slice(-4)}
                            <button
                              onClick={() => copyAddress(trader.l1Address)}
                              className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <DocumentDuplicateIcon className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-4 px-4">
                        {trader.mainPosition ? (
                          <div className="flex items-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              trader.mainPosition.side === 'LONG' 
                                ? 'bg-green-900/50 text-[var(--accent-green)]' 
                                : 'bg-red-900/50 text-[var(--accent-red)]'
                            }`}>
                              {trader.mainPosition.side}
                            </span>
                            <span className="ml-2">{trader.mainPosition.symbol}</span>
                            <span className="ml-2 text-[var(--text-secondary)]">
                              {formatUSD(trader.mainPosition.value)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[var(--text-secondary)]">—</span>
                        )}
                      </td>
                      
                      <td className="py-4 px-4">
                        <span className={`font-bold ${directionBias.color}`}>
                          {directionBias.text}
                        </span>
                      </td>
                      
                      <td className="py-4 px-4 text-right font-mono">
                        {formatUSD(trader.totalAssetValue)}
                      </td>
                      
                      <td className={`py-4 px-4 text-right font-mono font-bold ${
                        trader.unrealizedPnl >= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'
                      }`}>
                        {formatPnL(trader.unrealizedPnl)}
                      </td>
                      
                      <td className="py-4 px-4 text-center">
                        {trader.totalOrderCount}
                      </td>
                      
                      <td className="py-4 px-4 text-center">
                        {trader.openPositionsCount}
                      </td>
                      
                      <td className="py-4 px-4">
                        <button
                          onClick={() => copyTrade(trader)}
                          className="px-4 py-2 bg-[var(--accent-green)] text-black font-bold rounded hover:bg-[var(--accent-blue)] transition-colors"
                        >
                          COPY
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

      {/* Copy Trade Modal */}
      {selectedTrader && (
        <CopyTradeModalNew
          trader={selectedTrader}
          isOpen={!!selectedTrader}
          onClose={() => setSelectedTrader(null)}
          onConfirm={handleCopyConfirm}
        />
      )}
    </div>
  );
}