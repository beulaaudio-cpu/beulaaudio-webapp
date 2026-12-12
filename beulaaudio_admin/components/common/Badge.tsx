'use client';

import React from 'react';
import clsx from 'clsx';

interface BadgeProps {
  variant?: 'amber' | 'emerald' | 'rose' | 'blue' | 'purple' | 'slate';
  size?: 'sm' | 'md';
  status?: string;
  children?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'slate',
  size = 'sm',
  status,
  children,
  className,
}) => {
  let resolvedVariant = variant;
  let resolvedText = children;

  if (status) {
    resolvedText = status.replace('_', ' ');
    switch (status) {
      case 'completed':
      case 'paid':
        resolvedVariant = 'emerald';
        break;
      case 'shipped':
      case 'partial':
        resolvedVariant = 'amber';
        break;
      case 'on_live':
      case 'declined':
      case 'cancelled':
      case 'overdue':
        resolvedVariant = 'rose';
        break;
      case 'ordered':
      case 'accepted':
      case 'pending':
        resolvedVariant = 'blue';
        break;
      default:
        resolvedVariant = 'slate';
    }
  }
  const variantStyles = {
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    slate: 'bg-slate-800/60 text-slate-300 border-slate-700/50',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded font-medium border uppercase tracking-wider font-mono',
        variantStyles[resolvedVariant],
        sizeStyles[size],
        className
      )}
    >
      {resolvedText}
    </span>
  );
};
