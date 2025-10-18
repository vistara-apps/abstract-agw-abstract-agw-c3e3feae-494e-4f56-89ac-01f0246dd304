'use client';

import { Header } from '@/components/Header';
import { Portfolio } from '@/components/Portfolio';
import { useAccount } from 'wagmi';
import { redirect } from 'next/navigation';

export default function PortfolioPage() {
  const { isConnected } = useAccount();

  if (!isConnected) {
    redirect('/');
  }

  return (
    <div className="bg-black min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Portfolio />
      </main>
    </div>
  );
}
