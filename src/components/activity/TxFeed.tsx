'use client';
// src/components/activity/TxFeed.tsx
import { shortenAddress, formatTimestamp } from '@/lib/utils';
import { ARC_TESTNET } from '@/lib/arcConfig';
import TxBadge from '@/components/ui/TxBadge';
import type { Transaction } from '@/types';

interface Props {
  txs: Transaction[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  walletAddress: string | null;
}

export default function TxFeed({ txs, isLoading, error, onRefresh, walletAddress }: Props) {
  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-arc-border">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-arc-cyan text-sm tracking-wider">// TX HISTORY</span>
          {txs.length > 0 && (
            <span className="text-[10px] font-mono text-arc-muted bg-arc-surface px-2 py-0.5 rounded-full">
              {txs.length}
            </span>
          )}
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 text-xs text-arc-muted hover:text-arc-cyan
                     font-mono transition-colors disabled:opacity-50"
        >
          <svg
            className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          REFRESH
        </button>
      </div>

      {/* Content */}
      <div className="divide-y divide-arc-border/50">
        {isLoading && txs.length === 0 && (
          <div className="py-12 text-center">
            <div className="inline-block w-8 h-8 border-2 border-arc-cyan border-t-transparent
                           rounded-full animate-spin mb-3" />
            <div className="text-arc-muted font-mono text-sm">Scanning blocks...</div>
          </div>
        )}

        {error && (
          <div className="py-8 px-5 text-center">
            <div className="text-arc-red font-mono text-sm mb-2">⚠ {error}</div>
            <button onClick={onRefresh} className="text-arc-cyan font-mono text-xs hover:underline">
              Try again
            </button>
          </div>
        )}

        {!isLoading && !error && txs.length === 0 && (
          <div className="py-12 text-center">
            <div className="text-4xl mb-3 opacity-30">📭</div>
            <div className="text-arc-muted font-mono text-sm">No transactions found in recent blocks</div>
            <div className="text-arc-dim font-mono text-xs mt-1">Start transacting on Arc Testnet!</div>
          </div>
        )}

        {txs.map((tx, i) => {
          const isOut = walletAddress && tx.from.toLowerCase() === walletAddress.toLowerCase();
          return (
            <a
              key={tx.hash}
              href={`${ARC_TESTNET.explorerUrl}/tx/${tx.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-5 py-3.5 hover:bg-arc-surface/60
                         transition-all duration-150 group"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Direction indicator */}
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs
                              border transition-colors
                              ${isOut
                                ? 'border-arc-orange/40 bg-arc-orange/10 text-arc-orange'
                                : 'border-arc-green/40 bg-arc-green/10 text-arc-green'
                              }`}>
                {isOut ? '↑' : '↓'}
              </div>

              {/* Main content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <TxBadge type={tx.type} />
                  <span className="text-arc-muted font-mono text-[10px] hidden sm:block">
                    {isOut ? `→ ${shortenAddress(tx.to || '0x0000')}` : `← ${shortenAddress(tx.from)}`}
                  </span>
                </div>
                <div className="font-mono text-[10px] text-arc-dim group-hover:text-arc-muted transition-colors">
                  {tx.hash.slice(0, 16)}...{tx.hash.slice(-8)}
                </div>
              </div>

              {/* Time */}
              <div className="flex-shrink-0 text-right">
                <div className="text-arc-muted font-mono text-[10px]">
                  {formatTimestamp(tx.timestamp)}
                </div>
                <div className="text-[10px] font-mono text-arc-dim mt-0.5">
                  #{tx.blockNumber.toLocaleString()}
                </div>
              </div>

              {/* Arrow */}
              <svg
                className="w-4 h-4 text-arc-dim group-hover:text-arc-cyan transition-colors flex-shrink-0"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </a>
          );
        })}
      </div>
    </div>
  );
}
