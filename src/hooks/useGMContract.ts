'use client';
// src/hooks/useGMContract.ts
import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { GM_CONTRACT_ADDRESS, GM_CONTRACT_ABI } from '@/lib/arcConfig';
import type { UserStats, LeaderboardEntry, GreetingEvent } from '@/types';

const NULL_ADDRESS = '0x0000000000000000000000000000000000000000';
const CONTRACT_DEPLOYED = GM_CONTRACT_ADDRESS !== NULL_ADDRESS;

export function useGMContract(
  address: string | null,
  signer: ethers.Signer | null,
  provider: ethers.BrowserProvider | null
) {
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [hasGMed, setHasGMed] = useState(false);
  const [hasGNed, setHasGNed] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [recentGreetings, setRecentGreetings] = useState<GreetingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [txPending, setTxPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getContract = useCallback(
    (signerOrProvider: ethers.Signer | ethers.Provider) => {
      return new ethers.Contract(GM_CONTRACT_ADDRESS, GM_CONTRACT_ABI, signerOrProvider);
    },
    []
  );

  const fetchData = useCallback(async () => {
    if (!address || !provider || !CONTRACT_DEPLOYED) return;

    setIsLoading(true);
    try {
      const contract = getContract(provider);

      const [stats, gmed, gned] = await Promise.all([
        contract.users(address),
        contract.hasGMedToday(address),
        contract.hasGNedToday(address),
      ]);

      setUserStats({
        totalGMs: Number(stats.totalGMs),
        totalGNs: Number(stats.totalGNs),
        streak: Number(stats.streak),
        longestStreak: Number(stats.longestStreak),
        lastGreetingDay: Number(stats.lastGreetingDay),
        score: Number(stats.score),
        displayName: stats.displayName,
        registered: stats.registered,
      });
      setHasGMed(gmed);
      setHasGNed(gned);

      // Fetch leaderboard
      try {
        const [addrs, statsList] = await contract.getLeaderboard(20);
        const entries: LeaderboardEntry[] = addrs.map(
          (addr: string, i: number) => ({
            address: addr,
            rank: i + 1,
            stats: {
              totalGMs: Number(statsList[i].totalGMs),
              totalGNs: Number(statsList[i].totalGNs),
              streak: Number(statsList[i].streak),
              longestStreak: Number(statsList[i].longestStreak),
              lastGreetingDay: Number(statsList[i].lastGreetingDay),
              score: Number(statsList[i].score),
              displayName: statsList[i].displayName,
              registered: statsList[i].registered,
            },
          })
        );
        setLeaderboard(entries);
      } catch { /* leaderboard optional */ }

      // Fetch recent greetings
      try {
        const greetings = await contract.getRecentGreetings(10);
        setRecentGreetings(
          greetings.map((g: { user: string; greetingType: number; timestamp: bigint; day: bigint }) => ({
            user: g.user,
            greetingType: Number(g.greetingType) as 0 | 1,
            timestamp: Number(g.timestamp),
            day: Number(g.day),
          }))
        );
      } catch { /* optional */ }
    } catch (err) {
      console.error('Contract fetch error:', err);
      setError('Contract unavailable. Deploy the contract first.');
    } finally {
      setIsLoading(false);
    }
  }, [address, provider, getContract]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const register = useCallback(
    async (displayName: string) => {
      if (!signer) throw new Error('No signer');
      const contract = getContract(signer);
      setTxPending(true);
      try {
        const tx = await contract.register(displayName);
        await tx.wait();
        await fetchData();
        return tx.hash;
      } finally {
        setTxPending(false);
      }
    },
    [signer, getContract, fetchData]
  );

  const sayGM = useCallback(async () => {
    if (!signer) throw new Error('No signer');
    const contract = getContract(signer);
    setTxPending(true);
    try {
      const tx = await contract.sayGM();
      await tx.wait();
      setHasGMed(true);
      await fetchData();
      return tx.hash;
    } finally {
      setTxPending(false);
    }
  }, [signer, getContract, fetchData]);

  const sayGN = useCallback(async () => {
    if (!signer) throw new Error('No signer');
    const contract = getContract(signer);
    setTxPending(true);
    try {
      const tx = await contract.sayGN();
      await tx.wait();
      setHasGNed(true);
      await fetchData();
      return tx.hash;
    } finally {
      setTxPending(false);
    }
  }, [signer, getContract, fetchData]);

  return {
    userStats,
    hasGMed,
    hasGNed,
    leaderboard,
    recentGreetings,
    isLoading,
    txPending,
    error,
    register,
    sayGM,
    sayGN,
    refresh: fetchData,
    contractDeployed: CONTRACT_DEPLOYED,
  };
}
