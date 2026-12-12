'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Printer, CreditCard, Receipt, Save, Ban, Trash2, Plus } from 'lucide-react';
import clsx from 'clsx';
import {
  Booking,
  BookingStage,
  BookingStatus,
  EventType,
  ExpenseRecord,
  IncomeRecord,
  PackageDefinition,
  WageRecord,
} from '@/shared/types';
import { formatINR } from '@/lib/finance/money';
import { calculateEventFinancials } from '@/lib/finance/profit';
import { cancelBooking, updateBookingDetails, updateBookingStatus } from '@/lib/firestore/bookings';
import { subscribePackages } from '@/lib/firestore/packages';
import { Modal } from '../common/Modal';
import { useAuth } from '@/lib/auth/provider';
import { AlarmButton } from '../alarm/AlarmButton';

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  allIncomes: IncomeRecord[];
  allExpenses: ExpenseRecord[];
  allWages: WageRecord[];
  onOpenPaymentForBooking: (bookingId: string) => void;
  onOpenExpenseForBooking: (bookingId: string) => void;
  onAdvanceStage: (bookingId: string, stage: BookingStage) => void;
  onPrintReceipt: (booking: Booking) => void;
}

const STAGES: BookingStage[] = ['ordered', 'accepted', 'shipped', 'on_live', 'completed'];
const EVENT_TYPES: EventType[] = ['marriage', 'birthday', 'ear_piercing', 'corporate', 'others'];
const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

const inputCls =
  'w-full bg-[#0b0e15] border border-[#252b3d] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500/70';

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={clsx('block', className)}>
      <span className="block text-[11px] font-medium text-slate-400 mb-1">{label}</span>
      {children}
    </label>
  );
}

function num(v: string) {
  const n = parseFloat(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  booking,
  allIncomes,
  allExpenses,
  allWages,
  onOpenPaymentForBooking,
  onOpenExpenseForBooking,
  onAdvanceStage,
  onPrintReceipt,
}) => {
  const { financeAccess, adminUser } = useAuth();
  const actor = adminUser?.email || 'admin';
  const [draft, setDraft] = useState<Booking | null>(null);
  const [packages, setPackages] = useState<PackageDefinition[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');

  useEffect(() => {
    subscribePackages(() => {});
  }, []);

  // Re-seed the form whenever a different order opens, or the saved order changes underneath us.
  const bookingKey = booking ? `${booking.id}:${booking.updatedAt}` : '';
  useEffect(() => {
    setDraft(booking ? (JSON.parse(JSON.stringify(booking)) as Booking) : null);
    setCancelOpen(false);
    setReason('');
  }, [bookingKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(
    () => !!booking && !!draft && JSON.stringify({ c: booking.customer, e: booking.event, s: booking.setup, n: booking.notes }) !== JSON.stringify({ c: draft.customer, e: draft.event, s: draft.setup, n: draft.notes }),
    [booking, draft]
  );

  if (!booking || !draft) return null;

  const setup = draft.setup;
  const billed = (setup.basePrice || 0) + (setup.customPrice || 0) + (setup.danceFloorPrice || 0) + (setup.transportCharge || 0);
  const eventFin = calculateEventFinancials(booking, allIncomes, allExpenses, allWages);
  const incomes = allIncomes.filter((i) => i.bookingId === booking.id);
  const expenses = allExpenses.filter((e) => e.bookingId === booking.id);
  const received = eventFin.netReceived ?? incomes.reduce((a, i) => a + (i.amount || 0), 0);
  const stageIdx = STAGES.indexOf(booking.stageStatus);

  const patch = (p: Partial<Booking>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const patchEvent = (p: Partial<Booking['event']>) => setDraft((d) => (d ? { ...d, event: { ...d.event, ...p } } : d));
  const patchSetup = (p: Partial<Booking['setup']>) => setDraft((d) => (d ? { ...d, setup: { ...d.setup, ...p } } : d));

  const pickPackage = (id: string) => {
    const pkg = packages.find((p) => p.id === id);
    if (!pkg) return;
    patchSetup({ packageId: pkg.id, packageName: pkg.name, category: pkg.category, basePrice: pkg.basePrice ?? 0 });
  };

  const updateItem = (idx: number, p: Partial<NonNullable<Booking['setup']['customItems']>[number]>) =>
    patchSetup({ customItems: (setup.customItems || []).map((it, i) => (i === idx ? { ...it, ...p } : it)) });

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const itemsTotal = (setup.customItems || []).reduce((a, it) => a + it.unitPrice * it.quantity, 0);
      const next: Booking['setup'] = { ...setup, customPrice: setup.customItems?.length ? itemsTotal : setup.customPrice };
      const totalBilled = (next.basePrice || 0) + (next.customPrice || 0) + (next.danceFloorPrice || 0) + (next.transportCharge || 0);
      await updateBookingDetails(
        booking.id,
        {
          customer: draft.customer,
          event: draft.event,
          setup: next,
          notes: draft.notes || '',
          totalBilled,
          totalPriceBeforeTransport: totalBilled - (next.transportCharge || 0),
          amountOutstanding: Math.max(0, totalBilled - received),
        }
      );
      setMsg('Saved');
    } catch (err) {
      setMsg('Could not save: ' + (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={draft.customer.name || booking.id}
      subtitle={`${booking.id} · ${booking.event.date}`}
      maxWidth="4xl"
      headerAction={
        <div className="flex items-center gap-2">
          <AlarmButton booking={booking} compact />
          <button
            onClick={() => onPrintReceipt(booking)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#141824] hover:bg-[#1b2030] border border-[#2a3145] text-slate-200 text-[11px] font-semibold rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            Receipt
          </button>
        </div>
      }
    >
      <div className="space-y-5 text-sm">
        {/* Status + stage */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={booking.status}
            onChange={(e) => updateBookingStatus(booking.id, e.target.value as BookingStatus)}
            className="bg-[#0b0e15] border border-[#252b3d] rounded-lg px-3 py-2 text-sm text-white capitalize focus:outline-none focus:border-amber-500/70"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap items-center gap-1.5">
            {STAGES.map((st, i) => (
              <button
                key={st}
                onClick={() => onAdvanceStage(booking.id, st)}
                className={clsx(
                  'px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors cursor-pointer',
                  i === stageIdx
                    ? 'bg-amber-500 text-black border-amber-400'
                    : i < stageIdx
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : 'bg-[#0b0e15] text-slate-400 border-[#252b3d] hover:text-white'
                )}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Customer */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Customer name">
            <input className={inputCls} value={draft.customer.name} onChange={(e) => patch({ customer: { ...draft.customer, name: e.target.value } })} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={draft.customer.phone} onChange={(e) => patch({ customer: { ...draft.customer, phone: e.target.value } })} />
          </Field>
        </section>

        {/* Event */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Field label="Event type">
            <select className={inputCls} value={draft.event.type} onChange={(e) => patchEvent({ type: e.target.value as EventType })}>
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace('_', ' ')}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date">
            <input type="date" className={inputCls} value={draft.event.date} onChange={(e) => patchEvent({ date: e.target.value })} />
          </Field>
          <Field label="Start time">
            <input type="time" className={inputCls} value={draft.event.startTime || ''} onChange={(e) => patchEvent({ startTime: e.target.value })} />
          </Field>
          <Field label="End time">
            <input type="time" className={inputCls} value={draft.event.endTime || ''} onChange={(e) => patchEvent({ endTime: e.target.value })} />
          </Field>
          <Field label="District" className="lg:col-span-1">
            <input className={inputCls} value={draft.event.district} onChange={(e) => patchEvent({ district: e.target.value })} />
          </Field>
          <Field label="Venue address" className="col-span-2 lg:col-span-3">
            <input className={inputCls} value={draft.event.address} onChange={(e) => patchEvent({ address: e.target.value })} />
          </Field>
        </section>

        {/* Setup & price */}
        <section className="rounded-xl border border-[#252b3d] bg-[#0e121b] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Package">
              <select className={inputCls} value={setup.packageId || ''} onChange={(e) => pickPackage(e.target.value)}>
                <option value="">{setup.packageName || 'Custom setup'}</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Package price (₹)">
              <input type="number" min="0" className={inputCls} value={setup.basePrice ?? 0} onChange={(e) => patchSetup({ basePrice: num(e.target.value) })} />
            </Field>
          </div>

          {(setup.customItems || []).length > 0 && (
            <div className="space-y-2">
              {(setup.customItems || []).map((it, i) => (
                <div key={i} className="grid grid-cols-[1fr_72px_96px_32px] gap-2 items-center">
                  <input className={inputCls} value={it.name} onChange={(e) => updateItem(i, { name: e.target.value })} />
                  <input type="number" min="0" className={inputCls} value={it.quantity} onChange={(e) => updateItem(i, { quantity: num(e.target.value) })} />
                  <input type="number" min="0" className={inputCls} value={it.unitPrice} onChange={(e) => updateItem(i, { unitPrice: num(e.target.value) })} />
                  <button
                    onClick={() => patchSetup({ customItems: (setup.customItems || []).filter((_, k) => k !== i) })}
                    className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => patchSetup({ customItems: [...(setup.customItems || []), { itemId: `custom-${Date.now()}`, name: '', quantity: 1, unitPrice: 0 }] })}
            className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add item
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {!(setup.customItems || []).length && (
              <Field label="Extras (₹)">
                <input type="number" min="0" className={inputCls} value={setup.customPrice || 0} onChange={(e) => patchSetup({ customPrice: num(e.target.value) })} />
              </Field>
            )}
            <Field label="Dance floor (₹)">
              <input type="number" min="0" className={inputCls} value={setup.danceFloorPrice || 0} onChange={(e) => patchSetup({ danceFloorPrice: num(e.target.value) })} />
            </Field>
            <Field label="Transport (₹)">
              <input type="number" min="0" className={inputCls} value={setup.transportCharge ?? 0} onChange={(e) => patchSetup({ transportCharge: num(e.target.value) })} />
            </Field>
          </div>

          <Field label="Notes">
            <textarea rows={2} className={inputCls} value={draft.notes || ''} onChange={(e) => patch({ notes: e.target.value })} />
          </Field>
        </section>

        {/* Money summary */}
        <section className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-[#252b3d] bg-[#0e121b] p-3">
            <div className="text-[11px] text-slate-500">Total</div>
            <div className="text-lg font-bold text-white">{formatINR(billed)}</div>
          </div>
          <div className="rounded-xl border border-[#252b3d] bg-[#0e121b] p-3">
            <div className="text-[11px] text-slate-500">Received</div>
            <div className="text-lg font-bold text-emerald-400">{formatINR(received)}</div>
          </div>
          <div className="rounded-xl border border-[#252b3d] bg-[#0e121b] p-3">
            <div className="text-[11px] text-slate-500">Due</div>
            <div className="text-lg font-bold text-rose-400">{formatINR(Math.max(0, billed - received))}</div>
          </div>
        </section>

        {/* Payments */}
        {financeAccess && (
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Payments & expenses</h4>
              <div className="flex gap-2">
                <button onClick={() => onOpenPaymentForBooking(booking.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 cursor-pointer">
                  <CreditCard className="w-3.5 h-3.5" /> Payment
                </button>
                <button onClick={() => onOpenExpenseForBooking(booking.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold hover:bg-rose-500/25 cursor-pointer">
                  <Receipt className="w-3.5 h-3.5" /> Expense
                </button>
              </div>
            </div>
            {incomes.length + expenses.length === 0 ? (
              <div className="text-xs text-slate-500">Nothing recorded yet.</div>
            ) : (
              <div className="divide-y divide-[#1d2231] rounded-xl border border-[#252b3d] bg-[#0e121b]">
                {incomes.map((i) => (
                  <div key={i.id} className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="text-slate-300">
                      {i.date} · {i.paymentMethod}
                    </span>
                    <span className="font-semibold text-emerald-400">+ {formatINR(i.amount)}</span>
                  </div>
                ))}
                {expenses.map((e) => (
                  <div key={e.id} className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="text-slate-300">
                      {e.date} · {e.category}
                    </span>
                    <span className="font-semibold text-rose-400">− {formatINR(e.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1d2231]">
          <div>
            {booking.status !== 'cancelled' &&
              (cancelOpen ? (
                <div className="flex items-center gap-2">
                  <input className={clsx(inputCls, 'w-56')} placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
                  <button
                    onClick={async () => {
                      if (!reason.trim()) return;
                      await cancelBooking(booking.id, reason.trim());
                      setCancelOpen(false);
                    }}
                    className="px-3 py-2 rounded-lg bg-rose-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button onClick={() => setCancelOpen(false)} className="text-xs text-slate-400 hover:text-white cursor-pointer">
                    Back
                  </button>
                </div>
              ) : (
                <button onClick={() => setCancelOpen(true)} className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer">
                  <Ban className="w-3.5 h-3.5" /> Cancel order
                </button>
              ))}
          </div>
          <div className="flex items-center gap-3">
            {msg && <span className="text-xs text-slate-400">{msg}</span>}
            <button
              onClick={save}
              disabled={!dirty || saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
