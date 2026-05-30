'use client';
// src/components/ui/TxBadge.tsx
import { TX_TYPE_CONFIG, type TxType } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface Props {
  type: TxType;
  size?: 'sm' | 'md';
}

export default function TxBadge({ type, size = 'sm' }: Props) {
  const config = TX_TYPE_CONFIG[type] || TX_TYPE_CONFIG.unknown;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded font-mono font-bold tracking-wider uppercase',
        config.color,
        config.bg,
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
      )}
    >
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
}
