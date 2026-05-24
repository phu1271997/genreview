'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { client, CONTRACT_ADDRESS } from '@/lib/genlayer-client';
import { ReviewCard } from '@/components/ReviewCard';
import { Review } from '@/lib/contract-abi';
import { ShieldCheck, Award, HeartHandshake, CheckCircle2, XCircle, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function UserDashboard() {
  const { address, isConnected, reputationScore, fetchReputation, connectWallet } = useStore();
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isConnected && address) {
      fetchReputation();
      loadUserReviews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address, fetchReputation]);

  const loadUserReviews = async () => {
    setIsLoading(true);
    if (!CONTRACT_ADDRESS) {
      setUserReviews([
        {
          review_id: 'rev-1',
          business_id: 'coffee-house',
          reviewer: address || '0xUserAddress',
          content: 'The cold brew here is phenomenal. Extremely smooth and bold flavor. Staff is super friendly and the atmosphere is perfect for getting work done.',
          rating: 5,
          status: 'APPROVED',
          ai_verdict: 'APPROVED',
          ai_reasoning: 'Review exhibits concrete descriptive markers, is highly specific to cold brew & workspace vibe, and reviewer exhibits stable on-chain transaction history. No signs of templating.',
          confidence: 96,
          authenticity_score: 98,
          red_flags: [],
          timestamp: Math.floor(Date.now() / 1000) - 86400
        },
        {
          review_id: 'rev-102',
          business_id: 'coffee-house',
          reviewer: address || '0xUserAddress',
          content: 'BUY CRYPTO TODAY! SUPER FAST GAINS! CLICK HERE FOR A 1000x RETURNS! NO SPAM LINK 100% REAL!',
          rating: 5,
          status: 'REJECTED',
          ai_verdict: 'REJECTED',
          ai_reasoning: 'Content classified as high-confidence spam. Promotes high-risk asset allocation, features generic referral template keywords ("BUY CRYPTO TODAY"), and lacks specific details.',
          confidence: 99,
          authenticity_score: 1,
          red_flags: ['PROMOTIONAL_MARKERS', 'HIGH_RISK_FINANCE'],
          timestamp: Math.floor(Date.now() / 1000) - 259200
        }
      ]);
      setIsLoading(false);
      return;
    }

    try {
      const totalReviews = 10; // query scan limit
      const list: Review[] = [];
      for (let i = 0; i < totalReviews; i++) {
        try {
          const reviewJson = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: 'get_review',
            args: [`rev-${i}`],
          });
          if (reviewJson) {
            const rev = JSON.parse(reviewJson as string) as Review;
            if (rev.reviewer.toLowerCase() === address?.toLowerCase()) {
              list.push(rev);
            }
          }
        } catch {}
      }
      setUserReviews(list);
    } catch (err) {
      console.error('Failed to load user reviews from contract:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected || !address) {
    return (
      <div className="max-w-md mx-auto pt-16 text-center flex flex-col items-center gap-6 animate-in fade-in duration-200">
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-3xl text-indigo-400 glow-indigo">
          <Award className="h-10 w-10 animate-pulse" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Access Dashboard
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed font-normal">
            Please connect your MetaMask wallet to view your user reputation metrics and on-chain review history.
          </p>
        </div>
        <button
          onClick={connectWallet}
          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm rounded-xl py-3.5 shadow-md shadow-indigo-500/10 transition-all active:scale-[0.99]"
        >
          Connect MetaMask Wallet
        </button>
      </div>
    );
  }

  const approvedCount = userReviews.filter(r => r.ai_verdict === 'APPROVED').length;
  const totalCount = userReviews.length;
  const approvalRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 100;

  return (
    <div className="max-w-4xl mx-auto pt-4 animate-in fade-in duration-300">
      
      {/* Dashboard Title */}
      <div className="flex flex-col gap-1 mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Reviewer Reputation Dashboard
        </h1>
        <p className="text-xs text-zinc-500 font-mono font-bold tracking-tight">
          Wallet Address: {address}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Reputation Progress Card */}
        <div className="lg:col-span-1 bg-zinc-900/40 border border-zinc-900 rounded-3xl p-6 flex flex-col justify-between gap-6 shadow-xl relative overflow-hidden glow-indigo">
          <div className="absolute inset-0 bg-[radial-gradient(at_0%_0%,rgba(99,102,241,0.02)_0px,transparent_50%)]"></div>
          
          <div className="flex flex-col gap-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
                <Award className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                Reputation Score
              </span>
            </div>
            
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-5xl font-extrabold text-white font-mono leading-none">
                {reputationScore}
              </span>
              <span className="text-sm text-zinc-500 font-bold">/ 1000</span>
            </div>

            {/* Score Progress Bar */}
            <div className="flex flex-col gap-1.5 mt-2">
              <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${(reputationScore / 1000) * 100}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-650 font-bold">
                <span>SLASH ZONE</span>
                <span>ELITE VERIFIER</span>
              </div>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-850 rounded-2xl p-4 flex items-start gap-2.5 relative z-10">
            <HeartHandshake className="h-5 w-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              {reputationScore >= 750 
                ? 'Excellent! Your reviews have exceptionally high authenticity consensus. Keep up the high-quality feedback.' 
                : reputationScore >= 400 
                ? 'Stable standing. To raise your score to elite, write highly detailed reviews and upload invoice receipt proofs.' 
                : 'Warning! Slashing occurred due to flagged copy-paste or spam patterns. Further rejections will suspend submitting rights.'}
            </p>
          </div>
        </div>

        {/* Right Side: Stats Panel */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-zinc-900/30 border border-zinc-900 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-md">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Total Submissions</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-extrabold text-white font-mono leading-none">{totalCount}</span>
              <span className="text-xs text-zinc-500">reviews</span>
            </div>
          </div>

          <div className="bg-zinc-900/30 border border-zinc-900 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-md">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Approved Reviews</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-extrabold text-emerald-400 font-mono leading-none">{approvedCount}</span>
              <span className="text-xs text-zinc-500">passed AI</span>
            </div>
          </div>

          <div className="bg-zinc-900/30 border border-zinc-900 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-md">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Verification Rate</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-extrabold text-indigo-400 font-mono leading-none">{approvalRate}%</span>
              <span className="text-xs text-zinc-500">authentic</span>
            </div>
          </div>

          {/* Quick Info Box on Slashing */}
          <div className="sm:col-span-3 bg-zinc-900/20 border border-zinc-900 rounded-3xl p-6 flex flex-col gap-3 relative shadow-inner">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              <span>Consensus Rewards & Penalties Schema</span>
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              Every review submitted executes the decentralized AI Equivalence Consensus. APPROVED reviews reward your account with <span className="text-emerald-400 font-semibold font-mono">+10 Rep Score</span>. REJECTED spam or paid listings slash your account by <span className="text-red-400 font-semibold font-mono">-50 Rep Score</span>. Maintain high details to protect your rank.
            </p>
          </div>
        </div>

      </div>

      {/* Submitted Reviews History List */}
      <h2 className="text-xl font-extrabold text-zinc-200 mt-12 mb-6 flex items-center gap-2">
        <span>Personal Submission History</span>
        <span className="text-xs font-semibold px-2 py-0.5 bg-zinc-800 border border-zinc-700/60 rounded-full text-zinc-400 font-mono">
          {totalCount}
        </span>
      </h2>

      {isLoading ? (
        <div className="flex flex-col gap-4 animate-pulse">
          <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
          <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
        </div>
      ) : userReviews.length === 0 ? (
        <div className="bg-zinc-900/15 border border-zinc-900 border-dashed rounded-3xl p-12 text-center flex flex-col items-center gap-3">
          <span className="text-zinc-650 text-3xl font-mono">“</span>
          <p className="text-zinc-500 text-sm font-medium">You have not submitted any reviews yet.</p>
          <Link href="/review/submit">
            <span className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer">
              Submit your first verified review →
            </span>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {userReviews.map((review) => (
            <div key={review.review_id} className="relative group">
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1">
                {review.ai_verdict === 'APPROVED' ? (
                  <div className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>APPROVED</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full font-bold">
                    <XCircle className="h-3 w-3" />
                    <span>SLASHED</span>
                  </div>
                )}
                <Link href={`/business/${review.business_id}`} className="p-1 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-400 hover:text-white transition-colors" title="View Business Listing">
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
