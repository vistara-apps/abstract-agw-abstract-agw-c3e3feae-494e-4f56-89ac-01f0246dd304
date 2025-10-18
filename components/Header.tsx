'use client';

import { useState } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import Link from 'next/link';
import { WalletIcon, ChartBarIcon, UserCircleIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

export function Header() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleConnect = () => {
    if (connectors.length > 0) {
      connect({ connector: connectors[0] });
    }
  };

  return (
    <header className="bg-[var(--black)] border-b border-[var(--medium-gray)] sticky top-0 z-50">
      <div className="max-w-full px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="terminal-prompt">$</div>
            <div className="flex items-center space-x-2">
              <span className="text-[var(--green-primary)] font-mono text-lg font-bold">
                ssh r@zaara.trade
              </span>
              <span className="terminal-cursor">_</span>
            </div>
            <div className="status-badge ml-4">
              <div className="status-dot active"></div>
              <span>CONNECTED</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <div className="flex items-center space-x-4 font-mono text-xs">
              <span className="text-[var(--text-secondary)]">[01]</span>
              <Link 
                href="/" 
                className="text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors uppercase tracking-wider"
              >
                ./LEADERBOARD
              </Link>
            </div>
            <div className="flex items-center space-x-4 font-mono text-xs">
              <span className="text-[var(--text-secondary)]">[02]</span>
              <Link 
                href="/analytics" 
                className="text-[var(--text-secondary)] hover:text-[var(--green-primary)] transition-colors uppercase tracking-wider"
              >
                ./ANALYTICS
              </Link>
            </div>
            <div className="flex items-center space-x-4 font-mono text-xs">
              <span className="text-[var(--text-secondary)]">[03]</span>
              <Link 
                href="/trading" 
                className="text-[var(--text-secondary)] hover:text-[var(--green-primary)] transition-colors uppercase tracking-wider"
              >
                ./TRADING
              </Link>
            </div>

            {!isConnected ? (
              <div className="command-input">
                <span className="terminal-prompt">$</span>
                <button
                  onClick={handleConnect}
                  className="command-field bg-transparent border-none text-[var(--green-primary)] font-mono text-sm hover:text-[var(--text-primary)] transition-colors"
                >
                  connect --wallet
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="terminal-card px-3 py-1">
                  <span className="text-[var(--green-primary)] text-xs font-mono">
                    0x{address?.slice(2, 8)}...{address?.slice(-4)}
                  </span>
                </div>
                <button
                  onClick={() => disconnect()}
                  className="text-[var(--text-secondary)] hover:text-[var(--red-primary)] font-mono text-xs transition-colors"
                >
                  [DISCONNECT]
                </button>
              </div>
            )}
          </nav>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-[var(--text-secondary)] hover:text-white"
          >
            {isMenuOpen ? (
              <XMarkIcon className="w-6 h-6" />
            ) : (
              <Bars3Icon className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-[var(--border-color)]">
            <div className="flex flex-col space-y-4">
              <Link 
                href="/" 
                className="text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-colors uppercase text-sm tracking-wider"
              >
                Tracker
              </Link>
              <Link 
                href="/leaderboard" 
                className="text-[var(--accent-green)] font-bold uppercase text-sm tracking-wider"
              >
                Leaderboard
              </Link>
              <Link 
                href="/analytics" 
                className="text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-colors uppercase text-sm tracking-wider"
              >
                Analytics
              </Link>
              <Link 
                href="/trading" 
                className="text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-colors uppercase text-sm tracking-wider"
              >
                Trading
              </Link>
              
              {isConnected ? (
                <>
                  <span className="text-[var(--accent-green)] text-sm font-mono">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </span>
                  <button
                    onClick={() => disconnect()}
                    className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--accent-red)] text-[var(--text-secondary)] rounded-lg transition-all border border-[var(--border-color)] w-full"
                  >
                    Disconnect
                  </button>
                </>
              ) : (
                <button
                  onClick={handleConnect}
                  className="px-6 py-2 bg-[var(--accent-green)] hover:bg-[var(--accent-blue)] text-black font-bold rounded-lg transition-all uppercase tracking-wider w-full"
                >
                  Connect
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
