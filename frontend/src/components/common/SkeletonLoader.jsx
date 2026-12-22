import React from 'react';

export function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-cream-200 shadow-soft animate-pulse p-4 space-y-4">
      <div className="w-full h-48 bg-stone-200 rounded-xl"></div>
      <div className="h-4 bg-stone-200 rounded w-1/3"></div>
      <div className="h-6 bg-stone-200 rounded w-4/5"></div>
      <div className="h-4 bg-stone-200 rounded w-full"></div>
      <div className="flex items-center justify-between pt-2">
        <div className="h-6 bg-stone-200 rounded w-1/4"></div>
        <div className="h-10 bg-stone-200 rounded-xl w-1/3"></div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}
