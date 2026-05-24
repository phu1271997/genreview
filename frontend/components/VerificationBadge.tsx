'use client';

import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerificationBadgeProps {
  verdict: 'APPROVED' | 'REJECTED';
  confidence: number;
  reasoning?: string;
  redFlags?: string[];
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  verdict,
  confidence,
  reasoning,
  redFlags = [],
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const isApproved = verdict === 'APPROVED';

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
        className={cn(
          "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold select-none shadow-sm cursor-pointer border transition-all duration-200 hover:brightness-110",
          isApproved
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
            : "bg-red-500/10 border-red-500/30 text-red-400"
        )}
      >
        {isApproved ? (
          <ShieldCheck className="h-3.5 w-3.5" />
        ) : (
          <ShieldAlert className="h-3.5 w-3.5" />
        )}
        <span>{isApproved ? 'AI Approved' : 'AI Flagged'}</span>
        <span className="opacity-60">•</span>
        <span>{confidence}% Conf</span>
        <Info className="h-3 w-3 opacity-55 hover:opacity-100 transition-opacity" />
      </div>

      {showTooltip && (reasoning || redFlags.length > 0) && (
        <div className="absolute z-30 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 bg-zinc-950 border border-zinc-800 rounded-xl p-4 shadow-xl text-left transition-all duration-200 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              AI Validator Analysis
            </span>
            {reasoning && (
              <p className="text-xs text-zinc-300 font-normal leading-relaxed">
                {reasoning}
              </p>
            )}
            {redFlags && redFlags.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1.5 border-t border-zinc-800">
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-wide">
                  Detected Flags:
                </span>
                <div className="flex flex-wrap gap-1">
                  {redFlags.map((flag) => (
                    <span
                      key={flag}
                      className="bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] px-1.5 py-0.5 rounded font-mono"
                    >
                      {flag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-8 border-transparent border-t-zinc-950 filter drop-shadow-[0_1px_0_rgba(63,63,70,0.5)]"></div>
        </div>
      )}
    </div>
  );
};
