'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  readOnly?: boolean;
  onChange?: (val: number) => void;
  size?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({
  value,
  readOnly = false,
  onChange,
  size = 20,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayValue = hoverValue !== null ? hoverValue : value;

  const handleClick = (rating: number) => {
    if (!readOnly && onChange) {
      onChange(rating);
    }
  };

  const handleMouseEnter = (rating: number) => {
    if (!readOnly) {
      setHoverValue(rating);
    }
  };

  const handleMouseLeave = () => {
    if (!readOnly) {
      setHoverValue(null);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => handleClick(star)}
          onMouseEnter={() => handleMouseEnter(star)}
          onMouseLeave={handleMouseLeave}
          className={cn(
            "transition-all duration-150 p-0.5 rounded focus:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500",
            readOnly ? "cursor-default" : "cursor-pointer hover:scale-110 active:scale-95"
          )}
          style={{ width: size + 4, height: size + 4 }}
        >
          <Star
            style={{ width: size, height: size }}
            className={cn(
              "transition-colors duration-150",
              star <= displayValue
                ? "fill-indigo-500 text-indigo-500"
                : "text-zinc-700 hover:text-zinc-600"
            )}
          />
        </button>
      ))}
    </div>
  );
};
