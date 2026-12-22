import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ rating = 5, size = 16, showScore = false, numReviews = null }) {
  const rounded = Math.round(rating * 10) / 10;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={`${
              star <= Math.round(rating)
                ? 'text-turmeric-500 fill-turmeric-500'
                : 'text-stone-300'
            }`}
          />
        ))}
      </div>
      {showScore && (
        <span className="text-xs font-semibold text-stone-700 ml-1">
          {rounded.toFixed(1)}
        </span>
      )}
      {numReviews !== null && (
        <span className="text-xs text-stone-500">
          ({numReviews})
        </span>
      )}
    </div>
  );
}
