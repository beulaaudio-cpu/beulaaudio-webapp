'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/provider';
import { LoginView } from '@/components/auth/LoginView';
import { AdminLayout } from '@/components/layout/AdminLayout';

// Module Views
import { DashboardView } from '@/components/modules/DashboardView';
import { OrdersView } from '@/components/modules/OrdersView';
import { CalendarView } from '@/components/modules/CalendarView';
import { DispatchView } from '@/components/modules/DispatchView';
import { InventoryView } from '@/components/modules/InventoryView';
import { PackagesView } from '@/components/modules/PackagesView';
import { CustomersView } from '@/components/modules/CustomersView';
import { FinanceView } from '@/components/modules/FinanceView';
import { IncomeView } from '@/components/modules/IncomeView';
import { ExpensesView } from '@/components/modules/ExpensesView';
import { WagesView } from '@/components/modules/WagesView';
import { ReportsView } from '@/components/modules/ReportsView';
import { ReviewsView } from '@/components/modules/ReviewsView';
import { AuditView } from '@/components/modules/AuditView';
import { WebsiteView } from '@/components/modules/WebsiteView';
import { AdminUsersView } from '@/components/modules/AdminUsersView';
import { TabBar } from '@/components/common/TabBar';
import { MODULE_TABS, normalizeModule, splitModule } from '@/lib/nav';

export default function AdminApp() {
  const { user, loading } = useAuth();
  const [activeModule, setActiveModule] = useState<string>('dashboard');

  const role: any = user?.role || 'technician';
  const isSuperAdmin = Boolean(user && (role === 'super_admin' || user.email === 'beulaaudiotvla@gmail.com' || user.email === 'admin@beulaaudio.com'));
  const isManager = Boolean(user && (role === 'manager' || role === 'super_admin'));
  const financeAccess = Boolean(user && (user.financeAccess || isSuperAdmin));

  // Data state loaded via Neon Edge API (no Firebase subscriptions)
  const [bookings, setBookings] = useState<any[]>([]);
  const [income, setIncome] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [wages, setWages] = useState<any[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  // Quick-action modal triggers
  const [newOrderModalOpen, setNewOrderModalOpen] = useState(false);
  const [newPaymentModalOpen, setNewPaymentModalOpen] = useState(false);
  const [newExpenseModalOpen, setNewExpenseModalOpen] = useState(false);

  // Load data from Neon Edge APIs
  useEffect(() => {
    if (!user) return;

    const loadAll = async () => {
      try {
        const [bRes, iRes, eRes, wRes, invRes] = await Promise.all([
          fetch('/api/bookings', { credentials: 'include' }),
          fetch('/api/finance?type=income', { credentials: 'include' }),
          fetch('/api/finance?type=expenses', { credentials: 'include' }),
          fetch('/api/finance?type=wages', { credentials: 'include' }),
          fetch('/api/inventory', { credentials: 'include' }),
        ]);

        const [bData, iData, eData, wData, invData] = await Promise.all([
          bRes.json(), iRes.json(), eRes.json(), wRes.json(), invRes.json(),
        ]);

        if (bData.success) setBookings(bData.bookings);
        if (iData.success) setIncome(iData.income);
        if (eData.success) setExpenses(eData.expenses);
        if (wData.success) setWages(wData.wages);
        if (invData.success) {
          const invMap: Record<string, number> = {};
          invData.inventory.forEach((item: any) => { invMap[item.key] = item.total_stock; });
          setInventory(invMap);
        }
      } catch (err) {
        console.error('Failed to load admin data:', err);
      }
    };

    loadAll();
  }, [user]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#050608] flex flex-col items-center justify-center gap-4 select-none">
        <img
          src="/BeulaAudio-BlackBG.jpg"
          alt="Beula Audio"
          className="w-16 h-16 rounded-2xl object-contain border border-amber-400/30 shadow-xl shadow-amber-500/20 bg-black"
        />
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono text-zinc-400">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginView />;
  }

  const { module, tab } = splitModule(activeModule);
  const navigate = (id: string) => setActiveModule(normalizeModule(id));
  const openBooking = (b: any) => setSelectedBookingId(b.id);

  const withTabs = (children: React.ReactNode) => {
    const tabs = ((MODULE_TABS as any)[module] || []).filter(
      (t: any) => (!t.superAdminOnly || isSuperAdmin) && (!t.financeOnly || financeAccess)
    );
    if (tabs.length < 2) return children;
    const current = tabs.find((t: any) => t.id === tab)?.id ?? tabs[0].id;
    return (
      <>
        <TabBar tabs={tabs} active={current} onChange={(id: string) => setActiveModule(`${module}:${id}`)} />
        {renderTab(current)}
      </>
    );
  };

  const renderTab = (t: string) => {
    switch (`${module}:${t}`) {
      case 'orders:list':
        return <OrdersView bookings={bookings} onSelectBooking={openBooking} onOpenNewOrder={() => setNewOrderModalOpen(true)} onAdvanceStage={(id, stage) => {}} />;
      case 'orders:dispatch':
        return <DispatchView bookings={bookings} onSelectBooking={openBooking} onAdvanceStage={(id, stage) => {}} />;
      case 'website:overview':
      case 'website:content':
      case 'website:sections':
      case 'website:bookings':
      case 'website:pricing':
        return <WebsiteView tab={t} onNavigate={navigate} />;
      case 'finance:overview':
        return <FinanceView />;
      case 'finance:income':
        return <IncomeView />;
      case 'finance:expenses':
        return <ExpensesView />;
      case 'finance:wages':
        return <WagesView />;
      case 'finance:reports':
        return <ReportsView />;
      case 'settings:team':
        return <AdminUsersView />;
      case 'settings:audit':
        return <AuditView />;
      default:
        return null;
    }
  };

  const renderModule = () => {
    switch (module) {
      case 'orders':
        return withTabs(null);
      case 'finance':
        return financeAccess ? withTabs(null) : <div className="p-8 text-center text-slate-500 text-sm">You do not have finance access.</div>;
      case 'website':
        return withTabs(null);
      case 'settings':
        return isSuperAdmin ? withTabs(null) : <div className="p-8 text-center text-slate-500 text-sm">Super administrator access required.</div>;
      case 'calendar':
        return <CalendarView bookings={bookings} onSelectBooking={openBooking} />;
      case 'inventory':
        return <InventoryView inventory={inventory} bookings={bookings} onInventoryAdjusted={() => {}} />;
      case 'packages':
        return <PackagesView />;
      case 'customers':
        return <CustomersView />;
      case 'reviews':
        return <ReviewsView />;
      default:
        return (
          <DashboardView
            bookings={bookings}
            incomes={income}
            expenses={expenses}
            wages={wages}
            inventory={inventory as any}
            onNavigate={navigate}
            onSelectBooking={openBooking}
            onOpenNewOrder={() => setNewOrderModalOpen(true)}
            onOpenNewPayment={() => setNewPaymentModalOpen(true)}
            onOpenNewExpense={() => setNewExpenseModalOpen(true)}
          />
        );
    }
  };

  return (
    <AdminLayout
      activeModule={activeModule}
      onSelectModule={navigate}
      bookings={bookings}
      incomes={income}
      expenses={expenses}
      wages={wages}
      selectedBookingId={selectedBookingId}
      onCloseBooking={() => setSelectedBookingId(null)}
      newOrderModalOpen={newOrderModalOpen}
      setNewOrderModalOpen={setNewOrderModalOpen}
      newPaymentModalOpen={newPaymentModalOpen}
      setNewPaymentModalOpen={setNewPaymentModalOpen}
      newExpenseModalOpen={newExpenseModalOpen}
      setNewExpenseModalOpen={setNewExpenseModalOpen}
    >
      {renderModule()}
    </AdminLayout>
  );
}
