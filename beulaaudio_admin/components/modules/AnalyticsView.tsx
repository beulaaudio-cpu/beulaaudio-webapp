'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  MapPin, 
  Package, 
  Truck, 
  DollarSign, 
  Calendar, 
  Sparkles,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
} from 'lucide-react';
import { Booking } from '@/shared/types';
import { formatINR } from '@/lib/finance/money';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Line,
  AreaChart,
  Area,
  Legend,
  CartesianGrid,
} from 'recharts';

type TimeframeMode = 'weekly' | 'monthly' | 'annual';

const PIE_COLORS = {
  dj: '#f59e0b',
  crew: '#3b82f6',
  transportation: '#ec4899',
  others: '#a855f7',
};

interface FinanceRecord {
  id: string;
  date: string;
  amount: number;
  [key: string]: any;
}

export function AnalyticsView() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [expenses, setExpenses] = useState<FinanceRecord[]>([]);
  const [income, setIncome] = useState<FinanceRecord[]>([]);
  const [timeframe, setTimeframe] = useState<TimeframeMode>('monthly');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [bRes, iRes, eRes] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/finance?type=income'),
          fetch('/api/finance?type=expenses'),
        ]);
        const [bData, iData, eData] = await Promise.all([
          bRes.json(), iRes.json(), eRes.json(),
        ]);
        if (bData.success) setBookings(bData.bookings);
        if (iData.success) setIncome(iData.income);
        if (eData.success) setExpenses(eData.expenses);
      } catch {}
    };
    loadData();
  }, []);

  // Filter out cancelled bookings
  const validBookings = useMemo(() => {
    return bookings.filter((b) => b.status !== 'cancelled' && b.status !== 'rejected');
  }, [bookings]);

  // Overall calculations
  const totalBilled = validBookings.reduce((s, b) => s + (b.totalBilled || 0), 0);
  const totalIncome = income.filter((i) => !i.isRefund).reduce((s, i) => s + i.amount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  // Categorized Expenses breakdown: DJ, Crew, Transportation, Others
  const categorizedExpenseTotals = useMemo(() => {
    const totals: Record<string, number> = {
      dj: 0,
      crew: 0,
      transportation: 0,
      others: 0,
    };

    expenses.forEach((e) => {
      const pType = e.category || 'others';
      totals[pType] = (totals[pType] || 0) + (e.amount || 0);
    });

    return totals;
  }, [expenses]);

  // Pie Chart Data: Expenses by Category
  const expensePieData = useMemo(() => {
    return [
      { name: 'DJ', value: categorizedExpenseTotals.dj, color: PIE_COLORS.dj },
      { name: 'Crew', value: categorizedExpenseTotals.crew, color: PIE_COLORS.crew },
      { name: 'Transportation', value: categorizedExpenseTotals.transportation, color: PIE_COLORS.transportation },
      { name: 'Others', value: categorizedExpenseTotals.others, color: PIE_COLORS.others },
    ].filter((item) => item.value > 0);
  }, [categorizedExpenseTotals]);

  // Bar & X-Y Line Chart Data based on selected Timeframe (Weekly, Monthly, Annual)
  const timelineChartData = useMemo(() => {
    if (timeframe === 'weekly') {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dStr = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString('en-US', { weekday: 'short' });

        const incSum = income
          .filter((inc) => inc.date === dStr && !inc.isRefund)
          .reduce((sum, item) => sum + item.amount, 0);
        
        const expSum = expenses
          .filter((exp) => exp.date === dStr)
          .reduce((sum, item) => sum + item.amount, 0);

        const prof = incSum - expSum;

        days.push({
          name: label,
          fullDate: dStr,
          Income: incSum,
          Expenses: expSum,
          Profit: prof,
        });
      }
      return days;
    }

    if (timeframe === 'monthly') {
      const months = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-US', { month: 'short' });

        const incSum = income
          .filter((inc) => inc.date && inc.date.startsWith(yearMonth) && !inc.isRefund)
          .reduce((sum, item) => sum + item.amount, 0);

        const expSum = expenses
          .filter((exp) => exp.date && exp.date.startsWith(yearMonth))
          .reduce((sum, item) => sum + item.amount, 0);

        const prof = incSum - expSum;

        months.push({
          name: label,
          fullDate: yearMonth,
          Income: incSum,
          Expenses: expSum,
          Profit: prof,
        });
      }
      return months;
    }

    // Annual view (Last 3 years + Current)
    const years = [];
    const currentYear = new Date().getFullYear();
    for (let yr = currentYear - 2; yr <= currentYear; yr++) {
      const yrStr = String(yr);
      const incSum = income
        .filter((inc) => inc.date && inc.date.startsWith(yrStr) && !inc.isRefund)
        .reduce((sum, item) => sum + item.amount, 0);

      const expSum = expenses
        .filter((exp) => exp.date && exp.date.startsWith(yrStr))
        .reduce((sum, item) => sum + item.amount, 0);

      const prof = incSum - expSum;

      years.push({
        name: yrStr,
        fullDate: yrStr,
        Income: incSum,
        Expenses: expSum,
        Profit: prof,
      });
    }
    return years;
  }, [timeframe, income, expenses]);

  // Top Package and District stats
  const packageStats = useMemo(() => {
    const map = new Map<string, { name: string; count: number; revenue: number }>();
    validBookings.forEach((b) => {
      const pkgName = b.setup?.packageName || 'Custom Audio Setup';
      const rev = b.totalBilled || 0;
      if (!map.has(pkgName)) {
        map.set(pkgName, { name: pkgName, count: 0, revenue: 0 });
      }
      const entry = map.get(pkgName)!;
      entry.count += 1;
      entry.revenue += rev;
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [validBookings]);

  const districtStats = useMemo(() => {
    const map = new Map<string, { district: string; count: number; revenue: number }>();
    validBookings.forEach((b) => {
      const dist = b.event?.district || 'Other';
      const rev = b.totalBilled || 0;
      if (!map.has(dist)) {
        map.set(dist, { district: dist, count: 0, revenue: 0 });
      }
      const entry = map.get(dist)!;
      entry.count += 1;
      entry.revenue += rev;
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }, [validBookings]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Financial Analytics & Insights
              <span className="text-xs bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-mono font-normal">
                {timeframe.toUpperCase()} VIEW
              </span>
            </h1>
            <p className="text-sm text-zinc-400">
              Multi-period charts: Income, categorized expenses (DJ, Crew, Transport, Others) and Admin Profit.
            </p>
          </div>
        </div>

        {/* Timeframe Selector (Weekly, Monthly, Annual) */}
        <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 p-1 rounded-xl font-mono text-xs">
          {(['weekly', 'monthly', 'annual'] as TimeframeMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setTimeframe(mode)}
              className={`px-3.5 py-1.5 rounded-lg font-bold uppercase transition-all ${
                timeframe === mode
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards: Total Income, Expenses, Admin Profit */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
          <span className="text-xs text-zinc-400 font-mono">Total Income (Cash)</span>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{formatINR(totalIncome)}</p>
          <span className="text-[11px] text-zinc-500">Actual collections received</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
          <span className="text-xs text-zinc-400 font-mono">Total Outflow Expenses</span>
          <p className="text-2xl font-bold font-mono text-rose-400 mt-1">{formatINR(totalExpenses)}</p>
          <span className="text-[11px] text-zinc-500">Across all 4 expense classes</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
          <span className="text-xs text-zinc-400 font-mono">Admin Earning / Net Profit</span>
          <p className={`text-2xl font-bold font-mono mt-1 ${netProfit >= 0 ? 'text-amber-400' : 'text-rose-500'}`}>
            {formatINR(netProfit)}
          </p>
          <span className="text-[11px] text-zinc-500">Net business cash in hand</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
          <span className="text-xs text-zinc-400 font-mono">Active Events Powering</span>
          <p className="text-2xl font-bold font-mono text-cyan-400 mt-1">{validBookings.length}</p>
          <span className="text-[11px] text-zinc-500">Contract Value: {formatINR(totalBilled)}</span>
        </div>
      </div>

      {/* Categorized Expenses Quick Summary Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-900 border border-zinc-800 p-4 rounded-2xl font-mono text-xs">
        <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-amber-500/20">
          <span className="text-amber-400 font-bold">DJ Cost:</span>
          <span className="text-white font-bold">{formatINR(categorizedExpenseTotals.dj)}</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-blue-500/20">
          <span className="text-blue-400 font-bold">Crew Cost:</span>
          <span className="text-white font-bold">{formatINR(categorizedExpenseTotals.crew)}</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-pink-500/20">
          <span className="text-pink-400 font-bold">Transport Cost:</span>
          <span className="text-white font-bold">{formatINR(categorizedExpenseTotals.transportation)}</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-purple-500/20">
          <span className="text-purple-400 font-bold">Others Cost:</span>
          <span className="text-white font-bold">{formatINR(categorizedExpenseTotals.others)}</span>
        </div>
      </div>

      {/* Graph Section 1: Bar Chart (Income vs Expense vs Profit) & Pie Chart (Expense Breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Multi-Bar Chart (2 cols) */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-400" />
              <span>Income vs Expense vs Profit ({timeframe.toUpperCase()} Bar Chart)</span>
            </h3>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace', color: '#ffffff' }}
                  itemStyle={{ color: '#ffffff', fontWeight: 600 }}
                  labelStyle={{ color: '#fbbf24', fontWeight: 700 }}
                  formatter={(val: any) => [formatINR(val), '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }} />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Profit" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Expenses by Category (1 col) */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2 mb-2">
              <PieChartIcon className="w-4 h-4 text-pink-400" />
              <span>Expense Breakdown (Pie Chart)</span>
            </h3>
            <p className="text-[11px] text-zinc-400 font-mono">DJ, Crew, Transportation, Others</p>
          </div>

          <div className="h-56 w-full my-auto">
            {expensePieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-zinc-500 font-mono">
                No expense entries to plot.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {expensePieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace', color: '#ffffff' }}
                    itemStyle={{ color: '#ffffff', fontWeight: 600 }}
                    labelStyle={{ color: '#fbbf24', fontWeight: 700 }}
                    formatter={(val: any) => [formatINR(val), 'Amount']}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Pie Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800/80 font-mono text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="text-zinc-300">DJ ({totalExpenses > 0 ? ((categorizedExpenseTotals.dj / totalExpenses) * 100).toFixed(0) : 0}%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              <span className="text-zinc-300">Crew ({totalExpenses > 0 ? ((categorizedExpenseTotals.crew / totalExpenses) * 100).toFixed(0) : 0}%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-400" />
              <span className="text-zinc-300">Transport ({totalExpenses > 0 ? ((categorizedExpenseTotals.transportation / totalExpenses) * 100).toFixed(0) : 0}%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <span className="text-zinc-300">Others ({totalExpenses > 0 ? ((categorizedExpenseTotals.others / totalExpenses) * 100).toFixed(0) : 0}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Graph Section 2: X-Y Line / Area Graph for Profit Trend */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2 mb-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>Profit & Cash Flow Trajectory (X-Y Trend Graph)</span>
        </h3>
        <p className="text-[11px] text-zinc-400 font-mono mb-4">
          X: {timeframe === 'weekly' ? 'Days of Week' : timeframe === 'monthly' ? 'Months' : 'Years'} • Y: Net Profit (₹)
        </p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace', color: '#ffffff' }}
                itemStyle={{ color: '#ffffff', fontWeight: 600 }}
                labelStyle={{ color: '#fbbf24', fontWeight: 700 }}
                formatter={(val: any) => [formatINR(val), 'Net Profit']}
              />
              <Area type="monotone" dataKey="Profit" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProfit)" />
              <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Packages and District breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2 mb-4">
            <Package className="w-4 h-4 text-amber-400" />
            Top Packages by Demand
          </h3>
          <div className="space-y-3">
            {packageStats.map((pkg) => {
              const share = totalBilled > 0 ? (pkg.revenue / totalBilled) * 100 : 0;
              return (
                <div key={pkg.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-200">{pkg.name}</span>
                    <span className="font-mono text-amber-400 font-bold">{formatINR(pkg.revenue)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, share)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2 mb-4">
            <MapPin className="w-4 h-4 text-cyan-400" />
            District Revenue Heatmap
          </h3>
          <div className="space-y-3">
            {districtStats.map((d) => {
              const share = totalBilled > 0 ? (d.revenue / totalBilled) * 100 : 0;
              return (
                <div key={d.district} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-200">{d.district}</span>
                    <span className="font-mono text-cyan-400 font-bold">{formatINR(d.revenue)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${Math.min(100, share)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
