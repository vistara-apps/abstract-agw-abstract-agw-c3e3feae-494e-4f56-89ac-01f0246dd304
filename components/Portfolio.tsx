'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { mockCopyConfigs, mockTraders } from '@/lib/mockData';
import { XMarkIcon } from '@heroicons/react/24/outline';

export function Portfolio() {
  const { address } = useAccount();
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  const userConfigs = mockCopyConfigs.filter(
    config => config.copierId.toLowerCase() === address?.toLowerCase()
  );

  const activeConfigs = userConfigs.filter(c => c.isActive);
  const inactiveConfigs = userConfigs.filter(c => !c.isActive);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">My Portfolio</h1>
        <p className="text-gray-400">
          Manage your copy trading positions and view performance
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-400 mb-1">Total Allocated</p>
            <p className="text-2xl font-bold text-white">
              {activeConfigs.reduce((sum, c) => sum + c.allocatedCapital, 0).toFixed(2)} ETH
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Active Copies</p>
            <p className="text-2xl font-bold text-white">{activeConfigs.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Total PnL</p>
            <p className="text-2xl font-bold text-green-500">+12.5%</p>
          </div>
        </div>
      </div>

      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'active'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          Active Copies ({activeConfigs.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'history'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          History ({inactiveConfigs.length})
        </button>
      </div>

      <div className="space-y-4">
        {(activeTab === 'active' ? activeConfigs : inactiveConfigs).map((config) => {
          const trader = mockTraders.find(t => t.id === config.traderId);
          if (!trader) return null;

          return (
            <div
              key={config.id}
              className="bg-gray-900 border border-gray-800 rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{trader.nickname}</h3>
                  <p className="text-sm text-gray-400">
                    Started {new Date(config.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {config.isActive && (
                  <button className="text-red-500 hover:text-red-400 transition-colors">
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Allocated</p>
                  <p className="text-sm font-semibold text-white">
                    {config.allocatedCapital} ETH
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Max Drawdown</p>
                  <p className="text-sm font-semibold text-white">
                    {config.maxDrawdownPercent}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Max Position</p>
                  <p className="text-sm font-semibold text-white">
                    {config.maxPositionSizeRatio}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Daily Limit</p>
                  <p className="text-sm font-semibold text-white">
                    {config.dailyLossLimit}%
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Current PnL</span>
                  <span className="text-sm font-semibold text-green-500">+8.2%</span>
                </div>
              </div>
            </div>
          );
        })}

        {(activeTab === 'active' ? activeConfigs : inactiveConfigs).length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">
              {activeTab === 'active' 
                ? 'No active copy trades. Start copying a trader from the leaderboard!'
                : 'No copy trading history yet.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
