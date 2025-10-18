'use client';

import { use } from 'react';
import { Header } from '@/components/Header';
import { TraderProfile } from '@/components/TraderProfile';
import { useAccount } from 'wagmi';
import { redirect } from 'next/navigation';

export default function TraderPage({ params }: { params: Promise<{ id: string }> }) {
  const { isConnected } = useAccount();
  const resolvedParams = use(params);

  if (!isConnected) {
    redirect('/');
  }

  return (
    <div className="bg-black min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <TraderProfile traderId={resolvedParams.id} />
      </main>
    </div>
  );
}
