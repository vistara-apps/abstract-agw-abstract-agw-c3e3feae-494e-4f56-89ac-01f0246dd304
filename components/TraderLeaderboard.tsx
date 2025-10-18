'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';
import { mockTraders } from '@/lib/mockData';

export function TraderLeaderboard() {
  const [sortBy, setSortBy] = useState<'pnl' | 'winRate' | 'trades'>('pnl');

  const sortedTraders = [...mockTraders].sort((a, b) => {
    if (sortBy === 'pnl') return b.totalPnL - a.totalPnL;
    if (sortBy === 'winRate') return b.winRate - a.winRate;
    return b.totalTrades - a.totalTrades;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Top Traders</h1>
        <p className="text-gray-400">
          Discover and copy the best perpetual DEX traders on Abstract
        </p>
      </div>

      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setSortBy('pnl')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            sortBy === 'pnl'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          Sort by PnL
        </button>
        <button
          onClick={() => setSortBy('winRate')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            sortBy === 'winRate'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          Sort by Win Rate
        </button>
        <button
          onClick={() => setSortBy('trades')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            sortBy === 'trades'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          Sort by Trades
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {sortedTraders.map((trader, index) => (
          <Link
            key={trader.id}
            href={`/trader/${trader.id}`}
            className="bg-gray-900 border border-gray-800 rounded-lg p-6 hover:border-blue-500 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-gray-800 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold">
                  #{index + 1}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{trader.nickname}</h3>
                  <p className="text-sm text-gray-400">{trader.totalTrades} trades</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-8">
                <div className="text-right">
                  <p className="text-sm text-gray-400">Total PnL</p>
                  <p className={`text-lg font-bold ${trader.totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {trader.totalPnL >= 0 ? '+' : ''}{trader.totalPnL.toFixed(2)}%
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm text-gray-400">Win Rate</p>
                  <p className="text-lg font-bold text-white">{trader.winRate.toFixed(1)}%</p>
                </div>

                <div className="text-right">
                  <p className="text-sm text-gray-400">Max Drawdown</p>
                  <p className="text-lg font-bold text-red-500">-{trader.maxDrawdown.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center space-x-2">
              {trader.verified && (
                <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
                  Verified
                </span>
              )}
              <span className="bg-gray-800 text-gray-300 text-xs px-2 py-1 rounded">
                {trader.copiers} copiers
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
