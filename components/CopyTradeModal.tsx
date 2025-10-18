'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface Trader {
  id: string;
  nickname: string;
  totalPnL: number;
  winRate: number;
}

interface CopyTradeModalProps {
  trader: Trader;
  onClose: () => void;
}

export function CopyTradeModal({ trader, onClose }: CopyTradeModalProps) {
  const { address } = useAccount();
  const [capital, setCapital] = useState('');
  const [maxDrawdown, setMaxDrawdown] = useState('20');
  const [maxPositionSize, setMaxPositionSize] = useState('50');
  const [dailyLossLimit, setDailyLossLimit] = useState('10');

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!capital || parseFloat(capital) <= 0) {
      alert('Please enter a valid capital amount');
      return;
    }

    try {
      // Mock contract interaction - replace with actual contract address and ABI
      writeContract({
        address: '0x0000000000000000000000000000000000000000',
        abi: [{
          name: 'startCopyTrading',
          type: 'function',
          stateMutability: 'payable',
          inputs: [
            { name: 'traderId', type: 'address' },
            { name: 'maxDrawdown', type: 'uint256' },
            { name: 'maxPositionSize', type: 'uint256' },
            { name: 'dailyLossLimit', type: 'uint256' },
          ],
          outputs: [],
        }],
        functionName: 'startCopyTrading',
        args: [
          trader.id as `0x${string}`,
          BigInt(maxDrawdown),
          BigInt(maxPositionSize),
          BigInt(dailyLossLimit),
        ],
        value: parseEther(capital),
      });
    } catch (error) {
      console.error('Error starting copy trade:', error);
      alert('Failed to start copy trading. Please try again.');
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-900 rounded-lg p-8 max-w-md w-full border border-gray-800">
          <div className="text-center">
            <div className="bg-green-500 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Copy Trading Active!</h3>
            <p className="text-gray-400 mb-6">
              You are now copying {trader.nickname}&apos;s trades with your configured risk settings.
            </p>
            <a
              href={`https://explorer.testnet.abs.xyz/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-400 text-sm mb-4 block"
            >
              View transaction on explorer →
            </a>
            <button
              onClick={onClose}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors w-full"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg p-8 max-w-md w-full border border-gray-800">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Copy {trader.nickname}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Capital to Allocate (ETH)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={capital}
              onChange={(e) => setCapital(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Max Drawdown (%)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={maxDrawdown}
              onChange={(e) => setMaxDrawdown(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Stop copying if losses exceed this percentage
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Max Position Size (%)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={maxPositionSize}
              onChange={(e) => setMaxPositionSize(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum percentage of capital per trade
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Daily Loss Limit (%)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={dailyLossLimit}
              onChange={(e) => setDailyLossLimit(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Stop trading for the day if losses exceed this
            </p>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-white mb-2">Fee Structure</h3>
            <p className="text-xs text-gray-400">
              You will pay 5-10% of profits generated through copy trading. 
              No fees on losses. Trader receives a portion of the fee.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending || isConfirming}
            className="w-full bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold disabled:bg-gray-700 disabled:cursor-not-allowed"
          >
            {isPending || isConfirming ? 'Processing...' : 'Start Copy Trading'}
          </button>
        </form>
      </div>
    </div>
  );
}
