'use client';

import React, { useState, useMemo } from 'react';
import { 
  Sliders, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Truck, 
  DollarSign, 
  FileText, 
  Send, 
  Sparkles, 
  Layers, 
  ShieldCheck, 
  RefreshCw,
  Info
} from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

const TN_DISTRICTS: string[] = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul',
  'Erode', 'Kallakurichi', 'Kancheepuram', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
  'Nagapattinam', 'Kanniyakumari', 'Namakkal', 'Perambalur', 'Pudukkottai', 'Ramanathapuram',
  'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thiruvallur', 'Thiruvarur',
  'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvannamalai',
  'Nilgiris', 'Vellore', 'Viluppuram', 'Virudhunagar'
];

interface GearSelection {
  id: string;
  name: string;
  category: 'audio' | 'lights' | 'stage' | 'effects';
  unit: 'pair' | 'unit' | 'set' | 'sqft';
  unitPrice: number;
  wattsPerUnit: number;
  requiresBass?: boolean;
  quantity: number;
  multiplier: number;
}

const CUSTOM_CATALOG: Omit<GearSelection, 'quantity'>[] = [
  // Audio
  { id: 'vrxTop', name: 'JBL VRX 932LAP Tops', category: 'audio', unit: 'pair', unitPrice: 3500, wattsPerUnit: 1750, requiresBass: true, multiplier: 2 },
  { id: 'bassSpeaker', name: '18" High-Power Subwoofers', category: 'audio', unit: 'pair', unitPrice: 3000, wattsPerUnit: 2400, multiplier: 2 },
  { id: 'topSpeaker', name: '15" Mid-High Full Range Tops', category: 'audio', unit: 'pair', unitPrice: 2000, wattsPerUnit: 1200, multiplier: 2 },
  { id: 'monitor', name: 'Stage Coaxial Monitors', category: 'audio', unit: 'unit', unitPrice: 800, wattsPerUnit: 600, multiplier: 1 },
  { id: 'mic', name: 'UHF Wireless Cordless Mics', category: 'audio', unit: 'pair', unitPrice: 1000, wattsPerUnit: 50, multiplier: 2 },
  // Lights
  { id: 'sharpy', name: 'Sharpy 15R/12R Beam Moving', category: 'lights', unit: 'pair', unitPrice: 1500, wattsPerUnit: 700, multiplier: 2 },
  { id: 'parcan', name: 'LED Parcan RGBW 54x3W', category: 'lights', unit: 'pair', unitPrice: 400, wattsPerUnit: 350, multiplier: 2 },
  { id: 'honeyComb', name: 'Honey Comb Hex Beam Array', category: 'lights', unit: 'set', unitPrice: 4000, wattsPerUnit: 1200, multiplier: 1 },
  { id: 'blinder', name: '4-Eye Stage Blinder (COB)', category: 'lights', unit: 'pair', unitPrice: 1200, wattsPerUnit: 800, multiplier: 2 },
  { id: 'moving', name: 'Spot/Wash 350W Moving Head', category: 'lights', unit: 'pair', unitPrice: 1800, wattsPerUnit: 800, multiplier: 2 },
  { id: 'spyder', name: '8-Eye Spyder Beam Sweeper', category: 'lights', unit: 'unit', unitPrice: 800, wattsPerUnit: 200, multiplier: 1 },
  // Effects & Truss
  { id: 'dandiya', name: 'Dandiya / Strobe Party Lights', category: 'effects', unit: 'set', unitPrice: 1000, wattsPerUnit: 300, multiplier: 1 },
  { id: 'lazer', name: 'Animation RGB Laser 3W/5W', category: 'effects', unit: 'unit', unitPrice: 1200, wattsPerUnit: 100, multiplier: 1 },
  { id: 'discoBall', name: 'Mirror Ball with Pinspot', category: 'effects', unit: 'unit', unitPrice: 600, wattsPerUnit: 50, multiplier: 1 },
  { id: 'djMask', name: 'DJ Marshmello / Neon LED Mask', category: 'effects', unit: 'unit', unitPrice: 500, wattsPerUnit: 20, multiplier: 1 },
  { id: 'trussGoalpost', name: 'Aluminum Goal Post Truss (10x10)', category: 'stage', unit: 'set', unitPrice: 2500, wattsPerUnit: 0, multiplier: 1 },
  { id: 'trussBox', name: 'Heavy Aluminum Box Truss (20x20)', category: 'stage', unit: 'set', unitPrice: 6000, wattsPerUnit: 0, multiplier: 1 },
  { id: 'danceFloor12', name: 'LED Dance Floor (12x12 ft)', category: 'stage', unit: 'set', unitPrice: 6000, wattsPerUnit: 1500, multiplier: 1 },
  { id: 'danceFloor16', name: 'LED Dance Floor (16x16 ft)', category: 'stage', unit: 'set', unitPrice: 8000, wattsPerUnit: 2500, multiplier: 1 },
];

export function CustomSetupView() {
  const [items, setItems] = useState<GearSelection[]>(
    CUSTOM_CATALOG.map((item) => ({ ...item, quantity: 0 }))
  );
  const [district, setDistrict] = useState('Chennai');
  const [distanceKm, setDistanceKm] = useState<number>(30);
  const [dieselRatePerKm, setDieselRatePerKm] = useState<number>(30);
  const [engineerIncluded, setEngineerIncluded] = useState<boolean>(true);
  const [engineerFee, setEngineerFee] = useState<number>(2500);
  const [customDiscount, setCustomDiscount] = useState<number>(0);
  const [quotationSuccess, setQuotationSuccess] = useState<string | null>(null);

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = Math.max(0, item.quantity + delta);
          return { ...item, quantity: next };
        }
        return item;
      })
    );
  };

  const setExactQuantity = (id: string, val: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, quantity: Math.max(0, val) };
        }
        return item;
      })
    );
  };

  const resetAll = () => {
    setItems(CUSTOM_CATALOG.map((item) => ({ ...item, quantity: 0 })));
    setCustomDiscount(0);
  };

  // VRX Dependency Validation
  // VRX Tops require 18" Bass Speakers
  const vrxQuantity = items.find((i) => i.id === 'vrxTop')?.quantity || 0;
  const bassQuantity = items.find((i) => i.id === 'bassSpeaker')?.quantity || 0;
  const vrxDependencyViolated = vrxQuantity > 0 && bassQuantity === 0;

  // Live Calculations
  const gearSubtotal = useMemo(() => {
    return items.reduce((acc, curr) => acc + curr.quantity * curr.unitPrice, 0);
  }, [items]);

  const totalWatts = useMemo(() => {
    return items.reduce((acc, curr) => acc + curr.quantity * curr.wattsPerUnit, 0);
  }, [items]);

  // Recommended Generator kVA with 25% safety margin
  const recommendedGeneratorKVA = useMemo(() => {
    if (totalWatts === 0) return 0;
    const kw = (totalWatts / 1000) * 1.25;
    if (kw <= 7.5) return 10;
    if (kw <= 15) return 20;
    if (kw <= 25) return 30;
    if (kw <= 35) return 40;
    if (kw <= 50) return 62.5;
    return 82.5;
  }, [totalWatts]);

  const transportCost = Math.round(distanceKm * dieselRatePerKm * 2); // Two-way trip
  const totalSound = gearSubtotal + (engineerIncluded ? engineerFee : 0);
  const grossTotal = totalSound + transportCost;
  const netEstimatedPrice = Math.max(0, grossTotal - customDiscount);

  const selectedItemsCount = items.filter((i) => i.quantity > 0).length;

  const handleGenerateQuote = () => {
    if (vrxDependencyViolated) {
      alert('Cannot generate quotation: VRX Line Arrays require 18" Bass subwoofers for safe acoustic crossover.');
      return;
    }
    const quoteCode = `QT-${Date.now().toString().slice(-6)}`;
    setQuotationSuccess(`Quotation generated: ${quoteCode} for ${formatINR(netEstimatedPrice)}. Ready to export or book.`);
    setTimeout(() => setQuotationSuccess(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Custom Setup & Concert Studio Configurator
              <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-mono font-normal">
                Live Acoustic Engine
              </span>
            </h1>
            <p className="text-sm text-zinc-400">
              Build custom touring setups, calculate peak wattage, check generator load requirements, and enforce audio engineering dependencies.
            </p>
          </div>
        </div>

        <button
          onClick={resetAll}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium border border-zinc-700/60 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Configurator
        </button>
      </div>

      {/* VRX Dependency Warning Banner */}
      {vrxDependencyViolated && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-rose-300">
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

      {quotationSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-sm text-emerald-400">
          <CheckCircle2 className="w-5 h-5" />
          <span>{quotationSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Equipment Catalog */}
        <div className="lg:col-span-2 space-y-6">
          {/* Audio Category */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Pro Audio & Acoustic Systems
            </h3>
            <div className="space-y-3">
              {items
                .filter((i) => i.category === 'audio')
                .map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      item.quantity > 0
                        ? 'bg-amber-500/5 border-amber-500/30'
                        : 'bg-zinc-950/60 border-zinc-800/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">{item.name}</span>
                        {item.requiresBass && (
                          <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1.5 py-0.2 rounded">
                            Requires 18&quot; Bass
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                        <span className="font-mono text-amber-400 font-medium">
                          {formatINR(item.unitPrice)} / {item.unit}
                        </span>
                        <span>•</span>
                        <span className="text-zinc-500 font-mono flex items-center gap-1">
                          <Zap className="w-3 h-3 text-amber-500/70" /> {item.wattsPerUnit}W
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold flex items-center justify-center transition-all disabled:opacity-30"
                        disabled={item.quantity === 0}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) => setExactQuantity(item.id, parseInt(e.target.value, 10) || 0)}
                        className="w-12 h-8 bg-zinc-950 border border-zinc-700 rounded-lg text-center font-mono text-sm font-bold text-white focus:outline-none focus:border-amber-500/50"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 font-bold flex items-center justify-center transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Lights Category */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              Stage Lighting & Honey Comb Arrays
            </h3>
            <div className="space-y-3">
              {items
                .filter((i) => i.category === 'lights')
                .map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      item.quantity > 0
                        ? 'bg-cyan-500/5 border-cyan-500/30'
                        : 'bg-zinc-950/60 border-zinc-800/80'
                    }`}
                  >
                    <div>
                      <span className="text-sm font-semibold text-white">{item.name}</span>
                      <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                        <span className="font-mono text-cyan-400 font-medium">
                          {formatINR(item.unitPrice)} / {item.unit}
                        </span>
                        <span>•</span>
                        <span className="text-zinc-500 font-mono flex items-center gap-1">
                          <Zap className="w-3 h-3 text-cyan-500/70" /> {item.wattsPerUnit}W
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold flex items-center justify-center transition-all disabled:opacity-30"
                        disabled={item.quantity === 0}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) => setExactQuantity(item.id, parseInt(e.target.value, 10) || 0)}
                        className="w-12 h-8 bg-zinc-950 border border-zinc-700 rounded-lg text-center font-mono text-sm font-bold text-white focus:outline-none focus:border-cyan-500/50"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 font-bold flex items-center justify-center transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Stage & Effects */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>
              Stage Truss, Dance Floor & Special FX
            </h3>
            <div className="space-y-3">
              {items
                .filter((i) => i.category === 'stage' || i.category === 'effects')
                .map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      item.quantity > 0
                        ? 'bg-purple-500/5 border-purple-500/30'
                        : 'bg-zinc-950/60 border-zinc-800/80'
                    }`}
                  >
                    <div>
                      <span className="text-sm font-semibold text-white">{item.name}</span>
                      <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                        <span className="font-mono text-purple-400 font-medium">
                          {formatINR(item.unitPrice)} / {item.unit}
                        </span>
                        {item.wattsPerUnit > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-zinc-500 font-mono flex items-center gap-1">
                              <Zap className="w-3 h-3 text-purple-500/70" /> {item.wattsPerUnit}W
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold flex items-center justify-center transition-all disabled:opacity-30"
                        disabled={item.quantity === 0}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) => setExactQuantity(item.id, parseInt(e.target.value, 10) || 0)}
                        className="w-12 h-8 bg-zinc-950 border border-zinc-700 rounded-lg text-center font-mono text-sm font-bold text-white focus:outline-none focus:border-purple-500/50"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 border border-purple-500/30 font-bold flex items-center justify-center transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Col: Live Summary, Logistics & Cost Engine */}
        <div className="space-y-6">
          {/* Power & Generator Technical Load Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-amber-400" />
              Generator & Electrical Load
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <span className="text-xs text-zinc-400">Total Peak Wattage</span>
                <span className="font-mono text-base font-bold text-amber-400">
                  {totalWatts.toLocaleString('en-IN')} Watts ({(totalWatts / 1000).toFixed(1)} kW)
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <span className="text-xs text-zinc-400">Safe Generator Capacity</span>
                <span className="font-mono text-base font-bold text-emerald-400">
                  {recommendedGeneratorKVA > 0 ? `${recommendedGeneratorKVA} kVA` : 'Direct Phase'}
                </span>
              </div>

              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Calculated with 25% safety margin for reactive inductive loads (subwoofer transient peaks and moving head arc lamps).
              </p>
            </div>
          </div>

          {/* Transport & Crew Setup */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-400" />
              Tamil Nadu Logistics & Crew
            </h3>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Destination District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
              >
                {TN_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">One-Way Distance</label>
                <div className="relative">
                  <input
                    type="number"
                    min={5}
                    max={800}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono text-white focus:outline-none focus:border-cyan-500/50"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-zinc-500">km</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Diesel Rate / Km</label>
                <div className="relative">
                  <input
                    type="number"
                    min={20}
                    max={50}
                    value={dieselRatePerKm}
                    onChange={(e) => setDieselRatePerKm(parseInt(e.target.value, 10) || 30)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono text-white focus:outline-none focus:border-cyan-500/50"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-zinc-500">₹</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800/80">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs text-zinc-300">Sound Engineer & Lead Tech</span>
                <input
                  type="checkbox"
                  checked={engineerIncluded}
                  onChange={(e) => setEngineerIncluded(e.target.checked)}
                  className="w-4 h-4 rounded accent-amber-500 bg-zinc-950"
                />
              </label>
              {engineerIncluded && (
                <div className="mt-2 flex items-center justify-between text-xs text-zinc-400 p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span>Professional Day Rate</span>
                  <span className="font-mono text-white font-semibold">{formatINR(engineerFee)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Total Cost Accumulator Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Commercial Quotation Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Hardware Line Items ({selectedItemsCount} types)</span>
                <span className="font-mono text-white">{formatINR(gearSubtotal)}</span>
              </div>

              {engineerIncluded && (
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Audio Engineer & Setup Crew</span>
                  <span className="font-mono text-white">{formatINR(engineerFee)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-zinc-400">
                <span>Transport Round Trip ({distanceKm * 2} km)</span>
                <span className="font-mono text-white">{formatINR(transportCost)}</span>
              </div>

              <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                <span>Discount / Negotiated Adjustment</span>
                <div className="w-24">
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={customDiscount}
                    onChange={(e) => setCustomDiscount(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 text-right text-xs font-mono text-rose-400 focus:outline-none"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase font-mono text-zinc-400 font-semibold">
                  Estimated Booking Price
                </span>
                <span className="text-2xl font-bold font-mono text-amber-400">
                  {formatINR(netEstimatedPrice)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleGenerateQuote}
                disabled={selectedItemsCount === 0 || vrxDependencyViolated}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FileText className="w-4 h-4" />
                Generate Client Quotation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
