'use client';

import React from 'react';
import { Printer, X } from 'lucide-react';
import { Booking, IncomeRecord } from '@/shared/types';
import { formatINR } from '@/lib/finance/money';
import { Modal } from '../common/Modal';

interface PrintReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  incomes: IncomeRecord[];
}

export const PrintReceiptModal: React.FC<PrintReceiptModalProps> = ({
  isOpen,
  onClose,
  booking,
  incomes,
}) => {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const bookingIncomes = incomes.filter((i) => i.bookingId === booking.id);
  const totalReceived = bookingIncomes.reduce((acc, i) => acc + (i.amount > 0 ? i.amount : 0), 0);
  const totalBilled =
    (booking.setup.basePrice || 0) +
    (booking.setup.customPrice || 0) +
    (booking.setup.danceFloorPrice || 0) +
    (booking.setup.transportCharge || 0);
  const balanceDue = Math.max(0, totalBilled - totalReceived);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Printable Booking & Payment Summary"
      subtitle="Operational receipt preview for client and dispatch records"
      maxWidth="2xl"
      headerAction={
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-lg transition-colors font-mono"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>PRINT NOW</span>
        </button>
      }
    >
      {/* Printable Sheet */}
      <div className="bg-white text-black p-6 sm:p-8 rounded-xl shadow-lg font-mono text-xs space-y-6 print-card">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-black pb-4">
          <div>
            <h1 className="text-xl font-bold tracking-wider">BEULA AUDIO</h1>
            <p className="text-[11px] text-neutral-600">
              Premier Stage Sound, Concert Production & DJ Audio Rentals
            </p>
            <p className="text-[10px] text-neutral-500">Tamil Nadu, India • Phone: +91 89395 30757</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold px-2 py-0.5 bg-black text-white rounded">
              BOOKING SUMMARY
            </span>
            <div className="text-sm font-bold mt-1 text-black">{booking.id}</div>
            <div className="text-[10px] text-neutral-500">Date: {new Date().toLocaleDateString('en-IN')}</div>
          </div>
        </div>

        {/* Client & Event Meta */}
        <div className="grid grid-cols-2 gap-4 py-2 border-b border-neutral-300">
          <div>
            <span className="text-[10px] uppercase text-neutral-500 block font-bold">CLIENT DETAILS</span>
            <div className="font-bold text-sm text-black">{booking.customer.name}</div>
            <div>Phone: {booking.customer.phone}</div>
            {booking.userEmail && <div>Email: {booking.userEmail}</div>}
          </div>

          <div>
            <span className="text-[10px] uppercase text-neutral-500 block font-bold">EVENT DETAILS</span>
            <div className="font-bold text-black">{booking.event.date}</div>
            <div className="capitalize">Type: {booking.event.type.replace('_', ' ')}</div>
            <div>District: {booking.event.district}</div>
            <div className="text-[10px] text-neutral-700">{booking.event.address}</div>
          </div>
        </div>

        {/* Itemized Setup Table */}
        <div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-black text-neutral-700">
                <th className="py-2">Item Description</th>
                <th className="py-2 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              <tr>
                <td className="py-2">
                  <div className="font-bold text-black">{booking.setup.packageName || 'Custom Setup'}</div>
                  <div className="text-[10px] text-neutral-600 capitalize">Setup Category: {booking.setup.category}</div>
                </td>
                <td className="py-2 text-right font-bold text-black">
                  {formatINR(booking.setup.basePrice || booking.setup.customPrice)}
                </td>
              </tr>

              {booking.setup.danceFloor && (
                <tr>
                  <td className="py-2">LED Dance Floor ({booking.setup.danceFloor.size} feet)</td>
                  <td className="py-2 text-right font-bold text-black">
                    {formatINR(booking.setup.danceFloor.price)}
                  </td>
                </tr>
              )}

              <tr>
                <td className="py-2">Transportation / Delivery Fee</td>
                <td className="py-2 text-right font-bold text-black">
                  {formatINR(booking.setup.transportCharge || 0)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black font-bold text-sm">
                <td className="py-3">TOTAL CONTRACTED REVENUE</td>
                <td className="py-3 text-right">{formatINR(totalBilled)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Payment History Table */}
        <div className="border-t border-neutral-300 pt-3">
          <span className="text-[10px] uppercase text-neutral-500 block font-bold mb-2">
            PAYMENT RECORD / ADVANCES RECEIVED
          </span>
          {bookingIncomes.length === 0 ? (
            <div className="text-neutral-500 italic py-1">No payment transactions recorded.</div>
          ) : (
            <div className="space-y-1">
              {bookingIncomes.map((inc) => (
                <div key={inc.id} className="flex justify-between items-center py-1 border-b border-neutral-100">
                  <span>
                    {inc.date} • {inc.paymentMethod.toUpperCase()} {inc.reference && `(${inc.reference})`}
                  </span>
                  <span className="font-bold">{formatINR(inc.amount)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Balance Matrix */}
          <div className="mt-4 p-3 bg-neutral-100 rounded-lg flex justify-between items-center font-bold">
            <div>
              <span>Total Received: </span>
              <span className="text-emerald-700">{formatINR(totalReceived)}</span>
            </div>
            <div>
              <span>Balance Due: </span>
              <span className="text-rose-700">{formatINR(balanceDue)}</span>
            </div>
          </div>
        </div>

        {/* Disclaimer / Notice */}
        <div className="border-t border-neutral-200 pt-3 text-[10px] text-neutral-500 leading-relaxed">
          <p>
            * Operational business summary issued by Beula Audio management. Confirm statutory
            accounting figures with your accountant. 100% stage sound & light production reliability
            commitment.
          </p>
        </div>
      </div>
    </Modal>
  );
};
