'use client';

import { useState, useEffect } from 'react';
import { fetchLocalMarkets } from '@/lib/localApi';
import { Market } from '@/lib/api';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid';

export function MarketTicker() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    loadMarkets();
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      loadMarkets(); // Simulate real-time updates
    }, 3000);
    
    return () => clearInterval(timer);
  }, []);

  const loadMarkets = async () => {
    try {
      const data = await fetchLocalMarkets();
      // Add some random fluctuation to simulate real-time data
      const fluctuatedData = data.map(market => ({
        ...market,
        price: (parseFloat(market.price) * (1 + (Math.random() - 0.5) * 0.001)).toFixed(market.symbol === 'BTC' ? 2 : 4),
        priceChangePercent24h: market.priceChangePercent24h + (Math.random() - 0.5) * 0.1
      }));
      setMarkets(fluctuatedData);
    } catch (error) {
      console.error('Failed to load markets:', error);
    }
  };

  return (
    <div className="fixed right-4 top-20 w-64 space-y-1 z-40">
      {/* Header */}
      <div className="terminal-card">
        <div className="terminal-header cursor-pointer" onClick={() => setIsCollapsed(!isCollapsed)}>
          <span className="terminal-prompt">$</span>
          <span>watch -n1 'curl /api/markets'</span>
          <button className="ml-auto text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors">
            {isCollapsed ? (
              <ChevronDownIcon className="w-4 h-4" />
            ) : (
              <ChevronUpIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Market Data */}
      {!isCollapsed && markets.map((market) => {
        const isPositive = market.priceChangePercent24h >= 0;
        const changeSymbol = isPositive ? '↗' : '↘';
        
        return (
          <div key={market.symbol} className="data-ticker data-updated">
            <div className="ticker-label">{market.symbol}/USD</div>
            <div className="ticker-value">{market.price}</div>
            <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
              {changeSymbol} {isPositive ? '+' : ''}{market.priceChangePercent24h.toFixed(2)}%
            </div>
            <div className="text-xs text-[var(--text-tertiary)] mt-1">
              24h Vol: ${parseFloat(market.volume24h).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
        );
      })}

      {/* System Info */}
      {!isCollapsed && (
        <div className="terminal-card mt-4">
          <div className="terminal-body text-xs space-y-1">
            <div className="text-[var(--text-secondary)]">
              // SYSTEM STATUS
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">Uptime:</span>
              <span className="text-[var(--green-primary)]">99.8%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">Latency:</span>
              <span className="text-[var(--green-primary)]">{Math.floor(Math.random() * 50 + 10)}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">Last Update:</span>
              <span className="text-[var(--text-primary)]">
                {currentTime.toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}