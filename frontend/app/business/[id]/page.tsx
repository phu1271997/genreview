'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { client, CONTRACT_ADDRESS } from '@/lib/genlayer-client';
import { StarRating } from '@/components/StarRating';
import { ReviewCard } from '@/components/ReviewCard';
import { Business, Review } from '@/lib/contract-abi';
import { Globe, MessageSquarePlus, ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function BusinessDetail() {
  const { id } = useParams() as { id: string };
  const [business, setBusiness] = useState<Business | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBusinessAndReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadBusinessAndReviews = async () => {
    setIsLoading(true);
    if (!CONTRACT_ADDRESS) {
      // Mock details and reviews for immediate visual showmanship before contract deployment
      const mockBusinesses: Record<string, Business> = {
        'coffee-house': {
          id: 'coffee-house',
          name: 'The Daily Grind Coffee',
          category: 'Cafes & Dining',
          website: 'https://dailygrind.coffee',
          owner: '0x1111222233334444555566667777888899990000',
          average_rating: 4.8,
          review_count: 2
        },
        'dev-studio': {
          id: 'dev-studio',
          name: 'ByteCode Labs',
          category: 'Software Services',
          website: 'https://bytecodelabs.io',
          owner: '0x2222333344445555666677778888999900001111',
          average_rating: 4.5,
          review_count: 1
        },
        'crypto-cafe': {
          id: 'crypto-cafe',
          name: 'Satoshi Bites',
          category: 'Cafes & Dining',
          website: 'https://satoshibites.xyz',
          owner: '0x3333444455556666777788889999000011112222',
          average_rating: 4.9,
          review_count: 1
        },
        'fit-pulse': {
          id: 'fit-pulse',
          name: 'FitPulse Fitness',
          category: 'Health & Wellness',
          website: 'https://fitpulse.club',
          owner: '0x4444555566667777888899990000111122223333',
          average_rating: 4.2,
          review_count: 1
        }
      };

      const mockReviews: Record<string, Review[]> = {
        'coffee-house': [
          {
            review_id: 'rev-1',
            business_id: 'coffee-house',
            reviewer: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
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
            review_id: 'rev-2',
            business_id: 'coffee-house',
            reviewer: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
            content: 'Decent coffee and great pastries! A bit crowded on weekends, but the outdoor seating makes up for it. Recommended.',
            rating: 4,
            status: 'APPROVED',
            ai_verdict: 'APPROVED',
            ai_reasoning: 'Authentic organic sentiment with balanced positive and slightly negative points (weekend crowd vs outdoor seating). Highly descriptive, zero templated markers.',
            confidence: 94,
            authenticity_score: 95,
            red_flags: [],
            timestamp: Math.floor(Date.now() / 1000) - 172800
          }
        ],
        'dev-studio': [
          {
            review_id: 'rev-3',
            business_id: 'dev-studio',
            reviewer: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
            content: 'ByteCode Labs helped us transition our backend to Next.js. They delivered 2 weeks ahead of schedule and the code quality is flawless. Highly skilled developers!',
            rating: 5,
            status: 'APPROVED',
            ai_verdict: 'APPROVED',
            ai_reasoning: 'Reviewer lists specific framework (Next.js), precise milestone stats (2 weeks ahead), and fits typical business-to-business delivery parameters. Genuine content matches metadata.',
            confidence: 98,
            authenticity_score: 99,
            red_flags: [],
            timestamp: Math.floor(Date.now() / 1000) - 259200
          }
        ],
        'crypto-cafe': [
          {
            review_id: 'rev-4',
            business_id: 'crypto-cafe',
            reviewer: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
            content: 'Satoshi Bites has a great vibe and delicious snacks. You can tell they actually care about crypto culture here! Fun themed drinks.',
            rating: 5,
            status: 'APPROVED',
            ai_verdict: 'APPROVED',
            ai_reasoning: 'Organic wording referencing specific cultural theme details. Stable reviewer address history. Authentic representation.',
            confidence: 95,
            authenticity_score: 97,
            red_flags: [],
            timestamp: Math.floor(Date.now() / 1000) - 315360
          }
        ],
        'fit-pulse': [
          {
            review_id: 'rev-5',
            business_id: 'fit-pulse',
            reviewer: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
            content: 'Decent workout equipment, although it can get crowded around 6 PM. Standard locker rooms, clean enough.',
            rating: 4,
            status: 'APPROVED',
            ai_verdict: 'APPROVED',
            ai_reasoning: 'Balanced critique (equipment/crowded time/clean lockers). No excessive promotional/extreme patterns detected.',
            confidence: 92,
            authenticity_score: 93,
            red_flags: [],
            timestamp: Math.floor(Date.now() / 1000) - 432000
          }
        ]
      };

      setBusiness(mockBusinesses[id] || {
        id,
        name: id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        category: 'Services',
        website: `https://${id}.com`,
        owner: '0xOwnerAddress',
        average_rating: 4.0,
        review_count: 1
      });

      setReviews(mockReviews[id] || [
        {
          review_id: 'rev-mock',
          business_id: id,
          reviewer: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
          content: 'Excellent service! Highly verified and genuine experience.',
          rating: 4,
          status: 'APPROVED',
          ai_verdict: 'APPROVED',
          ai_reasoning: 'Standard verified review details. General positive sentiment with no red flags.',
          confidence: 90,
          authenticity_score: 92,
          red_flags: [],
          timestamp: Math.floor(Date.now() / 1000) - 345600
        }
      ]);
      
      setIsLoading(false);
      return;
    }

    try {
      const bizJson = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_business',
        args: [id],
      });
      if (bizJson) {
        setBusiness(JSON.parse(bizJson as string) as Business);
      }

      const reviewsJson = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_business_reviews',
        args: [id],
      });
      if (reviewsJson) {
        setReviews(JSON.parse(reviewsJson as string) as Review[]);
      }
    } catch (err) {
      console.error('Failed to load business details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 max-w-4xl mx-auto pt-6 animate-pulse">
        <div className="h-4 w-24 bg-zinc-900 rounded-full"></div>
        <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
        <div className="h-6 w-32 bg-zinc-900 rounded-full mt-4"></div>
        <div className="flex flex-col gap-4">
          <div className="h-36 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
          <div className="h-36 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="max-w-4xl mx-auto pt-12 text-center flex flex-col items-center gap-4">
        <h2 className="text-2xl font-bold text-white">Business Not Found</h2>
        <p className="text-zinc-500">The business you are looking for has not been registered yet.</p>
        <Link href="/">
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl px-5 py-2.5">
            Back to Home
          </button>
        </Link>
      </div>
    );
  }

  const avgRating = business.average_rating || 0;
  const reviewCount = business.review_count || 0;

  return (
    <div className="max-w-4xl mx-auto pt-4 animate-in fade-in duration-300">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mb-6 font-semibold group">
        <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to Businesses</span>
      </Link>

      {/* Business Header Card */}
      <div className="bg-zinc-900/40 border border-zinc-900 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden glow-indigo">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        <div className="flex flex-col gap-3 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 bg-zinc-800 border border-zinc-700/60 rounded-full text-zinc-300">
              {business.category}
            </span>
            <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-bold select-none">
              <ShieldCheck className="h-3 w-3" />
              <span>Verified Listing</span>
            </div>
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {business.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1">
            <a
              href={business.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-indigo-400 transition-colors font-medium"
            >
              <Globe className="h-3.5 w-3.5 text-zinc-500" />
              <span>{business.website}</span>
              <ArrowUpRight className="h-3 w-3 text-zinc-650" />
            </a>
          </div>
        </div>

        {/* Rating Index summary */}
        <div className="flex flex-col gap-1 items-end bg-zinc-950/60 border border-zinc-800 rounded-2xl px-5 py-4 w-full md:w-auto relative z-10">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none">
            On-Chain Rating Index
          </span>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-3xl font-extrabold text-white font-mono leading-none">
              {avgRating.toFixed(1)}
            </span>
            <span className="text-sm text-zinc-500 font-medium">/ 5.0</span>
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <StarRating value={Math.round(avgRating)} readOnly size={13} />
            <span className="text-xs text-zinc-400 font-medium">
              ({reviewCount} verified {reviewCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </div>
      </div>

      {/* Reviews list title + write review button */}
      <div className="flex items-center justify-between mt-10 mb-6">
        <h2 className="text-xl font-extrabold text-zinc-200 flex items-center gap-2">
          <span>AI-Verified Reviews</span>
          <span className="text-xs font-semibold px-2 py-0.5 bg-zinc-800 border border-zinc-700/60 rounded-full text-zinc-400 font-mono">
            {reviews.length}
          </span>
        </h2>
        
        <Link href={`/review/submit?business=${business.id}`}>
          <button className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-xs rounded-xl px-4 py-2.5 shadow-md shadow-indigo-500/5 hover:shadow-indigo-500/10 active:scale-95 transition-all">
            <MessageSquarePlus className="h-4 w-4" />
            <span>Write a Review</span>
          </button>
        </Link>
      </div>

      {/* Reviews Grid/List */}
      {reviews.length === 0 ? (
        <div className="bg-zinc-900/15 border border-zinc-900 border-dashed rounded-3xl p-12 text-center flex flex-col items-center gap-3">
          <span className="text-zinc-650 text-3xl font-mono">“</span>
          <p className="text-zinc-500 text-sm font-medium">No verified reviews exist for this business yet.</p>
          <Link href={`/review/submit?business=${business.id}`}>
            <span className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer">
              Be the first to write one →
            </span>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((review) => (
            <ReviewCard key={review.review_id} review={review} />
          ))}
        </div>
      )}

    </div>
  );
}
