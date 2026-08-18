import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export const Input = forwardRef(function Input(
  { label, error, helperText, prefixIcon: PrefixIcon, suffixIcon: SuffixIcon, className, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-slate-300 mb-1.5 tracking-wide">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {PrefixIcon && (
          <div className="absolute left-3 text-slate-400 pointer-events-none">
            <PrefixIcon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-slate-900/70 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-all duration-150',
            'focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
            'disabled:opacity-50 disabled:bg-slate-950',
            PrefixIcon && 'pl-9',
            SuffixIcon && 'pr-9',
            error && 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20',
            className
          )}
          {...props}
        />
        {SuffixIcon && (
          <div className="absolute right-3 text-slate-400 pointer-events-none">
            <SuffixIcon className="w-4 h-4" />
          </div>
        )}
      </div>
      {error ? (
        <p className="text-xs text-rose-400 mt-1">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 mt-1">{helperText}</p>
      ) : null}
    </div>
  );
});
