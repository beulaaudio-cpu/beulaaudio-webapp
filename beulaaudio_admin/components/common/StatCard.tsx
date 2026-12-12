'use client';

import React from 'react';
import clsx from 'clsx';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  secondaryValue?: string;
  change?: {
    value: string;
    trend: 'up' | 'down' | 'neutral';
    label?: string;
  };
  icon?: React.ReactNode;
  variant?: 'default' | 'amber' | 'emerald' | 'rose' | 'blue';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  secondaryValue,
  change,
  icon,
  variant = 'default',
  onClick,
}) => {
  const borderVariants = {
    default: 'border-[#222634] hover:border-slate-700',
    amber: 'border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-transparent',
    emerald: 'border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent',
    rose: 'border-rose-500/30 bg-gradient-to-br from-rose-500/5 to-transparent',
    blue: 'border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent',
  };

  return (
    <div
      onClick={onClick}
      className={clsx(
        'p-4 rounded-xl border bg-[#11141c] transition-all duration-200',
        borderVariants[variant],
        onClick && 'cursor-pointer hover:scale-[1.01]'
      )}
    >
      <div className="flex items-center justify-between text-slate-400 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
          {title}
        </span>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div>
          <div className="text-xl sm:text-2xl font-bold tracking-tight text-white font-mono">
            {value}
          </div>
          {secondaryValue && (
            <div className="text-xs text-slate-400 mt-0.5">{secondaryValue}</div>
          )}
        </div>

        {change && (
          <div
            className={clsx(
              'flex items-center gap-1 text-xs font-medium font-mono px-1.5 py-0.5 rounded',
              change.trend === 'up' && 'text-emerald-400 bg-emerald-500/10',
              change.trend === 'down' && 'text-rose-400 bg-rose-500/10',
              change.trend === 'neutral' && 'text-slate-400 bg-slate-800'
            )}
          >
            {change.trend === 'up' && <TrendingUp className="w-3 h-3" />}
            {change.trend === 'down' && <TrendingDown className="w-3 h-3" />}
            {change.trend === 'neutral' && <Minus className="w-3 h-3" />}
            <span>{change.value}</span>
          </div>
        )}
      </div>
    </div>
  );
};
