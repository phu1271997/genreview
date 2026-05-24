'use client';

import React, { useState } from 'react';
import { StarRating } from './StarRating';
import { VerificationBadge } from './VerificationBadge';
import { Award, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { Review } from '@/lib/contract-abi';
import { cn } from '@/lib/utils';

interface ReviewCardProps {
  review: Review;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const truncateAddress = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'Just now';
    // Handle milliseconds vs seconds
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isApproved = review.ai_verdict === 'APPROVED';

  return (
    <div className={cn(
      "bg-zinc-905 border rounded-2xl p-5 hover:border-zinc-700 transition-all duration-300 shadow-sm",
      isApproved 
        ? "bg-zinc-900/40 border-zinc-800/80" 
        : "bg-red-500/[0.02] border-red-500/10 hover:border-red-500/25"
    )}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-zinc-300 font-bold">
                {truncateAddress(review.reviewer)}
              </span>
              <div className="flex items-center gap-1 bg-zinc-800 border border-zinc-700/60 rounded-full px-2 py-0.5 text-[10px] text-zinc-400 font-semibold shadow-inner">
                <Award className="h-3 w-3 text-indigo-400" />
                <span>Rep Score: {review.authenticity_score ? review.authenticity_score * 10 : 750}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <StarRating value={review.rating} readOnly size={14} />
              <span className="text-xs text-zinc-500 font-medium flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(review.timestamp)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <VerificationBadge
            verdict={review.ai_verdict}
            confidence={review.confidence}
            reasoning={review.ai_reasoning}
            redFlags={review.red_flags}
          />
        </div>
      </div>

      <p className="text-sm text-zinc-300 leading-relaxed font-normal mb-4 whitespace-pre-wrap">
        {review.content}
      </p>

      {review.ai_reasoning && (
        <div className="border-t border-zinc-800/60 pt-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-indigo-400 transition-colors focus:outline-none"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Hide AI Validator Verdict Details</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Show AI Validator Verdict Details</span>
              </>
            )}
          </button>
          
          {isExpanded && (
            <div className="mt-3 bg-zinc-950 border border-zinc-800/80 rounded-xl p-4 animate-in fade-in slide-in-from-top-1">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    Validator Consensus Verdict
                  </span>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                    isApproved 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-red-500/10 border-red-500/20 text-red-400"
                  )}>
                    {review.ai_verdict}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 font-normal leading-relaxed">
                  {review.ai_reasoning}
                </p>
                {review.red_flags && review.red_flags.length > 0 && (
                  <div className="flex flex-col gap-1.5 pt-2 mt-1 border-t border-zinc-800">
                    <span className="text-[10px] font-semibold text-zinc-400">
                      Spam Signals Detected:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {review.red_flags.map((flag) => (
                        <span
                          key={flag}
                          className="bg-red-500/10 border border-red-500/25 text-red-400 text-[9px] px-1.5 py-0.5 rounded font-mono"
                        >
                          {flag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
