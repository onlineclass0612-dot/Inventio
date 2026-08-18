import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export function ChartCard({
  title,
  subtitle,
  actions,
  children,
  className,
  minHeight = 'min-h-[300px]',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className={cn('glass-panel rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col', className)}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      <div className={cn('w-full flex-1', minHeight)}>{children}</div>
    </motion.div>
  );
}
