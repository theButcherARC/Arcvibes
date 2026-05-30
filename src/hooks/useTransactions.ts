'use client';
// src/hooks/useTransactions.ts
import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { ARC_TESTNET } from '@/lib/arcConfig';
import { classifyTransaction } from '@/lib/utils';
import type { Transaction, ActivityFeed } from '@/types';

const RPC_URL = ARC_TESTNET.rpcUrl;

async function fetchRPC(method: string, params: unknown[]) {
  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.result;
}

export function useTransactions(address: string | null): ActivityFeed & {
  refresh: () => void;
  activityScore: number;
} {
  const [feed, setFeed] = useState<ActivityFeed>({
    txs: [],
    isLoading: false,
    error: null,
  });
  const [activityScore, setActivityScore] = useState(0);

  const fetchTransactions = useCallback(async () => {
    if (!address) {
      setFeed({ txs: [], isLoading: false, error: null });
      return;
    }

    setFeed(f => ({ ...f, isLoading: true, error: null }));

    try {
      // Get latest block number
      const latestBlockHex = await fetchRPC('eth_blockNumber', []);
      const latestBlock = parseInt(latestBlockHex, 16);

      // Scan last 500 blocks for transactions from/to address
      const scanFrom = Math.max(0, latestBlock - 500);
      const logs: Transaction[] = [];

      // Use eth_getLogs for efficiency if possible, or scan blocks
      // Since Arc testnet may not have full index, we check recent blocks
      const blockPromises: Promise<void>[] = [];
      const BATCH_SIZE = 20;
      const blockEnd = latestBlock;
      const blockStart = Math.max(0, blockEnd - BATCH_SIZE);

      for (let b = blockEnd; b >= blockStart && logs.length < 15; b--) {
        blockPromises.push(
          fetchRPC('eth_getBlockByNumber', [`0x${b.toString(16)}`, true])
            .then((block) => {
              if (!block || !block.transactions) return;
              for (const tx of block.transactions) {
                const from = tx.from?.toLowerCase();
                const to = tx.to?.toLowerCase();
                const addrLower = address.toLowerCase();

                if (from === addrLower || to === addrLower) {
                  const type = classifyTransaction({
                    to: tx.to,
                    input: tx.input,
                    value: tx.value,
                  });

                  logs.push({
                    hash: tx.hash,
                    from: tx.from,
                    to: tx.to,
                    value: tx.value,
                    input: tx.input,
                    blockNumber: parseInt(block.number, 16),
                    timestamp: parseInt(block.timestamp, 16),
                    type,
                    status: 'success',
                  });
                }
              }
            })
            .catch(() => {
              // Skip failed blocks
            })
        );
      }

      await Promise.all(blockPromises);

      // Sort by timestamp descending
      logs.sort((a, b) => b.timestamp - a.timestamp);
      const recent = logs.slice(0, 15);

      // Calculate activity score
      const score = recent.reduce((sum, tx) => {
        const weights: Record<string, number> = {
          swap: 15, mint: 20, transfer: 5,
          approve: 3, contract_deploy: 50, gm: 10, gn: 8, unknown: 2,
        };
        return sum + (weights[tx.type] || 2);
      }, 0);

      setActivityScore(score);
      setFeed({ txs: recent, isLoading: false, error: null });
    } catch (err) {
      console.error('Fetch txs error:', err);
      setFeed(f => ({
        ...f,
        isLoading: false,
        error: 'Failed to load transactions. Check your connection.',
      }));
    }
  }, [address]);

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(fetchTransactions, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [fetchTransactions]);

  return { ...feed, refresh: fetchTransactions, activityScore };
}

export async function getTransactionReceipt(hash: string) {
  try {
    const receipt = await fetchRPC('eth_getTransactionReceipt', [hash]);
    return receipt;
  } catch {
    return null;
  }
}

void getTransactionReceipt; // suppress unused warning - exported for external use
