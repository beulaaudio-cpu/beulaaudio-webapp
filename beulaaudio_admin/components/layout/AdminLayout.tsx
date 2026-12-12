'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { NewOrderModal } from '../modules/NewOrderModal';
import { NewPaymentModal } from '../modules/NewPaymentModal';
import { NewExpenseModal } from '../modules/NewExpenseModal';
import { OrderDetailModal } from '../modules/OrderDetailModal';
import { PrintReceiptModal } from '../modules/PrintReceiptModal';
import { AlarmManager } from '../alarm/AlarmManager';
import { Booking, BookingStage, IncomeRecord, ExpenseRecord, WageRecord } from '@/shared/types';
import { updateBookingStage } from '@/lib/firestore/bookings';
import { MODULE_TITLES, splitModule } from '@/lib/nav';
import { useAuth } from '@/lib/auth/provider';

interface AdminLayoutProps {
  activeModule: string;
  onSelectModule: (module: string) => void;
  bookings: Booking[];
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  wages: WageRecord[];
  selectedBookingId: string | null;
  onCloseBooking: () => void;
  children: React.ReactNode;
  newOrderModalOpen: boolean;
  setNewOrderModalOpen: (v: boolean) => void;
  newPaymentModalOpen: boolean;
  setNewPaymentModalOpen: (v: boolean) => void;
  newExpenseModalOpen: boolean;
  setNewExpenseModalOpen: (v: boolean) => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeModule,
  onSelectModule,
  bookings,
  incomes,
  expenses,
  wages,
  selectedBookingId,
  onCloseBooking,
  children,
  newOrderModalOpen,
  setNewOrderModalOpen,
  newPaymentModalOpen,
  setNewPaymentModalOpen,
  newExpenseModalOpen,
  setNewExpenseModalOpen,
}) => {
  const { adminUser, financeAccess } = useAuth();
  const [preselectedBookingId, setPreselectedBookingId] = useState<string | undefined>();
  const [printBooking, setPrintBooking] = useState<Booking | null>(null);

  // Always show the live copy of the open order so edits and alarm changes appear immediately.
  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) ?? null;

  // Shortcuts: N = new order, P = payment, E = expense (ignored while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'n') setNewOrderModalOpen(true);
      else if (k === 'p' && financeAccess) setNewPaymentModalOpen(true);
      else if (k === 'e' && financeAccess) setNewExpenseModalOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [financeAccess, setNewOrderModalOpen, setNewPaymentModalOpen, setNewExpenseModalOpen]);

  const advance = async (bookingId: string, nextStage: BookingStage) => {
    try {
      await updateBookingStage(bookingId, nextStage);
    } catch (err) {
      console.error('Failed to advance stage:', err);
    }
  };

  const title = MODULE_TITLES[splitModule(activeModule).module];

  return (
    <div className="flex h-screen bg-[#050608] text-slate-100 overflow-hidden font-sans">
      <Sidebar activeModule={activeModule} onSelectModule={onSelectModule} />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Header
          title={title}
          onOpenNewOrder={() => setNewOrderModalOpen(true)}
          onOpenNewPayment={() => {
            setPreselectedBookingId(undefined);
            setNewPaymentModalOpen(true);
          }}
          onOpenNewExpense={() => {
            setPreselectedBookingId(undefined);
            setNewExpenseModalOpen(true);
          }}
          onNavigateModule={onSelectModule}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-8 bg-[#07090e]/60">
          <div className="max-w-7xl mx-auto space-y-5">{children}</div>
        </main>
      </div>

      <MobileNav
        activeModule={activeModule}
        onSelectModule={onSelectModule}
        onOpenNewOrder={() => setNewOrderModalOpen(true)}
        onOpenNewPayment={() => setNewPaymentModalOpen(true)}
        onOpenNewExpense={() => setNewExpenseModalOpen(true)}
      />

      <AlarmManager bookings={bookings} />

      <NewOrderModal isOpen={newOrderModalOpen} onClose={() => setNewOrderModalOpen(false)} onOrderCreated={() => setNewOrderModalOpen(false)} />

      <NewPaymentModal
        open={newPaymentModalOpen}
        onClose={() => setNewPaymentModalOpen(false)}
        onSave={() => setNewPaymentModalOpen(false)}
      />

      <NewExpenseModal
        open={newExpenseModalOpen}
        onClose={() => setNewExpenseModalOpen(false)}
        onSave={() => setNewExpenseModalOpen(false)}
      />

      <OrderDetailModal
        isOpen={!!selectedBooking}
        onClose={onCloseBooking}
        booking={selectedBooking}
        allIncomes={incomes}
        allExpenses={expenses}
        allWages={wages}
        onOpenPaymentForBooking={(id) => {
          setPreselectedBookingId(id);
          setNewPaymentModalOpen(true);
        }}
        onOpenExpenseForBooking={(id) => {
          setPreselectedBookingId(id);
          setNewExpenseModalOpen(true);
        }}
        onAdvanceStage={advance}
        onPrintReceipt={(b) => setPrintBooking(b)}
      />

      <PrintReceiptModal isOpen={!!printBooking} onClose={() => setPrintBooking(null)} booking={printBooking} incomes={incomes} />
    </div>
  );
};
