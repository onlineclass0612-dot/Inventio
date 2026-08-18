import React from 'react';
import { cn } from '../../utils/cn';

export function LoadingSkeleton({ type = 'card', count = 1, rows = 5, columns = 4, className }) {
  if (type === 'table') {
    return (
      <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-4">
        <div className="h-10 bg-slate-800/60 rounded-xl animate-shimmer" />
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {Array.from({ length: columns }).map((_, c) => (
              <div key={c} className="h-8 bg-slate-800/40 rounded-lg animate-shimmer" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5', className)}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="h-4 w-24 bg-slate-800/60 rounded-md animate-shimmer" />
            <div className="h-8 w-32 bg-slate-800/80 rounded-lg animate-shimmer" />
            <div className="h-3 w-20 bg-slate-800/40 rounded-md animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('h-32 bg-slate-800/50 rounded-2xl animate-shimmer', className)} />
  );
}
