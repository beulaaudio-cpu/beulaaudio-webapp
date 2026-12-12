'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  Layers, 
  Truck, 
  Package, 
  DollarSign, 
  Music, 
  Calendar, 
  Star, 
  Settings 
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/lib/auth/provider';
import { ModuleId, splitModule } from '@/lib/nav';

export const NAV_ITEMS: { id: ModuleId; label: string; icon: React.ReactNode; badge?: string; finance?: boolean; superOnly?: boolean }[] = [
  { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'orders', label: 'Orders', icon: <Layers className="w-5 h-5" /> },
  { id: 'inventory', label: 'Gear Stock', icon: <Package className="w-5 h-5" /> },
  { id: 'finance', label: 'Cash Book', icon: <DollarSign className="w-5 h-5" />, finance: true },
  { id: 'packages', label: 'Audio Setups', icon: <Music className="w-5 h-5" /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
  { id: 'reviews', label: 'Reviews', icon: <Star className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, superOnly: true },
];

export interface SidebarProps {
  activeModule: string;
  onSelectModule: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeModule, onSelectModule }) => {
  const { financeAccess, isSuperAdmin } = useAuth();
  const current = splitModule(activeModule).module;

  return (
    <aside className="hidden md:flex w-56 lg:w-60 h-screen shrink-0 flex-col bg-[#07090e] border-r border-[#1a1f2c] no-print">
      <div className="h-16 flex items-center gap-3 px-4 border-b border-[#1a1f2c]">
        <img src="/BeulaAudio-BlackBG.jpg" alt="" className="w-9 h-9 rounded-lg object-contain bg-black border border-[#1a1f2c]" />
        <span className="text-[15px] font-bold tracking-wide text-white">Beula Audio</span>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV_ITEMS.filter((i) => (!i.finance || financeAccess) && (!i.superOnly || isSuperAdmin)).map((item) => {
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectModule(item.id)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer',
                active ? 'bg-amber-500 text-black' : 'text-slate-300 hover:bg-[#121520] hover:text-white'
              )}
            >
              <span className={active ? 'text-black' : 'text-slate-500'}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
