// src/types/index.ts

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  isCorrectNetwork: boolean;
  balance: string | null;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string | null;
  value: string;
  input: string;
  blockNumber: number;
  timestamp: number;
  type: import('@/lib/utils').TxType;
  status: 'success' | 'failed' | 'pending';
  gasUsed?: string;
}

export interface UserStats {
  totalGMs: number;
  totalGNs: number;
  streak: number;
  longestStreak: number;
  lastGreetingDay: number;
  score: number;
  displayName: string;
  registered: boolean;
}

export interface LeaderboardEntry {
  address: string;
  rank: number;
  stats: UserStats;
}

export interface GreetingEvent {
  user: string;
  greetingType: 0 | 1; // 0=GM, 1=GN
  timestamp: number;
  day: number;
}

export interface ActivityFeed {
  txs: Transaction[];
  isLoading: boolean;
  error: string | null;
}
