'use client';

import { useState } from 'react';
import { XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import { DocumentDuplicateIcon, CheckIcon } from '@heroicons/react/24/solid';
import { formatUSD, formatPnL, getDirectionBiasText, type Trader } from '@/lib/api';

interface CopyTradeModalProps {
  trader: Trader;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number, leverage: number) => void;
}

export function CopyTradeModalNew({ trader, isOpen, onClose, onConfirm }: CopyTradeModalProps) {
  const [amount, setAmount] = useState(1000);
  const [leverage, setLeverage] = useState(2);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(trader.l1Address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const directionBias = getDirectionBiasText(trader.directionBias);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-80" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl mx-4 glass-card p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-white"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-green)] bg-clip-text text-transparent">
          COPY TRADER #{trader.accountIndex}
        </h2>

        {/* Trader Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg border border-[var(--border-color)]">
            <div className="text-sm text-[var(--text-secondary)]">Balance</div>
            <div className="text-xl font-bold mt-1">{formatUSD(trader.totalAssetValue)}</div>
          </div>
          
          <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg border border-[var(--border-color)]">
            <div className="text-sm text-[var(--text-secondary)]">Live PnL</div>
            <div className={`text-xl font-bold mt-1 ${trader.unrealizedPnl >= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
              {formatPnL(trader.unrealizedPnl)}
            </div>
          </div>
          
          <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg border border-[var(--border-color)]">
            <div className="text-sm text-[var(--text-secondary)]">Direction</div>
            <div className={`text-xl font-bold mt-1 ${directionBias.color}`}>
              {directionBias.text}
            </div>
          </div>
          
          <div className="bg-[var(--bg-tertiary)] p-4 rounded-lg border border-[var(--border-color)]">
            <div className="text-sm text-[var(--text-secondary)]">Positions</div>
            <div className="text-xl font-bold mt-1">{trader.openPositionsCount}</div>
          </div>
        </div>

        {/* Address */}
        <div className="mb-8">
          <label className="text-sm text-[var(--text-secondary)] uppercase tracking-wider block mb-2">
            Trader Address
          </label>
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-[var(--bg-tertiary)] p-3 rounded-lg border border-[var(--border-color)] font-mono text-sm">
              {trader.l1Address}
            </div>
            <button
              onClick={handleCopy}
              className="p-3 bg-[var(--bg-tertiary)] hover:bg-[var(--accent-green)] hover:text-black rounded-lg transition-all border border-[var(--border-color)]"
            >
              {copied ? (
                <CheckIcon className="w-5 h-5" />
              ) : (
                <DocumentDuplicateIcon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Copy Settings */}
        <div className="space-y-6 mb-8">
          <div>
            <label className="text-sm text-[var(--text-secondary)] uppercase tracking-wider block mb-2">
              Copy Amount (USD)
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={100}
                max={100000}
                step={100}
                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg px-4 py-3 text-white focus:border-[var(--accent-blue)] focus:outline-none"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[var(--text-secondary)]">
                USD
              </div>
            </div>
            <div className="flex justify-between mt-2">
              {[100, 500, 1000, 5000].map((value) => (
                <button
                  key={value}
                  onClick={() => setAmount(value)}
                  className="px-3 py-1 text-sm bg-[var(--bg-tertiary)] hover:bg-[var(--accent-blue)] hover:text-black rounded transition-all"
                >
                  ${value}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-[var(--text-secondary)] uppercase tracking-wider block mb-2">
              Leverage
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                min={1}
                max={10}
                step={1}
                className="flex-1 accent-[var(--accent-green)]"
              />
              <div className="w-16 text-center bg-[var(--bg-tertiary)] px-3 py-2 rounded-lg border border-[var(--border-color)] font-bold">
                {leverage}x
              </div>
            </div>
          </div>
        </div>

        {/* Warning */}
        <div className="flex items-start space-x-3 p-4 bg-orange-900/20 border border-orange-500/50 rounded-lg mb-8">
          <InformationCircleIcon className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-orange-200">
            <p className="font-bold mb-1">Risk Warning</p>
            <p>Copy trading carries significant risks. Past performance does not guarantee future results. Only invest what you can afford to lose.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-4">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-[var(--bg-tertiary)] hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded-lg transition-all border border-[var(--border-color)]"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(amount, leverage)}
            className="flex-1 px-6 py-3 bg-[var(--accent-green)] hover:bg-[var(--accent-blue)] text-black font-bold rounded-lg transition-all neon-glow-green"
          >
            Start Copying
          </button>
        </div>
      </div>
    </div>
  );
}