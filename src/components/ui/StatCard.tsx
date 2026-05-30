'use client';
// src/components/ui/StatCard.tsx
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface Props {
  label: string;
  value: string | number;
  icon?: ReactNode;
  color?: 'cyan' | 'purple' | 'green' | 'orange';
  subtitle?: string;
  className?: string;
}

const colorMap = {
  cyan: 'text-arc-cyan border-arc-cyan/30 bg-arc-cyan/5',
  purple: 'text-arc-purple border-arc-purple/30 bg-arc-purple/5',
  green: 'text-arc-green border-arc-green/30 bg-arc-green/5',
  orange: 'text-arc-orange border-arc-orange/30 bg-arc-orange/5',
};

export default function StatCard({ label, value, icon, color = 'cyan', subtitle, className }: Props) {
  return (
    <div
      className={cn(
        'card p-4 flex flex-col gap-1 relative overflow-hidden transition-all duration-300 hover:border-opacity-60',
        className
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-arc-muted font-mono tracking-wider uppercase">{label}</span>
        {icon && (
          <div className={cn('w-8 h-8 rounded-lg border flex items-center justify-center text-base', colorMap[color])}>
            {icon}
          </div>
        )}
      </div>
      <div className={cn('text-2xl font-bold font-mono text-glow-cyan', `text-arc-${color}`)}>
        {value}
      </div>
      {subtitle && (
        <div className="text-xs text-arc-muted font-mono">{subtitle}</div>
      )}

      {/* Corner accent */}
      <div
        className={cn(
          'absolute -top-4 -right-4 w-16 h-16 rounded-full opacity-10 blur-xl',
          color === 'cyan' ? 'bg-arc-cyan' :
          color === 'purple' ? 'bg-arc-purple' :
          color === 'green' ? 'bg-arc-green' : 'bg-arc-orange'
        )}
      />
    </div>
  );
}
