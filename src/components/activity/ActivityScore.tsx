'use client';
// src/components/activity/ActivityScore.tsx

interface Props {
  score: number;
  txCount: number;
  gmScore: number;
}

function getScoreTier(score: number) {
  if (score >= 500) return { label: 'LEGENDARY', color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/40', icon: '👑' };
  if (score >= 200) return { label: 'ELITE', color: 'text-arc-purple', bg: 'bg-arc-purple/10', border: 'border-arc-purple/40', icon: '💎' };
  if (score >= 100) return { label: 'ACTIVE', color: 'text-arc-cyan', bg: 'bg-arc-cyan/10', border: 'border-arc-cyan/40', icon: '⚡' };
  if (score >= 50)  return { label: 'RISING', color: 'text-arc-green', bg: 'bg-arc-green/10', border: 'border-arc-green/40', icon: '🚀' };
  return { label: 'NEWCOMER', color: 'text-arc-muted', bg: 'bg-arc-muted/10', border: 'border-arc-muted/40', icon: '🌱' };
}

export default function ActivityScore({ score, txCount, gmScore }: Props) {
  const tier = getScoreTier(score);
  const totalScore = score + gmScore;
  const maxForBar = 500;
  const pct = Math.min((totalScore / maxForBar) * 100, 100);
  const nextTier = totalScore >= 500 ? 500 : totalScore >= 200 ? 500 : totalScore >= 100 ? 200 : totalScore >= 50 ? 100 : 50;
  const toNext = Math.max(0, nextTier - totalScore);

  return (
    <div className="card p-5 space-y-4 border-gradient scanline">
      <div className="flex items-center justify-between">
        <span className="font-mono font-bold text-arc-cyan text-sm tracking-wider">// ACTIVITY SCORE</span>
        <span className={`text-xs font-mono font-bold px-2 py-1 rounded border ${tier.color} ${tier.bg} ${tier.border}`}>
          {tier.icon} {tier.label}
        </span>
      </div>

      {/* Score display */}
      <div className="text-center py-2">
        <div className="text-5xl font-black font-mono text-arc-cyan text-glow-cyan">
          {totalScore.toLocaleString()}
        </div>
        <div className="text-arc-muted font-mono text-xs mt-1">TOTAL VIBES</div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] font-mono text-arc-muted">
          <span>Progress to next tier</span>
          <span>{toNext > 0 ? `${toNext} pts to go` : 'MAX TIER'}</span>
        </div>
        <div className="h-2 bg-arc-surface rounded-full overflow-hidden border border-arc-border">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #00D4FF, #8B5CF6)',
              boxShadow: '0 0 8px rgba(0, 212, 255, 0.5)',
            }}
          />
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-arc-border">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-6 rounded-full bg-arc-blue" />
          <div>
            <div className="text-arc-text font-mono font-bold text-sm">{score}</div>
            <div className="text-[10px] text-arc-muted font-mono">TX score ({txCount} txs)</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-6 rounded-full bg-arc-purple" />
          <div>
            <div className="text-arc-text font-mono font-bold text-sm">{gmScore}</div>
            <div className="text-[10px] text-arc-muted font-mono">GM/GN score</div>
          </div>
        </div>
      </div>
    </div>
  );
}
