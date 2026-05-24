import { createClient } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '') as `0x${string}`;

// Create general-purpose read client
export const client = createClient({
  chain: studionet,
});

// Helper to create a write client with the user's account and provider
export const getWriteClient = (userAddress: string) => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('Wallet provider not found. Please install MetaMask.');
  }
  return createClient({
    chain: studionet,
    account: userAddress as `0x${string}`,
    provider: window.ethereum,
  });
};
