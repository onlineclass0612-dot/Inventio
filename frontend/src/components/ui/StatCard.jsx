import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  glowColor = 'indigo',
  className,
}) {
  const glowClasses = {
    indigo: 'hover:border-indigo-500/40 hover:shadow-indigo-500/10',
    emerald: 'hover:border-emerald-500/40 hover:shadow-emerald-500/10',
    amber: 'hover:border-amber-500/40 hover:shadow-amber-500/10',
    rose: 'hover:border-rose-500/40 hover:shadow-rose-500/10',
    cyan: 'hover:border-cyan-500/40 hover:shadow-cyan-500/10',
  };

  const iconBgClasses = {
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        'glass-panel rounded-2xl p-5 relative overflow-hidden transition-all duration-300 shadow-xl',
        glowClasses[glowColor],
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1.5 font-sans">
            {value}
          </h3>
        </div>
        {Icon && (
          <div className={cn('p-2.5 rounded-xl border', iconBgClasses[glowColor])}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3.5 flex items-center justify-between text-xs">
        {trend ? (
          <div className="flex items-center gap-1.5 font-medium">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border',
                trend.isPositive
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              )}
            >
              {trend.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {trend.value}
            </span>
            <span className="text-slate-400">{trend.label}</span>
          </div>
        ) : subtitle ? (
          <span className="text-slate-400">{subtitle}</span>
        ) : (
          <div />
        )}
      </div>
    </motion.div>
  );
}
