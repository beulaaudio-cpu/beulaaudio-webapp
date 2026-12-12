'use client';

import React, { useState } from 'react';
import { LayoutDashboard, Layers, Plus, DollarSign, Menu, CreditCard, Receipt, X } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/lib/auth/provider';
import { splitModule } from '@/lib/nav';
import { NAV_ITEMS } from './Sidebar';

interface MobileNavProps {
  activeModule: string;
  onSelectModule: (id: string) => void;
  onOpenNewOrder: () => void;
  onOpenNewPayment: () => void;
  onOpenNewExpense: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeModule,
  onSelectModule,
  onOpenNewOrder,
  onOpenNewPayment,
  onOpenNewExpense,
}) => {
  const [sheet, setSheet] = useState<'none' | 'quick' | 'menu'>('none');
  const { financeAccess, isSuperAdmin } = useAuth();
  const current = splitModule(activeModule).module;

  const go = (id: string) => {
    onSelectModule(id);
    setSheet('none');
  };

  const tab = (id: string, label: string, icon: React.ReactNode) => (
    <button
      onClick={() => go(id)}
      className={clsx('flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium cursor-pointer', current === id ? 'text-amber-400' : 'text-slate-400')}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <>
      {sheet !== 'none' && (
        <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={() => setSheet('none')}>
          <div
            className="absolute bottom-16 inset-x-0 bg-[#10131c] border-t border-[#222838] rounded-t-2xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button onClick={() => setSheet('none')} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            {sheet === 'quick' ? (
              <div className="grid grid-cols-3 gap-2 pb-2">
                <button onClick={() => { setSheet('none'); onOpenNewOrder(); }} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold flex flex-col items-center gap-1">
                  <Plus className="w-5 h-5" /> Order
                </button>
                {financeAccess && (
                  <>
                    <button onClick={() => { setSheet('none'); onOpenNewPayment(); }} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex flex-col items-center gap-1">
                      <CreditCard className="w-5 h-5" /> Payment
                    </button>
                    <button onClick={() => { setSheet('none'); onOpenNewExpense(); }} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex flex-col items-center gap-1">
                      <Receipt className="w-5 h-5" /> Expense
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 pb-2">
                {NAV_ITEMS.filter((i) => (!i.finance || financeAccess) && (!i.superOnly || isSuperAdmin)).map((i) => (
                  <button key={i.id} onClick={() => go(i.id)} className={clsx('p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1', current === i.id ? 'bg-amber-500 text-black border-amber-400' : 'bg-[#141824] border-[#242a3c] text-slate-200')}>
                    {i.icon}
                    {i.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 h-16 bg-[#0a0d14] border-t border-[#1a1f2c] flex items-end no-print">
        {tab('dashboard', 'Home', <LayoutDashboard className="w-5 h-5" />)}
        {tab('orders', 'Orders', <Layers className="w-5 h-5" />)}
        <button
          onClick={() => setSheet(sheet === 'quick' ? 'none' : 'quick')}
          aria-label="Quick add"
          className="mx-2 mb-3 w-12 h-12 rounded-full bg-amber-500 text-black flex items-center justify-center shadow-lg shadow-amber-500/30 cursor-pointer"
        >
          <Plus className="w-6 h-6" />
        </button>
        {financeAccess ? tab('finance', 'Finance', <DollarSign className="w-5 h-5" />) : tab('calendar', 'Calendar', <Layers className="w-5 h-5" />)}
        <button onClick={() => setSheet(sheet === 'menu' ? 'none' : 'menu')} className="flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-slate-400 cursor-pointer">
          <Menu className="w-5 h-5" />
          More
        </button>
      </nav>
    </>
  );
};
