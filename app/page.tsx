'use client';

import { useAccount } from 'wagmi';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { SupabaseLeaderboard } from '@/components/SupabaseLeaderboard';
import { MarketTicker } from '@/components/MarketTicker';
import { Features } from '@/components/Features';
import { TradeNotifications } from '@/components/TradeNotifications';

export default function HomePage() {
  const { isConnected } = useAccount();

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        {/* Always show the leaderboard for demo purposes */}
        <SupabaseLeaderboard />
        <MarketTicker />
        <TradeNotifications />
      </main>
    </div>
  );
}
