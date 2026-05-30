'use client';
// src/components/activity/GMPanel.tsx
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { UserStats } from '@/types';

interface Props {
  userStats: UserStats | null;
  hasGMed: boolean;
  hasGNed: boolean;
  txPending: boolean;
  contractDeployed: boolean;
  isRegistered: boolean;
  onGM: () => Promise<string | undefined>;
  onGN: () => Promise<string | undefined>;
  onRegister: (name: string) => Promise<string | undefined>;
  address: string | null;
}

export default function GMPanel({
  userStats, hasGMed, hasGNed, txPending, contractDeployed,
  isRegistered, onGM, onGN, onRegister, address,
}: Props) {
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [displayName, setDisplayName] = useState('');

  const handleTx = async (fn: () => Promise<string | undefined>) => {
    setTxError(null);
    setTxHash(null);
    try {
      const hash = await fn();
      if (hash) setTxHash(hash);
    } catch (err: unknown) {
      const msg = (err as { reason?: string; message?: string }).reason ||
                  (err as { message?: string }).message ||
                  'Transaction failed';
      setTxError(msg.length > 80 ? msg.slice(0, 80) + '...' : msg);
    }
  };

  if (!contractDeployed) {
    return (
      <div className="card p-6 border-arc-orange/30 bg-arc-orange/5">
        <div className="flex items-start gap-3">
          <span className="text-arc-orange text-xl">⚠️</span>
          <div>
            <div className="text-arc-orange font-mono font-bold text-sm mb-1">CONTRACT NOT DEPLOYED</div>
            <div className="text-arc-muted text-xs font-mono leading-relaxed">
              Set NEXT_PUBLIC_GM_CONTRACT_ADDRESS in .env.local after deploying the ArcVibesGM contract.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!address) {
    return (
      <div className="card p-6 text-center">
        <div className="text-4xl mb-3">🔌</div>
        <div className="text-arc-muted font-mono text-sm">Connect wallet to interact</div>
      </div>
    );
  }

  return (
    <div className="card p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-mono font-bold text-arc-cyan tracking-wider text-sm">// DAILY GREETINGS</h3>
        {userStats?.streak && userStats.streak > 1 && (
          <div className="flex items-center gap-1.5 text-arc-orange">
            <span className="text-sm">🔥</span>
            <span className="font-mono font-bold text-sm">{userStats.streak} day streak</span>
          </div>
        )}
      </div>

      {!isRegistered ? (
        <div className="space-y-3">
          <div className="text-xs text-arc-muted font-mono">Register to participate in GM/GN</div>
          {!showRegister ? (
            <button
              onClick={() => setShowRegister(true)}
              className="w-full btn-primary py-3 rounded-lg font-mono font-bold text-sm tracking-wider"
            >
              + REGISTER NOW
            </button>
          ) : (
            <div className="space-y-2">
              <input
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Enter display name (1-32 chars)..."
                maxLength={32}
                className="w-full bg-arc-surface border border-arc-border rounded-lg px-3 py-2.5
                           font-mono text-sm text-arc-text placeholder-arc-dim
                           focus:outline-none focus:border-arc-cyan/60 transition-colors"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleTx(() => onRegister(displayName))}
                  disabled={txPending || displayName.length === 0}
                  className="flex-1 btn-primary py-2.5 rounded-lg font-mono font-bold text-sm tracking-wider disabled:opacity-40"
                >
                  {txPending ? 'REGISTERING...' : 'REGISTER'}
                </button>
                <button
                  onClick={() => setShowRegister(false)}
                  className="px-4 py-2.5 rounded-lg bg-arc-surface border border-arc-border
                             text-arc-muted font-mono text-sm hover:border-arc-dim transition-colors"
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {/* GM Button */}
          <button
            onClick={() => handleTx(onGM)}
            disabled={txPending || hasGMed}
            className={cn(
              'relative py-4 rounded-xl font-mono font-bold tracking-wider text-base transition-all duration-300',
              hasGMed
                ? 'bg-yellow-400/10 border border-yellow-400/30 text-yellow-400/50 cursor-default'
                : 'bg-yellow-400/10 border border-yellow-400/40 text-yellow-400 hover:bg-yellow-400/20 hover:border-yellow-400/60',
              txPending && !hasGMed ? 'animate-pulse' : ''
            )}
          >
            <div className="text-2xl mb-1">☀️</div>
            <div>{hasGMed ? 'GMed ✓' : txPending ? 'SENDING...' : 'Say GM'}</div>
            <div className="text-[10px] mt-0.5 opacity-70">+10 pts{userStats?.streak && userStats.streak > 1 ? ` +${(userStats.streak - 1) * 5}` : ''}</div>
          </button>

          {/* GN Button */}
          <button
            onClick={() => handleTx(onGN)}
            disabled={txPending || hasGNed}
            className={cn(
              'relative py-4 rounded-xl font-mono font-bold tracking-wider text-base transition-all duration-300',
              hasGNed
                ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-400/50 cursor-default'
                : 'bg-indigo-500/10 border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/20 hover:border-indigo-500/60',
              txPending && !hasGNed ? 'animate-pulse' : ''
            )}
          >
            <div className="text-2xl mb-1">🌙</div>
            <div>{hasGNed ? 'GNed ✓' : txPending ? 'SENDING...' : 'Say GN'}</div>
            <div className="text-[10px] mt-0.5 opacity-70">+8 pts</div>
          </button>
        </div>
      )}

      {/* User stats mini */}
      {userStats && isRegistered && (
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-arc-border">
          <div className="text-center">
            <div className="text-arc-cyan font-mono font-bold">{userStats.totalGMs}</div>
            <div className="text-[10px] text-arc-muted font-mono uppercase tracking-wider">GMs</div>
          </div>
          <div className="text-center border-x border-arc-border">
            <div className="text-indigo-400 font-mono font-bold">{userStats.totalGNs}</div>
            <div className="text-[10px] text-arc-muted font-mono uppercase tracking-wider">GNs</div>
          </div>
          <div className="text-center">
            <div className="text-arc-purple font-mono font-bold">{userStats.score}</div>
            <div className="text-[10px] text-arc-muted font-mono uppercase tracking-wider">SCORE</div>
          </div>
        </div>
      )}

      {/* TX feedback */}
      {txHash && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-arc-green/10 border border-arc-green/30 animate-fade-in">
          <span className="text-arc-green text-sm">✓</span>
          <a
            href={`https://testnet.arcscan.app/tx/${txHash}`}
            target="_blank" rel="noopener noreferrer"
            className="text-arc-green font-mono text-xs hover:underline"
          >
            TX: {txHash.slice(0, 10)}...{txHash.slice(-6)}
          </a>
        </div>
      )}
      {txError && (
        <div className="p-2.5 rounded-lg bg-arc-red/10 border border-arc-red/30 animate-fade-in">
          <div className="text-arc-red font-mono text-xs">{txError}</div>
        </div>
      )}
    </div>
  );
}
