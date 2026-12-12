'use client';

import React, { useState } from 'react';
import {
  Calculator as CalcIcon,
  Package,
  Sliders,
  Users,
  TrendingUp,
  Truck,
  Percent,
  CreditCard,
  Save,
  Check,
} from 'lucide-react';
import clsx from 'clsx';
import { formatINR } from '@/lib/finance/money';
import {
  calculateCustomSetupTotal,
  calculateEventProfitPlan,
  calculatePackageTotal,
  calculatePaymentBalance,
  calculatePercentage,
  calculateTransportCharge,
  calculateWageTotal,
} from '@/lib/finance/calculator';
import { INITIAL_PACKAGES, CUSTOM_CATALOG } from '@/lib/mockData';

type CalcMode =
  | 'basic'
  | 'package'
  | 'custom'
  | 'wage'
  | 'profit'
  | 'transport'
  | 'percent'
  | 'balance';

interface CalculatorViewProps {
  onSaveWage?: (data: any) => void;
  onSaveExpensePlan?: (data: any) => void;
}

export const CalculatorView: React.FC<CalculatorViewProps> = ({
  onSaveWage,
  onSaveExpensePlan,
}) => {
  const [mode, setMode] = useState<CalcMode>('basic');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // 1. Basic Calculator state
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleBasicClick = (val: string) => {
    if (val === 'C') {
      setDisplay('0');
      setEquation('');
      return;
    }
    if (val === '=') {
      try {
        // Safe evaluation
        const sanitized = display.replace(/×/g, '*').replace(/÷/g, '/');
        // eslint-disable-next-line no-eval
        const result = eval(sanitized);
        setEquation(display + ' =');
        setDisplay(String(result));
      } catch (err) {
        setDisplay('Error');
      }
      return;
    }
    if (display === '0' && !isNaN(Number(val))) {
      setDisplay(val);
    } else {
      setDisplay(display + val);
    }
  };

  // 2. Package Calculator state
  const [pkgSelected, setPkgSelected] = useState(INITIAL_PACKAGES[1].id);
  const [pkgQty, setPkgQty] = useState(1);
  const [pkgTransport, setPkgTransport] = useState(2500);
  const [pkgDanceFloor, setPkgDanceFloor] = useState(0);

  const selectedPkgDef = INITIAL_PACKAGES.find((p) => p.id === pkgSelected);
  const pkgResult = calculatePackageTotal({
    packageBasePrice: selectedPkgDef?.basePrice || 0,
    quantity: pkgQty,
    transportCharge: pkgTransport,
    danceFloorPrice: pkgDanceFloor,
    additionalEquipmentPrice: 0,
  });

  // 3. Custom Setup Calculator state
  const [customQuantities, setCustomQuantities] = useState<Record<string, number>>({
    'vrx-top': 2,
    'bass-18': 2,
    'sharpy-pair': 2,
    'parcan-unit': 8,
  });
  const [customTransport, setCustomTransport] = useState(2000);

  const customItemsList = CUSTOM_CATALOG.map((item) => ({
    id: item.id,
    name: item.name,
    unitPrice: item.unitPrice,
    quantity: customQuantities[item.id] || 0,
  }));
  const customResult = calculateCustomSetupTotal(customItemsList, customTransport, 0);

  // 4. Wage Calculator state
  const [wageRole, setWageRole] = useState('Lightman');
  const [wagePerson, setWagePerson] = useState('Murugan R');
  const [wageRate, setWageRate] = useState(1500);
  const [wageUnits, setWageUnits] = useState(2);
  const [wageType, setWageType] = useState<'day' | 'event' | 'shift' | 'custom'>('day');

  const wageResult = calculateWageTotal({
    role: wageRole,
    personName: wagePerson,
    ratePerUnit: wageRate,
    units: wageUnits,
    wageType,
  });

  // 5. Event Profit Calculator state
  const [profitRevenue, setProfitRevenue] = useState(25000);
  const [profitDJ, setProfitDJ] = useState(3000);
  const [profitLight, setProfitLight] = useState(2000);
  const [profitWorkers, setProfitWorkers] = useState(2000);
  const [profitTransport, setProfitTransport] = useState(2500);
  const [profitFuel, setProfitFuel] = useState(1000);
  const [profitOther, setProfitOther] = useState(500);

  const profitResult = calculateEventProfitPlan({
    eventRevenue: profitRevenue,
    djCost: profitDJ,
    lightmanCost: profitLight,
    workerCost: profitWorkers,
    transportCost: profitTransport,
    fuelCost: profitFuel,
    rentalCost: 0,
    otherCost: profitOther,
  });

  // 6. Transport Calculator state
  const [distKm, setDistKm] = useState(80);
  const [ratePerKm, setRatePerKm] = useState(30);
  const transportTotal = calculateTransportCharge({
    mode: 'distance_rate',
    distanceKm: distKm,
    ratePerKm,
  });

  // 7. Payment Balance Calculator state
  const [balanceBilled, setBalanceBilled] = useState(20000);
  const [balancePaid, setBalancePaid] = useState(12000);
  const balanceResult = calculatePaymentBalance({
    totalBookingBilled: balanceBilled,
    advancePaid: balancePaid,
  });

  // 8. Percentage Calculator state
  const [pctBase, setPctBase] = useState(15000);
  const [pctValue, setPctValue] = useState(18);
  const pctResult = calculatePercentage(pctBase, pctValue);

  const modes = [
    { id: 'basic', label: 'Basic Calc', icon: <CalcIcon className="w-3.5 h-3.5" /> },
    { id: 'package', label: 'Package Plan', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'custom', label: 'Custom Setup', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'wage', label: 'Wage Calculator', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'profit', label: 'Event Profit', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'transport', label: 'Transport', icon: <Truck className="w-3.5 h-3.5" /> },
    { id: 'balance', label: 'Payment Balance', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { id: 'percent', label: 'Percentage', icon: <Percent className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#1e2330]">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id as CalcMode)}
            className={clsx(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium whitespace-nowrap transition-colors',
              mode === m.id
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            )}
          >
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {/* Mode Content */}
      <div className="bg-[#11141d] border border-[#222736] p-5 rounded-xl">
        {/* 1. Basic Calculator */}
        {mode === 'basic' && (
          <div className="max-w-xs mx-auto space-y-3">
            <div className="bg-[#090b10] border border-[#1e2330] p-4 rounded-xl text-right font-mono">
              <div className="text-xs text-slate-500 min-h-[16px]">{equation}</div>
              <div className="text-2xl font-bold text-white tracking-wider truncate mt-1">
                {display}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 font-mono text-sm">
              {['C', '÷', '×', '-'].map((b) => (
                <button
                  key={b}
                  onClick={() => handleBasicClick(b)}
                  className="p-3 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold rounded-lg border border-slate-800 transition-colors"
                >
                  {b}
                </button>
              ))}
              {['7', '8', '9', '+'].map((b) => (
                <button
                  key={b}
                  onClick={() => handleBasicClick(b)}
                  className="p-3 bg-[#171a24] hover:bg-[#202433] text-white font-medium rounded-lg border border-[#262c3e] transition-colors"
                >
                  {b}
                </button>
              ))}
              {['4', '5', '6', '='].map((b) => (
                <button
                  key={b}
                  onClick={() => handleBasicClick(b)}
                  className={clsx(
                    'p-3 rounded-lg border transition-colors font-medium',
                    b === '='
                      ? 'bg-amber-500 hover:bg-amber-400 text-black font-bold border-amber-400 row-span-2'
                      : 'bg-[#171a24] hover:bg-[#202433] text-white border-[#262c3e]'
                  )}
                >
                  {b}
                </button>
              ))}
              {['1', '2', '3'].map((b) => (
                <button
                  key={b}
                  onClick={() => handleBasicClick(b)}
                  className="p-3 bg-[#171a24] hover:bg-[#202433] text-white font-medium rounded-lg border border-[#262c3e] transition-colors"
                >
                  {b}
                </button>
              ))}
              {['0', '.'].map((b) => (
                <button
                  key={b}
                  onClick={() => handleBasicClick(b)}
                  className={clsx(
                    'p-3 bg-[#171a24] hover:bg-[#202433] text-white font-medium rounded-lg border border-[#262c3e] transition-colors',
                    b === '0' ? 'col-span-2' : ''
                  )}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 2. Package Calculator */}
        {mode === 'package' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">
                  Select Concert Package
                </label>
                <select
                  value={pkgSelected}
                  onChange={(e) => setPkgSelected(e.target.value)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                >
                  {INITIAL_PACKAGES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.priceLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">
                  Package Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={pkgQty}
                  onChange={(e) => setPkgQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">
                  Transport Delivery Charge (₹)
                </label>
                <input
                  type="number"
                  value={pkgTransport}
                  onChange={(e) => setPkgTransport(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">
                  LED Dance Floor Option
                </label>
                <select
                  value={pkgDanceFloor}
                  onChange={(e) => setPkgDanceFloor(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                >
                  <option value={0}>No Dance Floor</option>
                  <option value={25000}>12 × 12 feet LED Dance Floor (+₹25,000)</option>
                  <option value={30000}>16 × 16 feet LED Dance Floor (+₹30,000)</option>
                </select>
              </div>
            </div>

            {/* Result Box */}
            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 font-mono">
              <div className="space-y-1 text-xs text-slate-400">
                <div>Package Subtotal: <span className="text-white font-semibold">{formatINR(pkgResult.subtotal)}</span></div>
                <div>Transport Charge: <span className="text-white font-semibold">{formatINR(pkgResult.transport)}</span></div>
                {pkgResult.danceFloor > 0 && (
                  <div>Dance Floor: <span className="text-white font-semibold">{formatINR(pkgResult.danceFloor)}</span></div>
                )}
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 uppercase tracking-widest">CALCULATED TOTAL</div>
                <div className="text-2xl font-bold text-amber-400">{formatINR(pkgResult.total)}</div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Custom Setup Calculator */}
        {mode === 'custom' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CUSTOM_CATALOG.map((item) => (
                <div key={item.id} className="p-3 bg-[#171a25] border border-[#262c3e] rounded-lg space-y-1.5 font-mono">
                  <div className="text-xs font-semibold text-white truncate">{item.name}</div>
                  <div className="text-[11px] text-amber-400">{formatINR(item.unitPrice)} / {item.unitLabel}</div>
                  <input
                    type="number"
                    min="0"
                    value={customQuantities[item.id] || 0}
                    onChange={(e) =>
                      setCustomQuantities({
                        ...customQuantities,
                        [item.id]: Math.max(0, parseInt(e.target.value) || 0),
                      })
                    }
                    className="w-full bg-[#0e1017] border border-[#293044] rounded px-2 py-1 text-xs text-white"
                  />
                </div>
              ))}
            </div>

            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl flex items-center justify-between font-mono">
              <div>
                <span className="text-xs text-slate-400">Selected Items Subtotal: </span>
                <span className="text-sm font-bold text-white">{formatINR(customResult.itemsSubtotal)}</span>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 uppercase">ESTIMATED CUSTOM PRICE</div>
                <div className="text-2xl font-bold text-amber-400">{formatINR(customResult.total)}</div>
              </div>
            </div>
          </div>
        )}

        {/* 4. Wage Calculator */}
        {mode === 'wage' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Role</label>
                <select
                  value={wageRole}
                  onChange={(e) => setWageRole(e.target.value)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-xs text-white"
                >
                  {['DJ', 'Lightman', 'Worker', 'Technician', 'Driver', 'Sound Engineer'].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Person Name</label>
                <input
                  type="text"
                  value={wagePerson}
                  onChange={(e) => setWagePerson(e.target.value)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Rate (₹)</label>
                <input
                  type="number"
                  value={wageRate}
                  onChange={(e) => setWageRate(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Wage Basis</label>
                <select
                  value={wageType}
                  onChange={(e) => setWageType(e.target.value as any)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="day">Per Day</option>
                  <option value="event">Per Event</option>
                  <option value="shift">Per Shift</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Quantity / Days</label>
                <input
                  type="number"
                  min="1"
                  value={wageUnits}
                  onChange={(e) => setWageUnits(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl flex items-center justify-between font-mono">
              <div>
                <div className="text-xs text-slate-400">{wageResult.summaryText}</div>
                <div className="text-xl font-bold text-blue-400 mt-1">{formatINR(wageResult.subtotal)}</div>
              </div>
            </div>
          </div>
        )}

        {/* 5. Event Profit Calculator */}
        {mode === 'profit' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
              <div className="col-span-full">
                <label className="block text-xs text-slate-400 mb-1">Event Revenue (₹)</label>
                <input
                  type="number"
                  value={profitRevenue}
                  onChange={(e) => setProfitRevenue(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-amber-500/40 rounded-lg px-3 py-2 text-sm text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">DJ Cost (₹)</label>
                <input
                  type="number"
                  value={profitDJ}
                  onChange={(e) => setProfitDJ(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Lightman Cost (₹)</label>
                <input
                  type="number"
                  value={profitLight}
                  onChange={(e) => setProfitLight(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Workers Cost (₹)</label>
                <input
                  type="number"
                  value={profitWorkers}
                  onChange={(e) => setProfitWorkers(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Transport Vehicle (₹)</label>
                <input
                  type="number"
                  value={profitTransport}
                  onChange={(e) => setProfitTransport(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Fuel / Tolls (₹)</label>
                <input
                  type="number"
                  value={profitFuel}
                  onChange={(e) => setProfitFuel(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Incidentals / Misc (₹)</label>
                <input
                  type="number"
                  value={profitOther}
                  onChange={(e) => setProfitOther(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-center">
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Revenue</div>
                <div className="text-base font-bold text-white mt-0.5">{formatINR(profitResult.revenue)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Total Costs</div>
                <div className="text-base font-bold text-rose-400 mt-0.5">{formatINR(profitResult.totalCost)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Estimated Profit</div>
                <div className="text-base font-bold text-emerald-400 mt-0.5">{formatINR(profitResult.profit)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Profit Margin</div>
                <div className="text-base font-bold text-amber-400 mt-0.5">{profitResult.marginPercent}%</div>
              </div>
            </div>
          </div>
        )}

        {/* 6. Transport Calculator */}
        {mode === 'transport' && (
          <div className="space-y-4 font-mono">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">One-way / Round Distance (km)</label>
                <input
                  type="number"
                  value={distKm}
                  onChange={(e) => setDistKm(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Rate per km (₹)</label>
                <input
                  type="number"
                  value={ratePerKm}
                  onChange={(e) => setRatePerKm(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Transport Rate:</span>
              <span className="text-2xl font-bold text-amber-400">{formatINR(transportTotal)}</span>
            </div>
          </div>
        )}

        {/* 7. Payment Balance Calculator */}
        {mode === 'balance' && (
          <div className="space-y-4 font-mono">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Total Booking Contract (₹)</label>
                <input
                  type="number"
                  value={balanceBilled}
                  onChange={(e) => setBalanceBilled(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Advance Amount Received (₹)</label>
                <input
                  type="number"
                  value={balancePaid}
                  onChange={(e) => setBalancePaid(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Received</div>
                <div className="text-base font-bold text-emerald-400 mt-0.5">{formatINR(balanceResult.received)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Remaining Due</div>
                <div className="text-base font-bold text-rose-400 mt-0.5">{formatINR(balanceResult.remaining)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase">% Paid</div>
                <div className="text-base font-bold text-amber-400 mt-0.5">{balanceResult.percentPaid}%</div>
              </div>
            </div>
          </div>
        )}

        {/* 8. Percentage Calculator */}
        {mode === 'percent' && (
          <div className="space-y-4 font-mono">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Base Amount (₹)</label>
                <input
                  type="number"
                  value={pctBase}
                  onChange={(e) => setPctBase(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Percentage (%)</label>
                <input
                  type="number"
                  value={pctValue}
                  onChange={(e) => setPctValue(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#181c29] border border-[#2a3045] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="p-4 bg-[#090c12] border border-[#1e2332] rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400">{pctValue}% of {formatINR(pctBase)} =</span>
              <span className="text-2xl font-bold text-amber-400">{formatINR(pctResult)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
