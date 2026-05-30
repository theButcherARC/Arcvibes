// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SCORE_WEIGHTS } from './arcConfig';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export function formatUSDC(value: bigint | string | number, decimals = 6): string {
  const num = typeof value === 'bigint' ? Number(value) / 10 ** decimals : Number(value);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(num);
}

export type TxType = 'transfer' | 'swap' | 'mint' | 'approve' | 'contract_deploy' | 'gm' | 'gn' | 'unknown';

export function classifyTransaction(tx: {
  to: string | null;
  input: string;
  value: string;
}): TxType {
  const data = tx.input?.toLowerCase() || '';

  if (!tx.to) return 'contract_deploy';

  // Method signatures (first 4 bytes)
  const method = data.slice(0, 10);

  const SIGNATURES: Record<string, TxType> = {
    '0xa9059cbb': 'transfer',     // transfer(address,uint256)
    '0x23b872dd': 'transfer',     // transferFrom
    '0x095ea7b3': 'approve',      // approve(address,uint256)
    '0x38ed1739': 'swap',         // swapExactTokensForTokens
    '0x7ff36ab5': 'swap',         // swapExactETHForTokens
    '0x18cbafe5': 'swap',         // swapExactTokensForETH
    '0x40c10f19': 'mint',         // mint(address,uint256)
    '0xa0712d68': 'mint',         // mint(uint256)
    '0x6a627842': 'mint',         // mint(address)
    '0x4e71d92d': 'mint',         // claim
    '0x2d0335ab': 'gm',
    '0xf3f43703': 'gn',
  };

  if (SIGNATURES[method]) return SIGNATURES[method];
  if (tx.value && tx.value !== '0x0' && data === '0x') return 'transfer';
  if (data.length > 10) return 'unknown';
  return 'transfer';
}

export function calcActivityScore(txs: Array<{ type: TxType }>): number {
  return txs.reduce((sum, tx) => {
    return sum + (SCORE_WEIGHTS[tx.type] || SCORE_WEIGHTS.default);
  }, 0);
}

export function getRankLabel(rank: number): { label: string; color: string } {
  if (rank === 1) return { label: '🥇', color: 'text-yellow-400' };
  if (rank === 2) return { label: '🥈', color: 'text-gray-300' };
  if (rank === 3) return { label: '🥉', color: 'text-amber-600' };
  if (rank <= 10) return { label: `#${rank}`, color: 'text-arc-cyan' };
  return { label: `#${rank}`, color: 'text-arc-muted' };
}

export const TX_TYPE_CONFIG: Record<
  TxType,
  { label: string; color: string; bg: string; icon: string }
> = {
  transfer: { label: 'Transfer', color: 'text-arc-blue', bg: 'bg-arc-blue/10', icon: '↗' },
  swap:     { label: 'Swap',     color: 'text-arc-green', bg: 'bg-arc-green/10', icon: '⇄' },
  mint:     { label: 'Mint',     color: 'text-arc-purple', bg: 'bg-arc-purple/10', icon: '✦' },
  approve:  { label: 'Approve',  color: 'text-arc-orange', bg: 'bg-arc-orange/10', icon: '✓' },
  contract_deploy: { label: 'Deploy', color: 'text-arc-cyan', bg: 'bg-arc-cyan/10', icon: '⬡' },
  gm:       { label: 'GM',       color: 'text-yellow-400', bg: 'bg-yellow-400/10', icon: '☀' },
  gn:       { label: 'GN',       color: 'text-indigo-400', bg: 'bg-indigo-400/10', icon: '🌙' },
  unknown:  { label: 'Interact', color: 'text-arc-muted',  bg: 'bg-arc-muted/10', icon: '⬡' },
};
