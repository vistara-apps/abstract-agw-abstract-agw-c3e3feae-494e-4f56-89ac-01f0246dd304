'use client';

import { useState } from 'react';
import { formatUSD, formatPnL, getDirectionBiasText, type Trader } from '@/lib/api';
import { getCopyTradeService } from '@/lib/copyTradeService';

interface TerminalCopyModalProps {
  trader: Trader;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (copyTradeId: string) => void;
}

export function TerminalCopyModal({ trader, isOpen, onClose, onConfirm }: TerminalCopyModalProps) {
  const [amount, setAmount] = useState(1000);
  const [leverage, setLeverage] = useState(2);
  const [autoMirror, setAutoMirror] = useState(true);
  const [positionSizeMethod, setPositionSizeMethod] = useState<'fixed' | 'percentage' | 'proportional'>('proportional');
  const [stopLoss, setStopLoss] = useState<number | undefined>(undefined);
  const [takeProfit, setTakeProfit] = useState<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [executionMode, setExecutionMode] = useState<'simulated' | 'real'>('simulated');

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(trader.l1Address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExecute = async () => {
    setExecuting(true);
    
    try {
      // Create copy trade using the service
      const copyTradeService = getCopyTradeService();
      const copyTrade = await copyTradeService.createCopyTrade({
        copierAddress: 'user_wallet_address', // TODO: Get from wallet connection
        targetAccountIndex: trader.accountIndex,
        amountUsd: amount,
        leverage: leverage,
        autoMirror: autoMirror,
        positionSizeMethod: positionSizeMethod,
        stopLossPercent: stopLoss,
        takeProfitPercent: takeProfit
      });

      if (copyTrade && copyTrade.id) {
        onConfirm(copyTrade.id);
      }
    } catch (error) {
      console.error('Failed to create copy trade:', error);
    } finally {
      setExecuting(false);
    }
  };

  const directionBias = getDirectionBiasText(trader.directionBias);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--black)] bg-opacity-95">
      <div className="w-full max-w-5xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Terminal Window */}
        <div className="terminal-card">
          <div className="terminal-header">
            <span className="terminal-prompt">$</span>
            <span>./copy-trader --account={trader.accountIndex} --mode={executionMode}</span>
            <button
              onClick={onClose}
              className="ml-auto text-[var(--text-secondary)] hover:text-[var(--red-primary)] transition-colors"
            >
              [CTRL+C]
            </button>
          </div>
          
          <div className="terminal-body space-y-6">
            {/* Trader Info Display */}
            <div className="text-xs text-[var(--text-secondary)] space-y-1">
              <div>// COPY TRADING CONFIGURATION</div>
              <div>// TARGET_ACCOUNT: {trader.accountIndex}</div>
              <div>// WALLET: {trader.l1Address}</div>
              <div>// LAST_UPDATED: {new Date(trader.lastUpdated).toISOString()}</div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="data-ticker">
                <div className="ticker-label">BALANCE_USD</div>
                <div className="ticker-value text-lg">{formatUSD(trader.totalAssetValue)}</div>
              </div>
              <div className="data-ticker">
                <div className="ticker-label">UNREALIZED_PNL</div>
                <div className={`ticker-value text-lg ${trader.unrealizedPnl >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}`}>
                  {formatPnL(trader.unrealizedPnl)}
                </div>
              </div>
              <div className="data-ticker">
                <div className="ticker-label">DIRECTION_BIAS</div>
                <div className={`ticker-value text-lg ${directionBias.color}`}>
                  {trader.directionBias}%
                </div>
              </div>
              <div className="data-ticker">
                <div className="ticker-label">OPEN_POSITIONS</div>
                <div className="ticker-value text-lg">{trader.openPositionsCount}</div>
              </div>
            </div>

            {/* Address Section */}
            <div className="space-y-2">
              <div className="text-[var(--text-secondary)] text-xs">TARGET_WALLET_ADDRESS:</div>
              <div className="command-input">
                <span className="terminal-prompt">&gt;</span>
                <div className="flex-1 text-[var(--green-primary)]">{trader.l1Address}</div>
                <button
                  onClick={handleCopy}
                  className="text-[var(--text-secondary)] hover:text-[var(--green-primary)] transition-colors text-xs"
                >
                  {copied ? '[COPIED]' : '[COPY]'}
                </button>
              </div>
            </div>

            {/* Configuration */}
            <div className="space-y-4">
              <div className="text-[var(--text-secondary)] text-xs">// CAPITAL ALLOCATION</div>
              
              <div className="space-y-2">
                <div className="text-[var(--text-tertiary)] text-xs">AMOUNT_USD:</div>
                <div className="command-input">
                  <span className="terminal-prompt">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    min={100}
                    max={100000}
                    step={100}
                    className="command-field"
                  />
                  <span className="text-[var(--text-secondary)]">USD</span>
                </div>
                <div className="flex space-x-2">
                  {[100, 500, 1000, 5000, 10000].map((value) => (
                    <button
                      key={value}
                      onClick={() => setAmount(value)}
                      className={`text-xs px-2 py-1 transition-colors ${
                        amount === value 
                          ? 'text-[var(--green-primary)] bg-[var(--dark-gray)]' 
                          : 'text-[var(--text-secondary)] hover:text-[var(--green-primary)]'
                      }`}
                    >
                      ${value}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[var(--text-tertiary)] text-xs">LEVERAGE_MULTIPLIER:</div>
                <div className="command-input">
                  <span className="terminal-prompt">x</span>
                  <input
                    type="range"
                    value={leverage}
                    onChange={(e) => setLeverage(Number(e.target.value))}
                    min={1}
                    max={10}
                    step={1}
                    className="flex-1 accent-[var(--green-primary)]"
                  />
                  <span className="text-[var(--green-primary)] font-bold">{leverage}x</span>
                </div>
              </div>
            </div>

            {/* Auto Mirror Configuration */}
            <div className="space-y-4">
              <div className="text-[var(--text-secondary)] text-xs">// AUTO MIRROR SETTINGS</div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setAutoMirror(!autoMirror)}
                  className={`command-input justify-between ${autoMirror ? 'border-[var(--green-primary)]' : ''}`}
                >
                  <span className="text-xs">AUTO_MIRROR_TRADES</span>
                  <span className={`text-xs ${autoMirror ? 'text-[var(--green-primary)]' : 'text-[var(--text-secondary)]'}`}>
                    [{autoMirror ? 'ON' : 'OFF'}]
                  </span>
                </button>
              </div>

              {autoMirror && (
                <>
                  <div className="space-y-2">
                    <div className="text-[var(--text-tertiary)] text-xs">POSITION_SIZE_METHOD:</div>
                    <div className="flex space-x-2">
                      {(['proportional', 'fixed', 'percentage'] as const).map((method) => (
                        <button
                          key={method}
                          onClick={() => setPositionSizeMethod(method)}
                          className={`text-xs px-3 py-2 transition-colors flex-1 ${
                            positionSizeMethod === method 
                              ? 'text-[var(--green-primary)] bg-[var(--dark-gray)] border border-[var(--green-primary)]' 
                              : 'text-[var(--text-secondary)] hover:text-[var(--green-primary)] border border-[var(--medium-gray)]'
                          }`}
                        >
                          {method.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <div className="text-[var(--text-tertiary)] text-xs mt-1">
                      {positionSizeMethod === 'proportional' && '// Mirror position sizes proportional to your capital'}
                      {positionSizeMethod === 'fixed' && '// Fixed USD amount per position'}
                      {positionSizeMethod === 'percentage' && '// Percentage of your capital per position'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-[var(--text-tertiary)] text-xs">STOP_LOSS_%:</div>
                      <div className="command-input">
                        <span className="terminal-prompt">-</span>
                        <input
                          type="number"
                          value={stopLoss || ''}
                          onChange={(e) => setStopLoss(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="Optional"
                          min={1}
                          max={50}
                          step={1}
                          className="command-field"
                        />
                        <span className="text-[var(--text-secondary)]">%</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[var(--text-tertiary)] text-xs">TAKE_PROFIT_%:</div>
                      <div className="command-input">
                        <span className="terminal-prompt">+</span>
                        <input
                          type="number"
                          value={takeProfit || ''}
                          onChange={(e) => setTakeProfit(e.target.value ? Number(e.target.value) : undefined)}
                          placeholder="Optional"
                          min={1}
                          max={200}
                          step={5}
                          className="command-field"
                        />
                        <span className="text-[var(--text-secondary)]">%</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Execution Mode */}
            <div className="space-y-4">
              <div className="text-[var(--text-secondary)] text-xs">// EXECUTION MODE</div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setExecutionMode('simulated')}
                  className={`flex-1 command-input justify-center ${
                    executionMode === 'simulated' 
                      ? 'border-[var(--green-primary)] text-[var(--green-primary)]' 
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="text-xs">SIMULATED</span>
                </button>
                <button
                  onClick={() => setExecutionMode('real')}
                  disabled
                  className="flex-1 command-input justify-center text-[var(--text-secondary)] opacity-50 cursor-not-allowed"
                >
                  <span className="text-xs">REAL [COMING SOON]</span>
                </button>
              </div>
            </div>

            {/* Risk Warning */}
            <div className="terminal-card bg-[var(--red-dim)] border-[var(--red-primary)]">
              <div className="terminal-body text-xs space-y-1">
                <div className="text-[var(--red-primary)]">// RISK_WARNING</div>
                <div className="text-[var(--text-secondary)]">
                  {executionMode === 'simulated' ? (
                    <>
                      SIMULATED_MODE: No real funds at risk<br />
                      Trades will be recorded for analysis only<br />
                      Switch to REAL mode to execute actual trades
                    </>
                  ) : (
                    <>
                      COPY_TRADING_INVOLVES_SIGNIFICANT_RISK_OF_LOSS<br />
                      PAST_PERFORMANCE_DOES_NOT_GUARANTEE_FUTURE_RESULTS<br />
                      ONLY_INVEST_WHAT_YOU_CAN_AFFORD_TO_LOSE
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Execution Commands */}
            <div className="space-y-3">
              <div className="text-[var(--text-secondary)] text-xs">// EXECUTION_COMMANDS</div>
              
              <div className="flex space-x-4">
                <button
                  onClick={onClose}
                  className="flex-1 command-input justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span>./cancel --force</span>
                </button>
                
                <button
                  onClick={handleExecute}
                  disabled={executing}
                  className="flex-1 command-input justify-center text-[var(--green-primary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {executing ? (
                    <span className="typing-text">./executing...</span>
                  ) : (
                    <span>./execute --confirm {executionMode === 'simulated' ? '--simulate' : ''}</span>
                  )}
                </button>
              </div>
            </div>

            {/* Execution Log */}
            {executing && (
              <div className="terminal-card bg-[var(--near-black)]">
                <div className="terminal-body text-xs space-y-1">
                  <div className="text-[var(--green-primary)]">// EXECUTION_LOG</div>
                  <div className="text-[var(--text-secondary)]">
                    [{new Date().toISOString()}] INFO: Initializing copy trade configuration...<br />
                    [{new Date().toISOString()}] INFO: Validating target trader...<br />
                    [{new Date().toISOString()}] INFO: Subscribing to WebSocket updates...<br />
                    <span className="typing-text">
                      [{new Date().toISOString()}] INFO: Setting up auto-mirror system...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
