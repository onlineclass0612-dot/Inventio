import React from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '../../utils/cn';

export function EmptyState({
  title = 'No records found',
  description = 'There are no items matching your criteria at this time.',
  icon: Icon = PackageOpen,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center border-dashed border-slate-800',
        className
      )}
    >
      <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h4 className="text-base font-semibold text-slate-100">{title}</h4>
      <p className="text-xs text-slate-400 max-w-sm mt-1 mb-5 leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
