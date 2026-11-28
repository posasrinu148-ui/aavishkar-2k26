import React from 'react';

/**
 * Reusable shimmer skeleton components for smooth loading states
 */

export function SkeletonBox({ className = '', style = {} }) {
  return (
    <div
      className={`animate-shimmer rounded bg-surface-container-high ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton({ count = 1 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 shadow-xs flex flex-col gap-4 animate-fade-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-4 w-28" />
            <SkeletonBox className="h-5 w-20 rounded-full" />
          </div>

          {/* Media placeholder */}
          <SkeletonBox className="h-44 w-full rounded-lg" />

          {/* Title & subtitle */}
          <div className="flex flex-col gap-2">
            <SkeletonBox className="h-5 w-3/4" />
            <SkeletonBox className="h-3 w-1/2" />
          </div>

          {/* Footer details */}
          <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between">
            <SkeletonBox className="h-4 w-24" />
            <SkeletonBox className="h-7 w-20 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableRowSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="w-full flex flex-col divide-y divide-outline-variant/20">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="py-3 px-4 flex items-center gap-4 animate-fade-in">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <SkeletonBox
              key={cIdx}
              className={`h-4 ${
                cIdx === 0
                  ? 'w-1/4'
                  : cIdx === cols - 1
                  ? 'w-20 ml-auto'
                  : 'w-1/6'
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function StatSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col gap-2 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-3 w-24" />
            <SkeletonBox className="h-6 w-6 rounded-full" />
          </div>
          <SkeletonBox className="h-8 w-16 my-1" />
          <SkeletonBox className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-6 shadow-sm flex flex-col gap-5 max-w-2xl mx-auto animate-fade-in">
      <SkeletonBox className="h-6 w-48 mb-2" />
      <div className="flex flex-col gap-2">
        <SkeletonBox className="h-4 w-28" />
        <SkeletonBox className="h-10 w-full rounded" />
      </div>
      <div className="flex flex-col gap-2">
        <SkeletonBox className="h-4 w-36" />
        <SkeletonBox className="h-24 w-full rounded" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <SkeletonBox className="h-10 w-full rounded" />
        <SkeletonBox className="h-10 w-full rounded" />
      </div>
      <SkeletonBox className="h-10 w-32 rounded mt-2 self-end" />
    </div>
  );
}

export default {
  SkeletonBox,
  CardSkeleton,
  TableRowSkeleton,
  StatSkeleton,
  FormSkeleton
};
