'use client';

import React from 'react';
import { Plus, CreditCard, Receipt, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth/provider';
import { NotificationBell } from './NotificationBell';

interface HeaderProps {
  title: string;
  onOpenNewOrder: () => void;
  onOpenNewPayment: () => void;
  onOpenNewExpense: () => void;
  onNavigateModule?: (module: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onOpenNewOrder, onOpenNewPayment, onOpenNewExpense, onNavigateModule }) => {
  const { logOut, financeAccess } = useAuth();

  return (
    <header className="h-14 md:h-16 bg-[#0a0d14] border-b border-[#1a1f2c] px-4 md:px-6 flex items-center justify-between shrink-0 z-20 no-print">
      <h1 className="text-lg font-bold text-white tracking-tight">{title}</h1>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1.5 mr-1">
          <button onClick={onOpenNewOrder} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold rounded-lg cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Order
          </button>
          {financeAccess && (
            <>
              <button onClick={onOpenNewPayment} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-lg cursor-pointer">
                <CreditCard className="w-3.5 h-3.5" /> Payment
              </button>
              <button onClick={onOpenNewExpense} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-semibold rounded-lg cursor-pointer">
                <Receipt className="w-3.5 h-3.5" /> Expense
              </button>
            </>
          )}
        </div>
        <NotificationBell onNavigateModule={onNavigateModule} />
        <button onClick={logOut} title="Sign out" className="p-2 text-slate-400 hover:text-rose-400 hover:bg-[#121520] rounded-lg cursor-pointer">
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
