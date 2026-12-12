'use client';

import React, { useState, useEffect } from 'react';
import {
  Package,
  Calendar,
  Check,
  Plus,
  Minus,
  Speaker,
  Volume2,
  Lightbulb,
  Sparkles,
  Radio,
  Mic,
  Wind,
  Layers,
  ShieldCheck,
  Boxes,
  Database,
  XCircle
} from 'lucide-react';
import { Booking } from '@/shared/types';

interface EquipmentDef {
  key: string;
  name: string;
  category: 'sound' | 'lighting' | 'effects' | 'mask';
  icon: React.ComponentType<{ className?: string }>;
  unit: string;
}

const EQUIPMENT_CATALOG: EquipmentDef[] = [
  { key: 'vrxTop', name: 'VRX Line Array Tops', category: 'sound', icon: Speaker, unit: 'pairs' },
  { key: 'bassSpeaker', name: '18" High-Power Subwoofers', category: 'sound', icon: Volume2, unit: 'pairs' },
  { key: 'topSpeaker', name: '15" Mid-High Full Tops', category: 'sound', icon: Speaker, unit: 'pairs' },
  { key: 'monitor', name: 'Stage Coaxial Monitors', category: 'sound', icon: Speaker, unit: 'pairs' },
  { key: 'mic', name: 'Cordless & Vocal Microphones', category: 'sound', icon: Mic, unit: 'units' },
  { key: 'sharpy', name: 'Sharpy 15R Moving Beams', category: 'lighting', icon: Lightbulb, unit: 'pairs' },
  { key: 'parcan', name: 'LED Parcan RGBW Wash', category: 'lighting', icon: Sparkles, unit: 'units' },
  { key: 'honeyComb', name: 'Honey Comb Hex Array Rig', category: 'lighting', icon: Radio, unit: 'sets' },
  { key: 'blinder', name: '4-Eye Stage Blinder (COB)', category: 'lighting', icon: Lightbulb, unit: 'units' },
  { key: 'moving', name: 'Moving Head Wash/Spot', category: 'lighting', icon: Lightbulb, unit: 'units' },
  { key: 'spyder', name: '8-Eye Spyder Beam Sweeper', category: 'lighting', icon: Radio, unit: 'units' },
  { key: 'dandiya', name: 'Dandiya / Strobe Party Bars', category: 'lighting', icon: Sparkles, unit: 'units' },
  { key: 'smoke', name: 'Heavy Fog & Smoke Machine', category: 'effects', icon: Wind, unit: 'units' },
  { key: 'djLedMask', name: 'DJ Neon LED Mask', category: 'mask', icon: Layers, unit: 'units' },
  { key: 'djMaskWhiteBlack', name: 'DJ Front Classic Mask', category: 'mask', icon: Layers, unit: 'units' },
];

interface InventoryViewProps {
  inventory: Record<string, number>;
  bookings: Booking[];
  onInventoryAdjusted: () => void;
}

const CATEGORY_ICONS = {
  all: Boxes,
  sound: Volume2,
  lighting: Lightbulb,
  effects: Wind,
} as const;

type CategoryId = keyof typeof CATEGORY_ICONS;

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  bookings,
  onInventoryAdjusted,
}) => {
  const [activeTab, setActiveTab] = useState<'current' | 'total'>('current');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentData, setCurrentData] = useState<Record<string, number>>({});
  const [totalData, setTotalData] = useState<Record<string, number>>({});
  const [reservedOnDate, setReservedOnDate] = useState<Record<string, number>>({});

  // Compute reserved quantities for selected date
  useEffect(() => {
    const reserved: Record<string, number> = {};
    bookings.forEach((b) => {
      if (b.event.date === selectedDate) {
        b.setup?.customItems?.forEach((ci) => {
          reserved[ci.itemId] = (reserved[ci.itemId] ?? 0) + ci.quantity;
        });
        if (b.setup?.packageId) {
          const pkg = EQUIPMENT_CATALOG.find((p) => p.key === b.setup?.packageId);
          if (pkg) reserved[pkg.key] = (reserved[pkg.key] ?? 0) + 1;
        }
      }
    });
    setReservedOnDate(reserved);
  }, [bookings, selectedDate]);

  // Load inventory data
  useEffect(() => {
    const current: Record<string, number> = {};
    const total: Record<string, number> = {};

    EQUIPMENT_CATALOG.forEach((item) => {
      current[item.key] = inventory[item.key] ?? 0;
      total[item.key] = inventory[item.key] ?? 0;
    });

    setCurrentData(current);
    setTotalData(total);
  }, [inventory]);

  const filteredItems = EQUIPMENT_CATALOG.filter((item) =>
    selectedCategory === 'all' || item.category === selectedCategory
  );

  const vrxQuantity = currentData['vrxTop'] ?? 0;
  const bassQuantity = currentData['bassSpeaker'] ?? 0;
  const hasAcousticViolation = vrxQuantity > 0 && bassQuantity === 0;

  return (
    <div className="w-full space-y-8 text-white">
      {/* Header with category tabs */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl tracking-tight">EQUIPMENT INVENTORY</h2>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#ffaf37]/80 mt-1">
              {activeTab === 'current' ? 'CURRENT AVAILABILITY' : 'TOTAL STOCK'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('current')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
                activeTab === 'current' ? 'bg-[#ffaf37] text-black' : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              Current
            </button>
            <button
              onClick={() => setActiveTab('total')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
                activeTab === 'total' ? 'bg-[#ffaf37] text-black' : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              Total Stock
            </button>
          </div>
        </div>

        {/* Category filter tabs with icons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['all', 'sound', 'lighting', 'effects'] as CategoryId[]).map((catId) => {
            const Icon = CATEGORY_ICONS[catId];
            const label = catId === 'all' ? 'All Equipment' :
              catId === 'sound' ? 'Sound & Mics' :
              catId === 'lighting' ? 'Stage Lights' : 'Smoke & Effects';
            const isSelected = selectedCategory === catId;
            return (
              <button
                key={catId}
                onClick={() => setSelectedCategory(catId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-white/15 text-white border border-white/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Acoustic violation warning */}
      {hasAcousticViolation && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h4 className="font-mono text-xs tracking-[0.18em] uppercase text-rose-400 mb-1">
              Acoustic Rule Violation: VRX Line Arrays Require Subwoofers
            </h4>
            <p className="text-xs text-rose-200/80 mt-1">
              You have selected <strong>{vrxQuantity} pair(s) of JBL VRX 932LAP</strong> tops without 18&quot; subwoofers.
              Beula Audio standard requires matching 18&quot; bass bins for crossover phase protection.
              Add at least 1 pair of 18&quot; Bass Subwoofers below to unlock quotation.
            </p>
          </div>
        </div>
      )}

      {/* Equipment grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const currentCount = currentData[item.key] ?? 0;
          const totalCount = totalData[item.key] ?? 0;
          const reservedCount = reservedOnDate[item.key] ?? 0;
          const availableCount = Math.max(0, currentCount - reservedCount);
          const isLow = availableCount <= 1;

          return (
            <div
              key={item.key}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-xl ${
                activeTab === 'current'
                  ? 'border-white/10 bg-[#0e0e12]'
                  : 'border-white/5 bg-[#09090b]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-[#ffaf37]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm tracking-tight text-white">{item.name}</h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ffaf37]/80">
                      {item.category.toUpperCase()}
                    </span>
                  </div>
                </div>
                {isLow && availableCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-[10px] tracking-[0.14em] uppercase">
                    LOW
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="font-serif text-3xl font-bold text-white">{activeTab === 'current' ? availableCount : totalCount}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ffaf37]/60">{item.unit}</div>
                  </div>
                  {activeTab === 'current' && reservedCount > 0 && (
                    <div className="text-center">
                      <div className="font-serif text-3xl font-bold text-[#ffaf37]/80">{reservedCount}</div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">RESERVED</div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const next = Math.max(0, (activeTab === 'current' ? currentData[item.key] : totalData[item.key]) - 1);
                      if (activeTab === 'current') {
                        setCurrentData((prev) => ({ ...prev, [item.key]: next }));
                      } else {
                        setTotalData((prev) => ({ ...prev, [item.key]: next }));
                      }
                    }}
                    disabled={(activeTab === 'current' ? currentData[item.key] : totalData[item.key]) <= 0}
                    className="w-9 h-9 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      const next = (activeTab === 'current' ? currentData[item.key] : totalData[item.key]) + 1;
                      if (activeTab === 'current') {
                        setCurrentData((prev) => ({ ...prev, [item.key]: next }));
                      } else {
                        setTotalData((prev) => ({ ...prev, [item.key]: next }));
                      }
                    }}
                    className="w-9 h-9 rounded-xl border border-[#ffaf37]/30 bg-[#ffaf37]/10 text-[#ffaf37] hover:bg-[#ffaf37]/20 flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InventoryView;