'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/provider';
import { CheckCircle2, Truck, Radio, XCircle, X } from 'lucide-react';

interface UserStatusAlert {
  id: string;
  bookingId: string;
  title: string;
  message: string;
  stage: string;
  isCancelled: boolean;
}

export function UserStatusNotification() {
  const { user } = useAuth();
  const [activeAlert, setActiveAlert] = useState<UserStatusAlert | null>(null);
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});

  // No real-time Firebase listener — alerts are shown only when set externally
  // via the beula:booking-update window event dispatched by the booking flow.
  useEffect(() => {
    if (!user?.uid) return;

    const handleBookingUpdate = (event: Event) => {
      const data = (event as CustomEvent).detail as Partial<UserStatusAlert>;
      if (!data.bookingId) return;
      const alertKey = `${data.bookingId}-${data.stage || 'ordered'}-${data.title}`;
      if (dismissedIds[alertKey]) return;

      setActiveAlert({
        id: alertKey,
        bookingId: data.bookingId,
        title: data.title || `Booking #${data.bookingId} Updated`,
        message: data.message || 'Your booking status has changed.',
        stage: data.stage || 'ordered',
        isCancelled: data.isCancelled ?? false,
      });
    };

    window.addEventListener('beula:booking-update' as any, handleBookingUpdate as any);
    return () => window.removeEventListener('beula:booking-update' as any, handleBookingUpdate as any);
  }, [user?.uid, dismissedIds]);

  if (!activeAlert) return null;

  const handleDismiss = () => {
    setDismissedIds((prev) => ({ ...prev, [activeAlert.id]: true }));
    setActiveAlert(null);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-[calc(100vw-3rem)] animate-in slide-in-from-bottom-5 duration-300">
      <div className={`p-4 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-start gap-3  text-xs ${
        activeAlert.isCancelled 
          ? 'bg-red-950/80 border-red-500/40 text-red-100 '
          : 'bg-black/90 border-amber-400/40 text-white '
      }`}>
        <div className={`p-2 rounded-xl shrink-0 ${
          activeAlert.isCancelled ? 'bg-red-500/20 text-red-400' : 'bg-amber-400/20 text-amber-300'
        }`}>
          {activeAlert.isCancelled ? (
            <XCircle className="w-5 h-5" />
          ) : activeAlert.stage === 'shipped' ? (
            <Truck className="w-5 h-5" />
          ) : activeAlert.stage === 'accepted' ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <Radio className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-sm truncate">
              {activeAlert.title}
            </span>
            <button
              onClick={handleDismiss}
              className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="font-sans text-xs text-zinc-300 mt-1 leading-relaxed">
            {activeAlert.message}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={() => {
                handleDismiss();
                window.dispatchEvent(new CustomEvent("beula:navigate-track"));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold   transition-colors ${
                activeAlert.isCancelled
                  ? 'bg-red-500 hover:bg-red-400 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 text-black'
              }`}
            >
              Track Package
            </button>
            <button
              onClick={handleDismiss}
              className="text-xs text-zinc-400 hover:text-white  "
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
