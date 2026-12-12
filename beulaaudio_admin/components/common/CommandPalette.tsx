'use client';

import React, { useEffect, useState } from 'react';
import { Search, PlusCircle, CreditCard, DollarSign, Users, Package, Box, Calendar, Calculator, Sparkles, X } from 'lucide-react';
import clsx from 'clsx';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
  onOpenNewOrder: () => void;
  onOpenNewPayment: () => void;
  onOpenNewExpense: () => void;
  onOpenCalculator: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenNewOrder,
  onOpenNewPayment,
  onOpenNewExpense,
  onOpenCalculator,
}) => {
  const [query, setQuery] = useState('');

  const commands = [
    {
      id: 'new-order',
      title: 'New Offline Booking / Order',
      category: 'Actions',
      shortcut: 'N',
      icon: <PlusCircle className="w-4 h-4 text-amber-400" />,
      action: () => {
        onOpenNewOrder();
        onClose();
      },
    },
    {
      id: 'new-payment',
      title: 'Record Customer Payment',
      category: 'Actions',
      shortcut: 'P',
      icon: <CreditCard className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onOpenNewPayment();
        onClose();
      },
    },
    {
      id: 'new-expense',
      title: 'Record Business / Event Expense',
      category: 'Actions',
      shortcut: 'E',
      icon: <DollarSign className="w-4 h-4 text-rose-400" />,
      action: () => {
        onOpenNewExpense();
        onClose();
      },
    },
    {
      id: 'open-calc',
      title: 'Open 8-Mode Financial Calculator',
      category: 'Tools',
      shortcut: 'C',
      icon: <Calculator className="w-4 h-4 text-amber-400" />,
      action: () => {
        onOpenCalculator();
        onClose();
      },
    },
    {
      id: 'nav-dashboard',
      title: 'Go to Business Dashboard',
      category: 'Navigation',
      icon: <Sparkles className="w-4 h-4 text-slate-400" />,
      action: () => {
        onNavigate('dashboard');
        onClose();
      },
    },
    {
      id: 'nav-orders',
      title: 'Go to Orders & Bookings',
      category: 'Navigation',
      icon: <Box className="w-4 h-4 text-slate-400" />,
      action: () => {
        onNavigate('orders');
        onClose();
      },
    },
    {
      id: 'nav-finance',
      title: 'Go to Finance Control Center',
      category: 'Navigation',
      icon: <DollarSign className="w-4 h-4 text-slate-400" />,
      action: () => {
        onNavigate('finance');
        onClose();
      },
    },
    {
      id: 'nav-inventory',
      title: 'Go to Warehouse Inventory',
      category: 'Navigation',
      icon: <Package className="w-4 h-4 text-slate-400" />,
      action: () => {
        onNavigate('inventory');
        onClose();
      },
    },
    {
      id: 'nav-calendar',
      title: 'Go to Event Calendar',
      category: 'Navigation',
      icon: <Calendar className="w-4 h-4 text-slate-400" />,
      action: () => {
        onNavigate('calendar');
        onClose();
      },
    },
  ];

  const filtered = commands.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-[#0f121a] border border-[#262c3e] rounded-xl shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-100">
        {/* Search input */}
        <div className="flex items-center px-4 py-3 border-b border-[#232838] bg-[#141722]">
          <Search className="w-5 h-5 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search orders, finance, inventory, or actions... (Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 font-mono">
              No matching commands or navigation items found.
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left hover:bg-[#191d29] text-slate-200 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-slate-900/80 border border-slate-800 group-hover:border-slate-700">
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white group-hover:text-amber-400 transition-colors">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider font-mono">
                        {item.category}
                      </div>
                    </div>
                  </div>

                  {item.shortcut && (
                    <kbd className="px-2 py-0.5 text-xs font-mono bg-slate-900 border border-slate-800 text-slate-400 rounded">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-[#0a0d13] border-t border-[#1e2330] flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Beula Audio Command Center</span>
          <span>Press ESC to exit</span>
        </div>
      </div>
    </div>
  );
};
