'use client';
// src/hooks/useWallet.ts
import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { ARC_TESTNET, METAMASK_NETWORK_PARAMS } from '@/lib/arcConfig';
import type { WalletState } from '@/types';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
      isRabby?: boolean;
    };
  }
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    isConnected: false,
    isConnecting: false,
    chainId: null,
    isCorrectNetwork: false,
    balance: null,
  });

  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);

  const checkNetwork = useCallback((chainId: number) => {
    return chainId === ARC_TESTNET.chainId;
  }, []);

  const fetchBalance = useCallback(async (address: string, prov: ethers.BrowserProvider) => {
    try {
      const bal = await prov.getBalance(address);
      return ethers.formatUnits(bal, 6); // USDC has 6 decimals on Arc
    } catch {
      return null;
    }
  }, []);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    setState(s => ({ ...s, isConnecting: true }));

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      }) as string[];

      const address = accounts[0];
      const prov = new ethers.BrowserProvider(window.ethereum);
      const network = await prov.getNetwork();
      const chainId = Number(network.chainId);
      const isCorrect = checkNetwork(chainId);
      const sgn = await prov.getSigner();
      const balance = await fetchBalance(address, prov);

      setProvider(prov);
      setSigner(sgn);
      setState({
        address,
        isConnected: true,
        isConnecting: false,
        chainId,
        isCorrectNetwork: isCorrect,
        balance,
      });
    } catch (err) {
      console.error('Connect error:', err);
      setState(s => ({ ...s, isConnecting: false }));
    }
  }, [checkNetwork, fetchBalance]);

  const disconnect = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setState({
      address: null,
      isConnected: false,
      isConnecting: false,
      chainId: null,
      isCorrectNetwork: false,
      balance: null,
    });
  }, []);

  const switchToArc = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ARC_TESTNET.chainIdHex }],
      });
    } catch (err: unknown) {
      // Chain not added yet
      if ((err as { code?: number }).code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [METAMASK_NETWORK_PARAMS],
        });
      }
    }
  }, []);

  // Handle account/network changes
  useEffect(() => {
    if (!window.ethereum) return;

    const onAccountsChanged = async (accounts: unknown) => {
      const accs = accounts as string[];
      if (accs.length === 0) {
        disconnect();
        return;
      }
      const address = accs[0];
      if (provider) {
        const balance = await fetchBalance(address, provider);
        setState(s => ({ ...s, address, balance }));
      }
    };

    const onChainChanged = (chainId: unknown) => {
      const id = parseInt(chainId as string, 16);
      setState(s => ({
        ...s,
        chainId: id,
        isCorrectNetwork: checkNetwork(id),
      }));
      // Reload provider
      if (window.ethereum) {
        const newProv = new ethers.BrowserProvider(window.ethereum);
        setProvider(newProv);
        newProv.getSigner().then(setSigner);
      }
    };

    window.ethereum.on('accountsChanged', onAccountsChanged);
    window.ethereum.on('chainChanged', onChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', onAccountsChanged);
      window.ethereum?.removeListener('chainChanged', onChainChanged);
    };
  }, [provider, disconnect, checkNetwork, fetchBalance]);

  // Auto-reconnect if previously connected
  useEffect(() => {
    if (!window.ethereum) return;
    window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
      const accs = accounts as string[];
      if (accs.length > 0) {
        connect();
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    ...state,
    provider,
    signer,
    connect,
    disconnect,
    switchToArc,
  };
}
