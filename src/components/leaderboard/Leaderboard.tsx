'use client';
// src/components/leaderboard/Leaderboard.tsx
import { shortenAddress, getRankLabel } from '@/lib/utils';
import { ARC_TESTNET } from '@/lib/arcConfig';
import type { LeaderboardEntry } from '@/types';

interface Props {
  entries: LeaderboardEntry[];
  currentAddress: string | null;
  isLoading: boolean;
  contractDeployed: boolean;
}

export default function Leaderboard({ entries, currentAddress, isLoading, contractDeployed }: Props) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-arc-border">
        <span className="font-mono font-bold text-arc-purple text-sm tracking-wider">// LEADERBOARD</span>
        <span className="text-[10px] font-mono text-arc-muted">{entries.length} players</span>
      </div>

      <div className="divide-y divide-arc-border/50">
        {!contractDeployed && (
          <div className="py-8 px-5 text-center">
            <div className="text-arc-muted font-mono text-xs">Deploy contract to enable rankings</div>
          </div>
        )}

        {contractDeployed && isLoading && (
          <div className="py-8 text-center">
            <div className="inline-block w-6 h-6 border-2 border-arc-purple border-t-transparent
                           rounded-full animate-spin" />
          </div>
        )}

        {contractDeployed && !isLoading && entries.length === 0 && (
          <div className="py-8 text-center">
            <div className="text-3xl mb-2 opacity-30">🏆</div>
            <div className="text-arc-muted font-mono text-sm">No players yet. Be first!</div>
          </div>
        )}

        {entries.slice(0, 10).map((entry, i) => {
          const rank = getRankLabel(entry.rank);
          const isMe = currentAddress?.toLowerCase() === entry.address.toLowerCase();

          return (
            <div
              key={entry.address}
              className={`flex items-center gap-3 px-5 py-3.5 transition-all duration-150
                         ${isMe ? 'bg-arc-cyan/5 border-l-2 border-arc-cyan' : 'hover:bg-arc-surface/40'}`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Rank */}
              <div className={`w-8 text-center font-mono font-bold text-sm ${rank.color}`}>
                {rank.label}
              </div>

              {/* Avatar + name */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`font-mono text-sm font-bold truncate
                                   ${isMe ? 'text-arc-cyan' : 'text-arc-text'}`}>
                    {entry.stats.displayName || shortenAddress(entry.address)}
                  </span>
                  {isMe && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded
                                     bg-arc-cyan/15 text-arc-cyan border border-arc-cyan/30">
                      YOU
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-[10px] text-arc-muted font-mono">
                    ☀ {entry.stats.totalGMs} GM
                  </span>
                  <span className="text-[10px] text-arc-muted font-mono">
                    🌙 {entry.stats.totalGNs} GN
                  </span>
                  {entry.stats.streak > 1 && (
                    <span className="text-[10px] text-arc-orange font-mono">
                      🔥 {entry.stats.streak}
                    </span>
                  )}
                </div>
              </div>

              {/* Score */}
              <div className="text-right">
                <div className={`font-mono font-bold text-sm ${isMe ? 'text-arc-cyan' : 'text-arc-purple'}`}>
                  {entry.stats.score.toLocaleString()}
                </div>
                <div className="text-[10px] text-arc-muted font-mono">pts</div>
              </div>

              {/* Explorer link */}
              <a
                href={`${ARC_TESTNET.explorerUrl}/address/${entry.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 text-arc-dim hover:text-arc-muted transition-colors"
                onClick={e => e.stopPropagation()}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15,3 21,3 21,9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
