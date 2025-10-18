'use client';

import { useConnect } from 'wagmi';
import { RocketLaunchIcon, ShieldCheckIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export function Hero() {
  const { connect, connectors } = useConnect();

  const handleConnect = () => {
    if (connectors.length > 0) {
      connect({ connector: connectors[0] });
    }
  };

  return (
    <div className="bg-gradient-to-b from-gray-900 to-black py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-6">
            Unlocking Perpetual DEX Profits
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Copy top traders, secure your capital with automated risk management, 
            and earn from perpetual DEX trading without the complexity.
          </p>
          <button
            onClick={handleConnect}
            className="bg-blue-500 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 transition-colors shadow-lg"
          >
            Get Started Now
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="bg-gray-900 p-8 rounded-lg border border-gray-800">
            <RocketLaunchIcon className="h-12 w-12 text-blue-500 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">One-Click Copy Trading</h3>
            <p className="text-gray-400">
              Mirror top performers instantly. No manual trading required.
            </p>
          </div>

          <div className="bg-gray-900 p-8 rounded-lg border border-gray-800">
            <ShieldCheckIcon className="h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Automated Risk Controls</h3>
            <p className="text-gray-400">
              Set max drawdown, position limits, and daily loss caps for protection.
            </p>
          </div>

          <div className="bg-gray-900 p-8 rounded-lg border border-gray-800">
            <ChartBarIcon className="h-12 w-12 text-blue-500 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">High-Signal Analytics</h3>
            <p className="text-gray-400">
              Transparent metrics and verified performance data for informed decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
