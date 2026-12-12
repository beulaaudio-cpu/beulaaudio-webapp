/**
 * Beula Audio — 8-Mode Comprehensive Financial Calculator Engine
 */

export interface PackageCalcInput {
  packageBasePrice: number;
  quantity: number;
  transportCharge: number;
  danceFloorPrice: number;
  additionalEquipmentPrice: number;
}

export interface PackageCalcResult {
  subtotal: number;
  transport: number;
  danceFloor: number;
  additional: number;
  total: number;
}

export function calculatePackageTotal(input: PackageCalcInput): PackageCalcResult {
  const subtotal = (input.packageBasePrice || 0) * (input.quantity || 1);
  const transport = input.transportCharge || 0;
  const danceFloor = input.danceFloorPrice || 0;
  const additional = input.additionalEquipmentPrice || 0;
  const total = subtotal + transport + danceFloor + additional;
  return { subtotal, transport, danceFloor, additional, total };
}

export interface CustomSetupCalcItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export function calculateCustomSetupTotal(
  items: CustomSetupCalcItem[],
  transportCharge: number = 0,
  danceFloorPrice: number = 0
): { itemsSubtotal: number; transport: number; danceFloor: number; total: number } {
  const itemsSubtotal = items.reduce((acc, it) => acc + (it.unitPrice || 0) * (it.quantity || 0), 0);
  return {
    itemsSubtotal,
    transport: transportCharge,
    danceFloor: danceFloorPrice,
    total: itemsSubtotal + transportCharge + danceFloorPrice,
  };
}

export interface WageCalcInput {
  role: string;
  personName: string;
  ratePerUnit: number;
  units: number; // e.g., 2 days or 1 event
  wageType: 'event' | 'day' | 'shift' | 'custom';
}

export function calculateWageTotal(input: WageCalcInput): { subtotal: number; summaryText: string } {
  const subtotal = Math.round((input.ratePerUnit || 0) * (input.units || 1));
  const summaryText = `${input.personName} (${input.role}): ₹${input.ratePerUnit}/${input.wageType} × ${input.units} = ₹${subtotal}`;
  return { subtotal, summaryText };
}

export interface EventProfitCalcInput {
  eventRevenue: number;
  djCost: number;
  lightmanCost: number;
  workerCost: number;
  transportCost: number;
  fuelCost: number;
  rentalCost: number;
  otherCost: number;
}

export interface EventProfitCalcResult {
  revenue: number;
  totalCost: number;
  profit: number;
  marginPercent: number;
}

export function calculateEventProfitPlan(input: EventProfitCalcInput): EventProfitCalcResult {
  const revenue = input.eventRevenue || 0;
  const totalCost =
    (input.djCost || 0) +
    (input.lightmanCost || 0) +
    (input.workerCost || 0) +
    (input.transportCost || 0) +
    (input.fuelCost || 0) +
    (input.rentalCost || 0) +
    (input.otherCost || 0);
  const profit = revenue - totalCost;
  const marginPercent = revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : 0;
  return { revenue, totalCost, profit, marginPercent };
}

export interface TransportCalcInput {
  mode: 'distance_rate' | 'manual';
  distanceKm?: number;
  ratePerKm?: number;
  manualCharge?: number;
}

export function calculateTransportCharge(input: TransportCalcInput): number {
  if (input.mode === 'manual') {
    return Math.round(input.manualCharge || 0);
  }
  const km = input.distanceKm || 0;
  const rate = input.ratePerKm || 0;
  return Math.round(km * rate);
}

export interface PaymentBalanceCalcInput {
  totalBookingBilled: number;
  advancePaid: number;
}

export function calculatePaymentBalance(input: PaymentBalanceCalcInput): {
  billed: number;
  received: number;
  remaining: number;
  percentPaid: number;
} {
  const billed = input.totalBookingBilled || 0;
  const received = input.advancePaid || 0;
  const remaining = Math.max(0, billed - received);
  const percentPaid = billed > 0 ? Math.min(100, Math.round((received / billed) * 1000) / 10) : 0;
  return { billed, received, remaining, percentPaid };
}

export function calculatePercentage(base: number, percent: number): number {
  return Math.round(((base || 0) * (percent || 0)) / 100);
}
