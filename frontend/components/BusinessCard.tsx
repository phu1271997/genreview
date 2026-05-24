'use client';

import React from 'react';
import Link from 'next/link';
import { StarRating } from './StarRating';
import { Building2, ArrowRight } from 'lucide-react';
import { Business } from '@/lib/contract-abi';

interface BusinessCardProps {
  business: Business;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business }) => {
  const avgRating = business.average_rating || 0;
  const count = business.review_count || 0;

  return (
    <Link href={`/business/${business.id}`}>
      <div className="group bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700/80 rounded-2xl p-5 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-48 cursor-pointer relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <ArrowRight className="h-4 w-4 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
        </div>
        
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 bg-zinc-800/80 rounded-xl border border-zinc-700/50 text-zinc-300 group-hover:text-indigo-400 group-hover:border-indigo-500/20 transition-colors">
              <Building2 className="h-5 w-5" />
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-zinc-800 border border-zinc-700/50 rounded-full text-zinc-400">
              {business.category}
            </span>
          </div>
          
          <h3 className="text-lg font-bold text-zinc-100 group-hover:text-white transition-colors line-clamp-1 mb-1.5">
            {business.name}
          </h3>
          <p className="text-xs text-zinc-500 font-medium line-clamp-1">
            {business.website}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-zinc-800/60 mt-auto">
          <StarRating value={Math.round(avgRating)} readOnly size={14} />
          <span className="text-sm font-bold text-zinc-300 font-mono">
            {avgRating.toFixed(1)}
          </span>
          <span className="text-xs text-zinc-500 font-medium">
            ({count} {count === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      </div>
    </Link>
  );
};
