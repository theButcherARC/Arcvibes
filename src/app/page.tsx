'use client';
// src/app/page.tsx
import { useWallet } from '@/hooks/useWallet';
import { useTransactions } from '@/hooks/useTransactions';
import { useGMContract } from '@/hooks/useGMContract';
import Header from '@/components/ui/Header';
import Hero from '@/components/ui/Hero';
import StatCard from '@/components/ui/StatCard';
import GMPanel from '@/components/activity/GMPanel';
import TxFeed from '@/components/activity/TxFeed';
import ActivityScore from '@/components/activity/ActivityScore';
import Leaderboard from '@/components/leaderboard/Leaderboard';
import { ARC_TESTNET } from '@/lib/arcConfig';

export default function Home() {
  const wallet = useWallet();
  const txFeed = useTransactions(wallet.address);
  const gm = useGMContract(wallet.address, wallet.signer, wallet.provider);

  const isConnected = wallet.isConnected && wallet.isCorrectNetwork;

  return (
    <div className="min-h-screen bg-arc-bg bg-grid">
      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]
                       bg-arc-cyan/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px]
                       bg-arc-purple/5 blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Header wallet={wallet} />

        {!wallet.isConnected ? (
          <Hero onConnect={wallet.connect} isConnecting={wallet.isConnecting} />
        ) : !wallet.isCorrectNetwork ? (
          /* Wrong network prompt */
          <div className="max-w-xl mx-auto px-4 py-20 text-center">
            <div className="text-5xl mb-6">⛓️</div>
            <h2 className="font-mono font-bold text-xl text-arc-text mb-3">Wrong Network</h2>
            <p className="text-arc-muted font-mono text-sm mb-6">
              Please switch to Arc Testnet (Chain ID: 5042002) to use ArcVibes.
            </p>
            <button
              onClick={wallet.switchToArc}
              className="btn-primary px-8 py-3 rounded-xl font-mono font-bold tracking-wider text-sm"
            >
              SWITCH TO ARC TESTNET
            </button>
          </div>
        ) : (
          /* Dashboard */
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            {/* Welcome bar */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-mono font-black text-xl text-arc-text">
                  GM <span className="text-arc-cyan">anon</span> 👋
                </h2>
                <p className="text-arc-muted font-mono text-xs mt-0.5">
                  Your Arc Testnet activity at a glance
                </p>
              </div>
              <a
                href={`${ARC_TESTNET.explorerUrl}/address/${wallet.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-arc-muted
                           hover:text-arc-cyan transition-colors"
              >
                View on Explorer
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15,3 21,3 21,9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
              <StatCard
                label="Transactions"
                value={txFeed.txs.length}
                color="cyan"
                subtitle="Recent blocks"
                icon={<span>⟲</span>}
              />
              <StatCard
                label="TX Score"
                value={txFeed.activityScore}
                color="blue"
                subtitle="From on-chain activity"
                icon={<span>⚡</span>}
              />
              <StatCard
                label="GM Streak"
                value={gm.userStats?.streak ?? 0}
                color="orange"
                subtitle={`Best: ${gm.userStats?.longestStreak ?? 0} days`}
                icon={<span>🔥</span>}
              />
              <StatCard
                label="GM Score"
                value={gm.userStats?.score ?? 0}
                color="purple"
                subtitle="From GM/GN activity"
                icon={<span>☀</span>}
              />
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Left column */}
              <div className="lg:col-span-2 space-y-5 animate-fade-in">
                <ActivityScore
                  score={txFeed.activityScore}
                  txCount={txFeed.txs.length}
                  gmScore={gm.userStats?.score ?? 0}
                />
                <TxFeed
                  txs={txFeed.txs}
                  isLoading={txFeed.isLoading}
                  error={txFeed.error}
                  onRefresh={txFeed.refresh}
                  walletAddress={wallet.address}
                />
              </div>

              {/* Right column */}
              <div className="space-y-5 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                <GMPanel
                  userStats={gm.userStats}
                  hasGMed={gm.hasGMed}
                  hasGNed={gm.hasGNed}
                  txPending={gm.txPending}
                  contractDeployed={gm.contractDeployed}
                  isRegistered={gm.userStats?.registered ?? false}
                  onGM={gm.sayGM}
                  onGN={gm.sayGN}
                  onRegister={gm.register}
                  address={wallet.address}
                />
                <Leaderboard
                  entries={gm.leaderboard}
                  currentAddress={wallet.address}
                  isLoading={gm.isLoading}
                  contractDeployed={gm.contractDeployed}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-arc-border/50">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-arc-green animate-pulse" />
                <span className="text-arc-dim font-mono text-[10px]">Arc Testnet · Live</span>
              </div>
              <div className="font-mono text-[10px] text-arc-dim">
                Built for Arc Testnet · Chain ID 5042002
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
