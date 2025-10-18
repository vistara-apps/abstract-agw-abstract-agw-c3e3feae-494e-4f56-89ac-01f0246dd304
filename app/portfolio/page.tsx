'use client';

import { Header } from '@/components/Header';
import { Portfolio } from '@/components/Portfolio';
import { ActiveCopyTrades } from '@/components/ActiveCopyTrades';
import { useState } from 'react';

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState<'portfolio' | 'copy-trades'>('copy-trades');

  return (
    <div className="bg-[var(--black)] min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="terminal-card mb-6">
          <div className="terminal-header">
            <span className="terminal-prompt">$</span>
            <span>./portfolio --view={activeTab}</span>
          </div>
          <div className="terminal-body">
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('copy-trades')}
                className={`text-sm px-4 py-2 transition-colors ${
                  activeTab === 'copy-trades'
                    ? 'text-[var(--green-primary)] bg-[var(--dark-gray)] border-b-2 border-[var(--green-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--green-primary)]'
                }`}
              >
                COPY_TRADES
              </button>
              <button
                onClick={() => setActiveTab('portfolio')}
                className={`text-sm px-4 py-2 transition-colors ${
                  activeTab === 'portfolio'
                    ? 'text-[var(--green-primary)] bg-[var(--dark-gray)] border-b-2 border-[var(--green-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--green-primary)]'
                }`}
              >
                WALLET_PORTFOLIO
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'copy-trades' ? (
          <div className="space-y-6">
            <div className="text-[var(--text-secondary)] text-xs mb-4">
              // ACTIVE COPY TRADING POSITIONS<br />
              // REAL-TIME TRACKING AND PERFORMANCE ANALYTICS
            </div>
            <ActiveCopyTrades />
          </div>
        ) : (
          <Portfolio />
        )}
      </main>
    </div>
  );
}
