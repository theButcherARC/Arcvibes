'use client';
// src/components/ui/Header.tsx
import WalletConnect from '@/components/wallet/WalletConnect';
import type { WalletState } from '@/types';

interface Props {
  wallet: WalletState & {
    connect: () => Promise<void>;
    disconnect: () => void;
    switchToArc: () => Promise<void>;
  };
}

export default function Header({ wallet }: Props) {
  return (
    <header className="sticky top-0 z-40 bg-arc-bg/90 backdrop-blur-xl border-b border-arc-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9">
            <div className="absolute inset-0 rounded-xl bg-arc-cyan/20 border border-arc-cyan/40 glow-cyan" />
            <div className="absolute inset-0 flex items-center justify-center text-arc-cyan font-mono font-black text-sm">
              AV
            </div>
          </div>
          <div>
            <div className="font-mono font-black text-lg text-arc-text tracking-wider leading-none">
              ARC<span className="text-arc-cyan">VIBES</span>
            </div>
            <div className="text-[9px] font-mono text-arc-muted tracking-widest uppercase leading-none mt-0.5">
              Activity Dashboard
            </div>
          </div>
        </div>

        {/* Center: Network badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full
                        bg-arc-surface border border-arc-border">
          <div className="w-1.5 h-1.5 rounded-full bg-arc-green animate-pulse" />
          <span className="font-mono text-xs text-arc-muted">Arc Testnet</span>
          <span className="font-mono text-[10px] text-arc-dim">· Chain 5042002</span>
        </div>

        {/* Wallet */}
        <WalletConnect wallet={wallet} />
      </div>
    </header>
  );
}
