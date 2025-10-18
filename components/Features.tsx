'use client';

import { CheckCircleIcon } from '@heroicons/react/24/solid';

const features = [
  'Curated trader leaderboard with verified performance',
  'Detailed on-chain analytics and risk metrics',
  'One-click copy trading with capital allocation',
  'Automated risk management and stop-loss triggers',
  'Gasless transactions via Abstract Global Wallet',
  'Only pay fees on profitable trades (5-10%)',
];

export function Features() {
  return (
    <div className="bg-black py-20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Why Choose Perpetual Pulse?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start space-x-3">
              <CheckCircleIcon className="h-6 w-6 text-green-500 flex-shrink-0 mt-1" />
              <p className="text-gray-300">{feature}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
