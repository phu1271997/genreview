import { create } from 'zustand';
import { client, CONTRACT_ADDRESS } from '@/lib/genlayer-client';
import { PlatformStats } from '@/lib/contract-abi';

interface StoreState {
  address: string | null;
  balance: string;
  isConnected: boolean;
  isConnecting: boolean;
  reputationScore: number;
  stats: PlatformStats;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  fetchStats: () => Promise<void>;
  fetchReputation: () => Promise<void>;
  updateBalance: () => Promise<void>;
}

export const useStore = create<StoreState>((set, get) => ({
  address: null,
  balance: '0.00',
  isConnected: false,
  isConnecting: false,
  reputationScore: 500,
  stats: {
    total_businesses: 0,
    total_reviews: 0,
    total_approved: 0,
    total_rejected: 0,
  },

  connectWallet: async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('MetaMask not detected! Please install MetaMask to use GenReview.');
      return;
    }
    try {
      set({ isConnecting: true });
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' }) as string[];
      if (accounts && accounts.length > 0) {
        const address = accounts[0];
        set({ address, isConnected: true });
        
        // Fetch balance and reputation
        await get().updateBalance();
        await get().fetchReputation();
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      set({ isConnecting: false });
    }
  },

  disconnectWallet: () => {
    set({ address: null, balance: '0.00', isConnected: false, reputationScore: 500 });
  },

  updateBalance: async () => {
    const { address } = get();
    if (!address || typeof window === 'undefined' || !window.ethereum) return;
    try {
      const balanceHex = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [address, 'latest'],
      }) as string;
      const balanceVal = parseInt(balanceHex, 16) / 1e18;
      set({ balance: balanceVal.toFixed(4) });
    } catch (err) {
      console.error('Failed to fetch balance:', err);
    }
  },

  fetchReputation: async () => {
    const { address } = get();
    if (!address) return;
    
    if (!CONTRACT_ADDRESS) {
      // Premium showcase fallback if contract is not yet deployed
      set({ reputationScore: 780 });
      return;
    }
    
    try {
      const score = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_reviewer_score',
        args: [address],
      });
      set({ reputationScore: Number(score) });
    } catch (err) {
      console.error('Failed to fetch reputation score:', err);
      // Fallback
      set({ reputationScore: 500 });
    }
  },

  fetchStats: async () => {
    if (!CONTRACT_ADDRESS) {
      // Fallback stats for demonstration before contract deployment
      set({
        stats: {
          total_businesses: 4,
          total_reviews: 12,
          total_approved: 9,
          total_rejected: 3,
        }
      });
      return;
    }
    
    try {
      const statsJson = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_platform_stats',
        args: [],
      });
      if (statsJson) {
        const parsed = JSON.parse(statsJson as string) as PlatformStats;
        set({ stats: parsed });
      }
    } catch (err) {
      console.error('Failed to fetch platform stats:', err);
      set({
        stats: {
          total_businesses: 0,
          total_reviews: 0,
          total_approved: 0,
          total_rejected: 0,
        }
      });
    }
  },
}));
