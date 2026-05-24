'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { Wallet, LogOut, ShieldCheck } from 'lucide-react';

export const WalletConnect: React.FC = () => {
  const { address, balance, isConnected, isConnecting, connectWallet, disconnectWallet } = useStore();

  const truncateAddress = (addr: string) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end text-right">
          <span className="text-xs text-zinc-400 font-medium">GenLayer Testnet</span>
          <span className="text-sm text-indigo-400 font-mono font-bold">{balance} GLT</span>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 hover:bg-zinc-800 transition-colors duration-200 shadow-lg">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="text-sm font-mono text-zinc-200">{truncateAddress(address)}</span>
        </div>
        <button
          onClick={disconnectWallet}
          className="flex items-center justify-center p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-red-950/30 hover:border-red-500/50 hover:text-red-400 text-zinc-400 transition-all duration-200 shadow-md group"
          title="Disconnect Wallet"
        >
          <LogOut className="h-4 w-4 group-hover:scale-105 transition-transform" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      disabled={isConnecting}
      className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:from-zinc-800 disabled:to-zinc-800 text-white font-medium text-sm rounded-xl px-5 py-2.5 transition-all duration-200 active:scale-95 shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:shadow-none"
    >
      <Wallet className="h-4 w-4" />
      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
};
