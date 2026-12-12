'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  X, 
  CheckCheck, 
  Calendar, 
  CreditCard, 
  Receipt, 
  Star, 
  ExternalLink,
  Layers,
  Truck,
  Wallet
} from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

export interface AdminNotification {
  id: string;
  type: 'booking' | 'income' | 'expense' | 'review';
  title: string;
  message: string;
  time: string;
  read: boolean;
  meta?: Record<string, any>;
}

interface NotificationBellProps {
  onNavigateModule?: (module: string) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onNavigateModule }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Load recent notifications from Neon Edge APIs
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const [bRes, iRes, eRes] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/finance?type=income'),
          fetch('/api/finance?type=expenses'),
        ]);
        const [bData, iData, eData] = await Promise.all([
          bRes.json(), iRes.json(), eRes.json(),
        ]);

        const notifs: AdminNotification[] = [];

        // Recent bookings
        if (bData.success && Array.isArray(bData.bookings)) {
          bData.bookings.slice(0, 10).forEach((b: any) => {
            notifs.push({
              id: `booking-${b.id}`,
              type: 'booking',
              title: `New Order: ${b.customer?.name || 'Customer'}`,
              message: `${b.event?.date} · ${b.setup?.packageName || 'Audio Setup'}`,
              time: b.createdAt || '',
              read: false,
              meta: { bookingId: b.id, module: 'orders' },
            });
          });
        }

        // Recent income
        if (iData.success && Array.isArray(iData.income)) {
          iData.income.slice(0, 10).forEach((i: any) => {
            notifs.push({
              id: `income-${i.id}`,
              type: 'income',
              title: `Payment Received`,
              message: `${formatINR(i.amount)} · ${i.bookingId || 'General'}`,
              time: i.createdAt || '',
              read: false,
              meta: { module: 'finance:income' },
            });
          });
        }

        // Recent expenses
        if (eData.success && Array.isArray(eData.expenses)) {
          eData.expenses.slice(0, 10).forEach((e: any) => {
            notifs.push({
              id: `expense-${e.id}`,
              type: 'expense',
              title: `Expense Logged`,
              message: `${e.category} · ${formatINR(e.amount)}`,
              time: e.createdAt || '',
              read: false,
              meta: { module: 'finance:expenses' },
            });
          });
        }

        // Sort by time descending
        notifs.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

        setNotifications(notifs.slice(0, 40));
        setUnreadCount(notifs.length);
      } catch (err) {
        console.warn('Failed to load notifications:', err);
      }
    };

    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleNavigate = (meta: AdminNotification['meta']) => {
    if (!meta) return;
    setIsOpen(false);
    if (onNavigateModule && meta.module) {
      onNavigateModule(meta.module);
    }
  };

  const ICONS: Record<string, any> = {
    booking: Truck,
    income: CreditCard,
    expense: Receipt,
    review: Star,
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full hover:bg-white/10 text-zinc-300 hover:text-white transition-colors relative"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
        )}
      </button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute right-0 mt-2 w-80 bg-[#0e121b] border border-[#202535] rounded-2xl shadow-2xl z-50 flex flex-col"
        >
          <div className="p-4 border-b border-[#1e2536] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              Notifications
            </h3>
            <button
              onClick={markAllRead}
              className="text-xs text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              Mark all read
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-sm">
                No new notifications.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNavigate(n.meta)}
                  className="p-3 border-b border-[#1e2536] hover:bg-white/5 cursor-pointer flex items-center gap-3 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                    <span className="w-4 h-4">
                      {ICONS[n.type]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{n.title}</h4>
                    <p className="text-[10px] text-slate-400 truncate">{n.message}</p>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      {new Date(n.time).toLocaleDateString()}
                    </span>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                  )}
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-3 border-t border-[#1e2536] bg-[#0a0c11]">
              <button
                onClick={() => {
                  if (onNavigateModule) onNavigateModule('orders');
                  setIsOpen(false);
                }}
                className="w-full py-2 px-4 rounded-xl border border-white/10 bg-[#171b26] text-xs font-bold text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                View All Activity
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
