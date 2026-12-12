'use client';

import React, { useState } from 'react';
import { Plus, AlertCircle, Check } from 'lucide-react';
import { Booking, BookingCategory, EventType } from '@/shared/types';
import { Modal } from '../common/Modal';
import { INITIAL_PACKAGES } from '@/lib/mockData';
import { formatINR } from '@/lib/finance/money';
import { createOfflineBooking } from '@/lib/firestore/bookings';
import { useAuth } from '@/lib/auth/provider';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: () => void;
}

const TN_DISTRICTS = [
  'Chennai',
  'Coimbatore',
  'Madurai',
  'Tirunelveli',
  'Tiruchirappalli (Trichy)',
  'Salem',
  'Erode',
  'Tiruppur',
  'Vellore',
  'Thanjavur',
  'Dindigul',
  'Kanyakumari',
  'Cuddalore',
  'Kanchipuram',
  'Chengalpattu',
  'Sivaganga',
  'Virudhunagar',
  'Theni',
  'Other District',
];

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  isOpen,
  onClose,
  onOrderCreated,
}) => {
  const { adminUser } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState<EventType>('marriage');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('22:00');
  const [district, setDistrict] = useState('Chennai');
  const [address, setAddress] = useState('');
  const [selectedPkgId, setSelectedPkgId] = useState(INITIAL_PACKAGES[1].id);
  const [transportCharge, setTransportCharge] = useState(2500);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isOthers = selectedPkgId === 'others';
  const selectedPkg = isOthers ? null : INITIAL_PACKAGES.find((p) => p.id === selectedPkgId);
  const basePrice = isOthers ? 0 : (selectedPkg?.basePrice || 0);
  const activeTransport = isOthers ? 0 : transportCharge;
  const totalBilled = basePrice + activeTransport;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || name.length < 2) {
      setError('Enter valid customer name (min 2 chars).');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Enter valid 10-digit Indian mobile.');
      return;
    }
    if (!address.trim()) {
      setError('Enter venue address.');
      return;
    }

    setSubmitting(true);
    try {
      const newBooking = await createOfflineBooking(
        {
          status: 'confirmed',
          stageStatus: 'ordered',
          customer: { name, phone },
          event: {
            type: eventType,
            date: eventDate,
            startTime,
            endTime,
            timing: `${startTime} - ${endTime}`,
            district,
            address,
          },
          setup: {
            category: isOthers ? 'custom' : (selectedPkg?.category || 'dj'),
            packageId: isOthers ? 'pkg-others' : selectedPkgId,
            packageName: isOthers ? 'Others / Custom Setup' : (selectedPkg?.name || 'Custom Setup'),
            basePrice,
            customPrice: 0,
            danceFloorPrice: 0,
            transportCharge: activeTransport,
          },
          totalPriceBeforeTransport: basePrice,
          isCustomQuote: isOthers,
          totalBilled,
          amountReceived: 0,
          amountOutstanding: totalBilled,
          paymentStatus: 'unpaid',
          financeStatus: 'open',
          directCostTotal: 0,
          estimatedProfit: Math.round(totalBilled * 0.65),
        },
      );

      onOrderCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Offline Booking / Order"
      subtitle="Phone or walk-in customer concert reservation"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Customer Details */}
        <div className="p-4 bg-[#121520] border border-[#232838] rounded-xl space-y-3">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
            1. Customer Contact
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Customer Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Anandh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Phone Number (10 digits) *</label>
              <input
                type="tel"
                required
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Event & Venue */}
        <div className="p-4 bg-[#121520] border border-[#232838] rounded-xl space-y-3">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
            2. Event Logistics & Venue
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Event Date *</label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="marriage">Marriage</option>
                <option value="birthday">Birthday</option>
                <option value="ear_piercing">Ear Piercing</option>
                <option value="corporate">Corporate</option>
                <option value="others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Start time</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">End time</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500" />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-slate-400 mb-1">Tamil Nadu District *</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              >
                {TN_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-400 mb-1">Full Venue Address *</label>
              <input
                type="text"
                required
                placeholder="Hall name, Street, Landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Audio Setup & Pricing */}
        <div className="p-4 bg-[#121520] border border-[#232838] rounded-xl space-y-3">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
            3. Concert Package & Transport
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={isOthers ? 'sm:col-span-2' : ''}>
              <label className="block text-slate-400 mb-1">Select Setup Package</label>
              <select
                value={selectedPkgId}
                onChange={(e) => setSelectedPkgId(e.target.value)}
                className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              >
                {INITIAL_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} ({pkg.priceLabel})
                  </option>
                ))}
                <option value="others">Others / Custom Setup</option>
              </select>
            </div>

            {!isOthers && (
              <div>
                <label className="block text-slate-400 mb-1">Transport Delivery Charge (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={transportCharge}
                  onChange={(e) => setTransportCharge(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            )}
          </div>

          {/* Pricing Preview */}
          {isOthers ? (
            <div className="p-3 bg-[#0a0c12] border border-[#1e2330] rounded-lg flex items-center justify-between text-slate-400">
              <span>Others Setup selected — No extra package details or charges required.</span>
              <span className="text-xs text-amber-400 font-bold">CUSTOM QUOTE</span>
            </div>
          ) : (
            <div className="p-3 bg-[#0a0c12] border border-[#1e2330] rounded-lg flex items-center justify-between">
              <div className="text-slate-400">
                Package: <span className="text-white font-bold">{formatINR(basePrice)}</span> + Transport:{' '}
                <span className="text-white font-bold">{formatINR(activeTransport)}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 uppercase text-[10px] block">TOTAL BILLED</span>
                <span className="text-base font-bold text-amber-400">{formatINR(totalBilled)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg transition-colors shadow-md flex items-center gap-1.5 disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{submitting ? 'Confirming...' : 'CONFIRM & SAVE BOOKING'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
