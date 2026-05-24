'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { BusinessCard } from '@/components/BusinessCard';
import { client, CONTRACT_ADDRESS } from '@/lib/genlayer-client';
import { Business } from '@/lib/contract-abi';
import { Building2, MessageSquare, ShieldCheck, Flame, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const { stats, fetchStats } = useStore();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    loadBusinesses();
  }, [fetchStats]);

  const loadBusinesses = async () => {
    setIsLoading(true);
    if (!CONTRACT_ADDRESS) {
      // Mock featured businesses for immediate visual showmanship before contract deployment
      setBusinesses([
        {
          id: 'coffee-house',
          name: 'The Daily Grind Coffee',
          category: 'Cafes & Dining',
          website: 'https://dailygrind.coffee',
          owner: '0x1234...5678',
          average_rating: 4.8,
          review_count: 5
        },
        {
          id: 'dev-studio',
          name: 'ByteCode Labs',
          category: 'Software Services',
          website: 'https://bytecodelabs.io',
          owner: '0x2345...6789',
          average_rating: 4.5,
          review_count: 3
        },
        {
          id: 'crypto-cafe',
          name: 'Satoshi Bites',
          category: 'Cafes & Dining',
          website: 'https://satoshibites.xyz',
          owner: '0x3456...7890',
          average_rating: 4.9,
          review_count: 4
        },
        {
          id: 'fit-pulse',
          name: 'FitPulse Fitness',
          category: 'Health & Wellness',
          website: 'https://fitpulse.club',
          owner: '0x4567...8901',
          average_rating: 4.2,
          review_count: 2
        }
      ]);
      setIsLoading(false);
      return;
    }

    try {
      const featuredIds = ['coffee-house', 'dev-studio', 'crypto-cafe', 'fit-pulse'];
      const fetched: Business[] = [];
      for (const id of featuredIds) {
        try {
          const bizJson = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: 'get_business',
            args: [id],
          });
          if (bizJson) {
            fetched.push(JSON.parse(bizJson as string) as Business);
          }
        } catch {
          // Ignore if specific business doesn't exist yet
        }
      }
      
      if (fetched.length > 0) {
        setBusinesses(fetched);
      } else {
        setBusinesses([
          {
            id: 'coffee-house',
            name: 'The Daily Grind Coffee',
            category: 'Cafes & Dining',
            website: 'https://dailygrind.coffee',
            owner: '0x1234...5678',
            average_rating: 4.8,
            review_count: 5
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to load businesses from contract:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-12 sm:gap-16 pt-4 animate-in fade-in duration-300">
      
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-zinc-900/60 to-zinc-950/20 border border-zinc-900 px-6 py-12 sm:py-20 text-center flex flex-col items-center gap-6 shadow-2xl glow-indigo">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-4 py-1.5 text-xs font-bold text-indigo-400 select-none shadow-inner relative z-10">
          <Flame className="h-3.5 w-3.5" />
          <span>The Next Generation of Trusted Reviews</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight max-w-4xl relative z-10">
          AI-Verified Reviews. <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-indigo-500 to-emerald-400">
            On-Chain. Tamper-Proof.
          </span>
        </h1>
        
        <p className="text-base sm:text-lg text-zinc-400 max-w-2xl font-normal leading-relaxed relative z-10">
          GenReview leverages GenLayer’s Intelligent Contracts to automatically scan reviewer history and run AI validator consensus on content authenticity, eliminating fake and paid reviews for good.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-4 relative z-10">
          <Link href="/review/submit">
            <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl px-6 py-3.5 shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all active:scale-95">
              <span>Write a Verified Review</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
          <Link href="/business/register">
            <button className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300 font-semibold text-sm rounded-xl px-6 py-3.5 transition-all shadow-md">
              <span>Register Your Business</span>
            </button>
          </Link>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: 'Active Businesses', value: stats.total_businesses, icon: Building2, color: 'text-indigo-400' },
          { label: 'Total Submitted Reviews', value: stats.total_reviews, icon: MessageSquare, color: 'text-blue-400' },
          { label: 'Approved by AI', value: stats.total_approved, icon: ShieldCheck, color: 'text-emerald-400' },
          { label: 'Flagged & Rejected', value: stats.total_rejected, icon: Flame, color: 'text-red-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 sm:p-6 flex flex-col gap-2 relative overflow-hidden group shadow-sm hover:border-zinc-800 transition-colors">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
              <stat.icon className="h-20 w-20 text-zinc-400" />
            </div>
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              {stat.label}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white font-mono leading-none">
                {stat.value}
              </span>
              {stat.label.includes('Approved') && (
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-bold font-mono">
                  {stats.total_reviews > 0 ? ((stats.total_approved / stats.total_reviews) * 100).toFixed(0) : 100}% rate
                </span>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* How it Works Tutorial */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-1 text-center md:text-left">
          <h2 className="text-2xl font-extrabold text-zinc-100">
            How AI Verification Works
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl">
            GenReview runs on GenLayer, bypassing the need for manual review moderation through automatic consensus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Write & Attach Proof',
              desc: 'Submit your review and optionally upload a receipt photo or transaction link to prove your physical or digital visit.',
            },
            {
              step: '02',
              title: 'Decentralized AI Auditing',
              desc: 'GenLayer’s Intelligent Contract calls LLM validators to check review tone, on-chain history, and transaction proof authenticity.',
            },
            {
              step: '03',
              title: 'Tamper-Proof Consensus',
              desc: 'Validators vote on review approval. Approved reviews update rating metrics on-chain; rejected spam slashes reviewer reputation.',
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-zinc-900/30 border border-zinc-900 rounded-2xl p-6 flex flex-col gap-4 relative shadow-inner">
              <span className="text-4xl font-extrabold text-indigo-500/20 font-mono absolute top-4 right-6">
                {item.step}
              </span>
              <h3 className="text-base font-extrabold text-zinc-200 mt-2">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed font-normal">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-extrabold text-zinc-100">
              Verified Businesses
            </h2>
            <p className="text-sm text-zinc-400">
              Explore platforms and dining options with trustless rating indexes.
            </p>
          </div>
          <Link href="/business/register" className="flex items-center gap-1 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            <span>Add Business</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-zinc-900/40 border border-zinc-900 rounded-2xl h-48 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {businesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
