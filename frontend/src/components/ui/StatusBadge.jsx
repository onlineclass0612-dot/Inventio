import React from 'react';
import { cn } from '../../utils/cn';

export function StatusBadge({ status, label, className }) {
  const getStyle = () => {
    switch (status) {
      case 'in_stock':
      case 'IN':
      case 'active':
      case 'admin':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          dot: 'bg-emerald-400',
          defaultLabel: status === 'in_stock' ? 'In Stock' : status === 'IN' ? 'Stock In' : status === 'admin' ? 'Admin' : 'Active',
        };
      case 'low_stock':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          dot: 'bg-amber-400 animate-pulse',
          defaultLabel: 'Low Stock',
        };
      case 'out_of_stock':
      case 'danger':
        return {
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          dot: 'bg-rose-400',
          defaultLabel: 'Out of Stock',
        };
      case 'OUT':
      case 'staff':
        return {
          bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
          dot: 'bg-indigo-400',
          defaultLabel: status === 'OUT' ? 'Stock Out' : 'Staff',
        };
      default:
        return {
          bg: 'bg-slate-500/10 text-slate-300 border-slate-500/20',
          dot: 'bg-slate-400',
          defaultLabel: status,
        };
    }
  };

  const style = getStyle();

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border tracking-wide select-none',
        style.bg,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} />
      {label || style.defaultLabel}
    </span>
  );
}
