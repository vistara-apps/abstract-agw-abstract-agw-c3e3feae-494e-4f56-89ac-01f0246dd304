'use client';

import { useState } from 'react';
import { mockTraders, mockTrades } from '@/lib/mockData';
import { PerformanceChart } from './PerformanceChart';
import { CopyTradeModal } from './CopyTradeModal';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

interface TraderProfileProps {
  traderId: string;
}

export function TraderProfile({ traderId }: TraderProfileProps) {
  const [showCopyModal, setShowCopyModal] = useState(false);
  const trader = mockTraders.find(t => t.id === traderId);
  const trades = mockTrades.filter(t => t.traderId === traderId);

  if (!trader) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">Trader not found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{trader.nickname}</h1>
            <p className="text-gray-400">{trader.description}</p>
            {trader.verified && (
              <span className="inline-block mt-2 bg-blue-500 text-white text-sm px-3 py-1 rounded">
                Verified Trader
              </span>
            )}
          </div>
          <button
            onClick={() => setShowCopyModal(true)}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Copy This Trader
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-gray-400 mb-1">Total PnL</p>
            <p className={`text-2xl font-bold ${trader.totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {trader.totalPnL >= 0 ? '+' : ''}{trader.totalPnL.toFixed(2)}%
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Win Rate</p>
            <p className="text-2xl font-bold text-white">{trader.winRate.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Total Trades</p>
            <p className="text-2xl font-bold text-white">{trader.totalTrades}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Max Drawdown</p>
            <p className="text-2xl font-bold text-red-500">-{trader.maxDrawdown.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-8">
        <h2 className="text-xl font-bold text-white mb-6">Performance Chart</h2>
        <PerformanceChart traderId={traderId} />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
        <h2 className="text-xl font-bold text-white mb-6">Recent Trades</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 pb-3">Asset</th>
                <th className="text-left text-gray-400 pb-3">Direction</th>
                <th className="text-right text-gray-400 pb-3">Entry</th>
                <th className="text-right text-gray-400 pb-3">Exit</th>
                <th className="text-right text-gray-400 pb-3">PnL</th>
                <th className="text-right text-gray-400 pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {trades.slice(0, 10).map((trade) => (
                <tr key={trade.id} className="border-b border-gray-800">
                  <td className="py-4 text-white">{trade.asset}</td>
                  <td className="py-4">
                    <span className={`inline-flex items-center space-x-1 ${
                      trade.direction === 'long' ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {trade.direction === 'long' ? (
                        <ArrowUpIcon className="h-4 w-4" />
                      ) : (
                        <ArrowDownIcon className="h-4 w-4" />
                      )}
                      <span className="uppercase">{trade.direction}</span>
                    </span>
                  </td>
                  <td className="py-4 text-right text-gray-300">${trade.entryPrice.toLocaleString()}</td>
                  <td className="py-4 text-right text-gray-300">
                    {trade.exitPrice ? `$${trade.exitPrice.toLocaleString()}` : '-'}
                  </td>
                  <td className={`py-4 text-right font-semibold ${
                    trade.pnl >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}%
                  </td>
                  <td className="py-4 text-right">
                    <span className={`text-sm px-2 py-1 rounded ${
                      trade.status === 'closed' 
                        ? 'bg-gray-800 text-gray-300' 
                        : 'bg-blue-500 text-white'
                    }`}>
                      {trade.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCopyModal && (
        <CopyTradeModal
          trader={trader}
          onClose={() => setShowCopyModal(false)}
        />
      )}
    </div>
  );
}
