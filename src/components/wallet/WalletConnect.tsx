'use client';
// src/components/wallet/WalletConnect.tsx
import { useState } from 'react';
import { shortenAddress } from '@/lib/utils';
import { ARC_TESTNET } from '@/lib/arcConfig';
import type { WalletState } from '@/types';

interface Props {
  wallet: WalletState & {
    connect: () => Promise<void>;
    disconnect: () => void;
    switchToArc: () => Promise<void>;
  };
}

export default function WalletConnect({ wallet }: Props) {
  const [showMenu, setShowMenu] = useState(false);

  if (!wallet.isConnected) {
    return (
      <button
        onClick={wallet.connect}
        disabled={wallet.isConnecting}
        className="btn-primary px-5 py-2.5 rounded-lg font-mono text-sm font-bold tracking-wider
                   flex items-center gap-2 transition-all duration-200"
      >
        {wallet.isConnecting ? (
          <>
            <span className="inline-block w-4 h-4 border-2 border-arc-cyan border-t-transparent rounded-full animate-spin" />
            CONNECTING...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
              <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
              <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
            </svg>
            CONNECT WALLET
          </>
        )}
      </button>
    );
  }

  return (
    <div className="relative">
      {!wallet.isCorrectNetwork && (
        <button
          onClick={wallet.switchToArc}
          className="mr-3 px-4 py-2 rounded-lg bg-arc-orange/10 border border-arc-orange/40
                     text-arc-orange text-xs font-mono font-bold tracking-wider
                     hover:bg-arc-orange/20 transition-all animate-pulse-slow"
        >
          ⚠ WRONG NETWORK
        </button>
      )}

      <button
        onClick={() => setShowMenu(!showMenu)}
        className="relative flex items-center gap-2.5 px-4 py-2.5 rounded-lg
                   bg-arc-surface border border-arc-border
                   hover:border-arc-cyan/40 transition-all duration-200 group"
      >
        {wallet.isCorrectNetwork && (
          <div className="pulse-dot" />
        )}
        <div className="text-left">
          <div className="text-xs text-arc-muted font-mono leading-none mb-0.5">
            {wallet.isCorrectNetwork ? 'Arc Testnet' : `Chain ${wallet.chainId}`}
          </div>
          <div className="text-sm text-arc-text font-mono font-bold tracking-wider group-hover:text-arc-cyan transition-colors">
            {shortenAddress(wallet.address!)}
          </div>
        </div>
        {wallet.balance && (
          <div className="hidden sm:block text-right border-l border-arc-border pl-2.5">
            <div className="text-xs text-arc-muted font-mono leading-none mb-0.5">Balance</div>
            <div className="text-sm text-arc-green font-mono font-bold">
              {parseFloat(wallet.balance).toFixed(4)} USDC
            </div>
          </div>
        )}
        <svg
          className={`w-4 h-4 text-arc-muted transition-transform ${showMenu ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {showMenu && (
        <div className="absolute right-0 top-full mt-2 w-56 card p-1 z-50 animate-fade-in">
          <a
            href={`${ARC_TESTNET.explorerUrl}/address/${wallet.address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-arc-muted
                       hover:text-arc-text hover:bg-arc-surface rounded-lg transition-all font-mono"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15,3 21,3 21,9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            View on Explorer
          </a>
          <button
            onClick={() => { navigator.clipboard.writeText(wallet.address!); setShowMenu(false); }}
            className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-arc-muted
                       hover:text-arc-text hover:bg-arc-surface rounded-lg transition-all font-mono"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
            Copy Address
          </button>
          <div className="my-1 border-t border-arc-border" />
          <button
            onClick={() => { wallet.disconnect(); setShowMenu(false); }}
            className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-arc-red
                       hover:bg-arc-red/10 rounded-lg transition-all font-mono"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Disconnect
          </button>
        </div>
      )}

      {showMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
      )}
    </div>
  );
}
