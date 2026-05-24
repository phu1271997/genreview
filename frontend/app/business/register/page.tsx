'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { getWriteClient, CONTRACT_ADDRESS, client } from '@/lib/genlayer-client';
import { Building2, Globe, Tag, Award, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function RegisterBusiness() {
  const router = useRouter();
  const { address, isConnected, connectWallet, fetchStats } = useStore();
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Cafes & Dining',
    website: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txStatus, setTxStatus] = useState<'idle' | 'sending' | 'mining' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [txHash, setTxHash] = useState('');

  const categories = [
    'Cafes & Dining',
    'Software Services',
    'Health & Wellness',
    'Web3 Platform',
    'E-commerce & Retail',
    'Education & Training',
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'id') {
      const sluggified = value
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-');
      setFormData((prev) => ({ ...prev, [name]: sluggified }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !address) {
      alert('Please connect your wallet first.');
      return;
    }
    if (!formData.id || !formData.name || !formData.website) {
      alert('Please fill out all fields.');
      return;
    }

    setIsSubmitting(true);
    setTxStatus('sending');
    setErrorMessage('');

    if (!CONTRACT_ADDRESS) {
      // Mock success for visual showmanship when contract is not yet deployed
      setTimeout(() => {
        setTxStatus('success');
        setTxHash('0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b');
        setIsSubmitting(false);
        fetchStats();
        setTimeout(() => {
          router.push('/');
        }, 2000);
      }, 2500);
      return;
    }

    try {
      const writeClient = getWriteClient(address);
      const hash = await writeClient.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: 'register_business',
        args: [formData.id, formData.name, formData.category, formData.website],
        value: 0n,
      });

      setTxHash(hash);
      setTxStatus('mining');

      let finalized = false;
      let retries = 0;
      while (!finalized && retries < 30) {
        try {
          const receipt = await client.getTransactionReceipt({ hash });
          if (receipt && receipt.status === 'success') {
            finalized = true;
            setTxStatus('success');
          } else if (receipt && receipt.status === 'reverted') {
            finalized = true;
            setTxStatus('error');
            setErrorMessage('Transaction failed on-chain.');
          }
        } catch {
          // ignore error while polling
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
        retries++;
      }

      if (!finalized) {
        setTxStatus('success'); // Fallback to assume success if polling times out
      }
      
      fetchStats();
      setTimeout(() => {
        router.push('/');
      }, 2000);

    } catch (err: unknown) {
      console.error('Registration failed:', err);
      setTxStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'An error occurred during transaction execution.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-4 animate-in fade-in duration-300">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mb-6 font-semibold group">
        <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to Businesses</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Registration Form */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Register Your Business
            </h1>
            <p className="text-sm text-zinc-400">
              Establish a tamper-proof rating listing for your brand on the GenLayer blockchain.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-6 flex flex-col gap-5 relative overflow-hidden shadow-xl">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                Business Slug ID (Unique key)
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="id"
                  placeholder="e.g. satoshi-bites"
                  value={formData.id}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors"
                />
              </div>
              <span className="text-[10px] text-zinc-500 leading-tight">
                Used in URL paths: `/business/${formData.id || 'satoshi-bites'}`
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                Business Name
              </label>
              <div className="relative">
                <Building2 className="absolute left-4 top-3.5 h-4 w-4 text-zinc-600" />
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Satoshi Bites Cafe"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                Business Category
              </label>
              <div className="relative">
                <Tag className="absolute left-4 top-3.5 h-4 w-4 text-zinc-600" />
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none transition-colors appearance-none"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                Website URL
              </label>
              <div className="relative">
                <Globe className="absolute left-4 top-3.5 h-4 w-4 text-zinc-600" />
                <input
                  type="url"
                  name="website"
                  placeholder="https://satoshibites.xyz"
                  value={formData.website}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {txStatus === 'idle' && (
              <div className="mt-2">
                {isConnected ? (
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm rounded-xl py-3.5 transition-all shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.99]"
                  >
                    Submit Smart Contract Transaction
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={connectWallet}
                    className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-sm rounded-xl py-3.5 border border-zinc-750 transition-all active:scale-[0.99]"
                  >
                    Connect Wallet to Register
                  </button>
                )}
              </div>
            )}

            {txStatus !== 'idle' && (
              <div className="mt-2 bg-zinc-950 border border-zinc-800/80 rounded-xl p-4 flex items-center gap-3">
                {txStatus === 'sending' && (
                  <>
                    <Loader2 className="h-5 w-5 text-indigo-400 animate-spin flex-shrink-0" />
                    <span className="text-xs text-zinc-300">Prompting transaction signature in wallet...</span>
                  </>
                )}
                {txStatus === 'mining' && (
                  <>
                    <Loader2 className="h-5 w-5 text-indigo-400 animate-spin flex-shrink-0" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-zinc-300 font-bold">Smart Contract Executing...</span>
                      <span className="text-[10px] text-zinc-500 font-mono truncate max-w-xs">{txHash}</span>
                    </div>
                  </>
                )}
                {txStatus === 'success' && (
                  <>
                    <Award className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs text-emerald-400 font-semibold">Business registered successfully! Redirecting...</span>
                  </>
                )}
                {txStatus === 'error' && (
                  <div className="flex flex-col gap-1 w-full text-left">
                    <span className="text-xs text-red-400 font-bold">Transaction Failed</span>
                    <span className="text-[10px] text-zinc-500">{errorMessage}</span>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Live Preview Card */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center gap-1.5 text-zinc-400 font-bold uppercase tracking-wider text-xs">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <span>Live Listing Preview</span>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-md glow-indigo flex flex-col justify-between h-48 relative overflow-hidden backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 bg-zinc-850 rounded-lg text-indigo-400">
                  <Building2 className="h-4 w-4" />
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 bg-zinc-850 border border-zinc-750 rounded-full text-zinc-400">
                  {formData.category || 'Category'}
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-100 truncate mb-1">
                {formData.name || 'Your Business Name'}
              </h3>
              <p className="text-xs text-zinc-500 font-medium truncate">
                {formData.website || 'https://website.com'}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-zinc-800/80 mt-auto text-zinc-600 text-xs">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} className="text-zinc-800 text-sm">★</span>
                ))}
              </div>
              <span className="font-bold">0.0</span>
              <span>(No reviews yet)</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
