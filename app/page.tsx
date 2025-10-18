'use client';

import { useAccount } from 'wagmi';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { TraderLeaderboard } from '@/components/TraderLeaderboard';
import { Features } from '@/components/Features';

export default function HomePage() {
  const { isConnected } = useAccount();

  return (
    <div className="bg-black min-h-screen">
      <Header />
      <main>
        {!isConnected ? (
          <>
            <Hero />
            <Features />
          </>
        ) : (
          <TraderLeaderboard />
        )}
      </main>
    </div>
  );
}
