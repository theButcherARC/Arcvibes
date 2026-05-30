'use client';
// src/components/ui/Hero.tsx

interface Props {
  onConnect: () => void;
  isConnecting: boolean;
}

export default function Hero({ onConnect, isConnecting }: Props) {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 py-16">
      {/* Glowing orb */}
      <div className="relative mb-10">
        <div className="absolute -inset-8 rounded-full bg-arc-cyan/10 blur-3xl" />
        <div className="absolute -inset-4 rounded-full bg-arc-purple/10 blur-2xl" />
        <div className="relative w-24 h-24 rounded-2xl border border-arc-cyan/40 bg-arc-cyan/10
                       flex items-center justify-center glow-cyan">
          <span className="font-mono font-black text-3xl text-arc-cyan text-glow-cyan">AV</span>
        </div>
      </div>

      {/* Title */}
      <h1 className="text-5xl sm:text-6xl font-black font-mono tracking-tight mb-4">
        <span className="text-arc-text">ARC</span>
        <span className="text-arc-cyan text-glow-cyan">VIBES</span>
      </h1>

      <p className="text-arc-muted font-mono text-sm sm:text-base mb-2 max-w-md">
        Your on-chain activity dashboard for Arc Testnet.
        Track transactions, earn GM points, climb the leaderboard.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-mono
                      text-arc-dim mb-10">
        <span className="flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-arc-green inline-block" />
          Real-time TX tracking
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-arc-cyan inline-block" />
          Daily GM/GN rewards
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-arc-purple inline-block" />
          Global leaderboard
        </span>
      </div>

      {/* CTA */}
      <button
        onClick={onConnect}
        disabled={isConnecting}
        className="relative px-10 py-4 rounded-xl font-mono font-bold text-base tracking-wider
                   bg-arc-cyan/10 border border-arc-cyan/50 text-arc-cyan
                   hover:bg-arc-cyan/20 hover:border-arc-cyan/80 hover:shadow-glow-cyan
                   transition-all duration-300 disabled:opacity-50 group"
      >
        <span className="relative z-10">
          {isConnecting ? (
            <span className="flex items-center gap-2">
              <span className="inline-block w-4 h-4 border-2 border-arc-cyan border-t-transparent rounded-full animate-spin" />
              CONNECTING...
            </span>
          ) : (
            'CONNECT WALLET → START'
          )}
        </span>
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-arc-cyan/0 via-arc-cyan/5 to-arc-cyan/0
                       opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>

      <p className="text-arc-dim font-mono text-[10px] mt-4">
        MetaMask or Rabby Wallet · Arc Testnet (Chain ID: 5042002)
      </p>

      {/* Chain details */}
      <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl w-full">
        {[
          { label: 'Network', value: 'Arc Testnet' },
          { label: 'Chain ID', value: '5042002' },
          { label: 'Gas Token', value: 'USDC' },
          { label: 'Finality', value: 'Sub-second' },
        ].map(item => (
          <div key={item.label} className="card p-3 text-center">
            <div className="text-arc-muted font-mono text-[10px] uppercase tracking-wider mb-1">{item.label}</div>
            <div className="font-mono font-bold text-sm text-arc-cyan">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
