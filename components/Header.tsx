'use client';

import { useAccount, useConnect, useDisconnect } from 'wagmi';
import Link from 'next/link';
import { WalletIcon, ChartBarIcon, UserCircleIcon } from '@heroicons/react/24/outline';

export function Header() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const handleConnect = () => {
    if (connectors.length > 0) {
      connect({ connector: connectors[0] });
    }
  };

  return (
    <header className="bg-gray-900 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <ChartBarIcon className="h-8 w-8 text-blue-500" />
            <span className="text-xl font-bold text-white">Perpetual Pulse</span>
          </Link>

          <nav className="flex items-center space-x-6">
            {isConnected && (
              <>
                <Link 
                  href="/" 
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Leaderboard
                </Link>
                <Link 
                  href="/portfolio" 
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Portfolio
                </Link>
              </>
            )}

            {!isConnected ? (
              <button
                onClick={handleConnect}
                className="flex items-center space-x-2 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                <WalletIcon className="h-5 w-5" />
                <span>Connect Wallet</span>
              </button>
            ) : (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-gray-800 px-4 py-2 rounded-lg">
                  <UserCircleIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-300 text-sm">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </span>
                </div>
                <button
                  onClick={() => disconnect()}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
