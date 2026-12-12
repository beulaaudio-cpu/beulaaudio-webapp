/**
 * Beula Audio — Shared Types & System Contracts
 * Premier Stage Sound, Concert Production & DJ Audio Rentals (Tamil Nadu, India)
 */

export type Role = 'super_admin' | 'manager' | 'technician';

export type Permission =
  | 'ordersRead'
  | 'ordersCreate'
  | 'ordersEdit'
  | 'inventoryRead'
  | 'inventoryEdit'
  | 'financeRead'
  | 'financeCreate'
  | 'financeEdit'
  | 'reportsRead'
  | 'packagesEdit'
  | 'reviewsModerate'
  | 'adminsManage';

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: Role;
  enabled: boolean;
  financeAccess?: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';
export type BookingStage = 'ordered' | 'accepted' | 'declined' | 'shipped' | 'on_live' | 'completed';
export type BookingCategory = 'dj' | 'instrument' | 'custom';
export type EventType = 'marriage' | 'birthday' | 'ear_piercing' | 'corporate' | 'others';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'overpaid' | 'refunded';
export type FinanceStatus = 'open' | 'finalized';

export interface PackageItem {
  name: string;
  quantity: number;
  unit: 'unit' | 'pair' | 'set' | 'package';
  inventoryKey?: string;
  notes?: string;
}

export interface PackageDefinition {
  id: string;
  name: string;
  category: BookingCategory;
  basePrice: number | null; // null for Honey Comb Royal where base price is contact/configure
  priceLabel: string;
  description: string;
  tagline: string;
  items: PackageItem[];
  transportIncluded: boolean;
  published: boolean;
  order: number;
  featured?: boolean;
  danceFloorOptions?: {
    id: string;
    label: string;
    size: '12x12' | '16x16';
    price: number;
  }[];
}

export interface CustomPricedItem {
  id: string;
  name: string;
  unitPrice: number;
  unitLabel: string;
  unitType: 'pair' | 'unit' | 'package';
  multiplier: number;
  inventoryKey: string;
  requiresBass18?: boolean;
  notes?: string;
}

export interface CurrentInventory {
  vrxTop: number;
  bassSpeaker: number;
  topSpeaker: number;
  sharpy: number;
  parcan: number;
  honeyComb: number;
  blinder: number;
  moving: number;
  spyder: number;
  dandiya: number;
  monitor: number;
  mic: number;
  djMaskWhiteBlack: number;
  djLedMask: number;
  truss: {
    widthFeet: number;
    lengthFeet: number;
    count: number;
  };
  boxTruss: {
    widthFeet: number;
    lengthFeet: number;
    count: number;
  };
  effectLights: {
    dandiya: number;
    lazer: number;
    movingLight: number;
    discoBall: number;
    spyderLight: number;
  };
  updatedAt?: string;
}

export interface CustomerDetails {
  name: string;
  phone: string;
}

export interface EventDetails {
  type: EventType;
  customType?: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  endTime?: string;
  timing?: string;
  district: string;
  address: string;
}

export interface SetupDetails {
  category: BookingCategory;
  packageId?: string;
  packageName?: string;
  customItems?: Array<{
    itemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  effectLights?: Array<{
    itemId: string;
    name: string;
    quantity: number;
  }>;
  danceFloor?: {
    id: string;
    size: string;
    price: number;
  };
  basePrice: number | null;
  customPrice: number;
  danceFloorPrice: number;
  transportCharge: number | null;
}

export interface BookingAlarm {
  enabled: boolean;
  leadMinutes: number; // rings this many minutes before the event starts
  setAt: string;
  setBy?: string;
  stoppedAt?: string | null;
}

export interface Booking {
  id: string; // BK-XXXXXX
  trackingId: string;
  requestId: string;
  userId?: string;
  userEmail?: string;
  source: 'website' | 'admin';
  status: BookingStatus;
  stageStatus: BookingStage;
  createdAt: string;
  updatedAt: string;
  customer: CustomerDetails;
  event: EventDetails;
  setup: SetupDetails;
  totalPriceBeforeTransport: number | null;
  isCustomQuote: boolean;
  notes?: string;
  cancellationReason?: string;
  alarm?: BookingAlarm;

  // Financial Extension Fields
  financeStatus?: FinanceStatus;
  totalBilled?: number;
  amountReceived?: number;
  amountOutstanding?: number;
  paymentStatus?: PaymentStatus;
  directCostTotal?: number;
  estimatedProfit?: number;
  profitMarginPercent?: number;
}

export type PaymentMethod = 'cash' | 'upi' | 'bank_transfer' | 'card' | 'other';
export type IncomeCategory =
  | 'Package Booking'
  | 'Custom Setup'
  | 'Dance Floor'
  | 'Transport Charge'
  | 'Additional Equipment'
  | 'Other Income'
  | 'Refund';

export interface IncomeRecord {
  id: string;
  date: string; // YYYY-MM-DD (business date)
  bookingId?: string;
  customerId?: string;
  customerName?: string;
  category: IncomeCategory | string;
  amount: number; // Integer INR
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'reversed' | 'refunded';
  reference?: string; // UPI Ref / Transaction ID / Receipt No
  createdBy: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isRefund?: boolean;
}

export type ExpenseCategory =
  | 'DJ'
  | 'Lightman'
  | 'Worker'
  | 'Transport'
  | 'Fuel'
  | 'Equipment Rental'
  | 'Maintenance'
  | 'Food'
  | 'Accommodation'
  | 'Marketing'
  | 'Admin'
  | 'Miscellaneous'
  | string;

export interface ExpenseRecord {
  id: string;
  date: string; // YYYY-MM-DD
  category: ExpenseCategory;
  subcategory?: string;
  amount: number; // Integer INR
  bookingId?: string; // If attached => direct event cost; if missing => business overhead
  staffId?: string;
  vendor?: string;
  paymentMethod: PaymentMethod;
  description: string;
  receiptUrl?: string;
  createdBy: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isWageLinked?: boolean;
  wageId?: string;
}

export type WageType = 'event' | 'day' | 'shift' | 'custom';
export type WageRole = 'DJ' | 'Lightman' | 'Worker' | 'Technician' | 'Driver' | 'Sound Engineer' | 'Other Staff';

export interface WageRecord {
  id: string;
  staffId?: string;
  workerName: string;
  role: WageRole;
  bookingId?: string;
  eventDate: string; // YYYY-MM-DD
  wageType: WageType;
  ratePerUnit: number;
  quantityUnits: number; // e.g., 2 days or 1 event
  amount: number; // Integer INR (rate * units)
  paymentStatus: 'unpaid' | 'paid';
  paidDate?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  linkedExpenseId?: string; // Links to expense so it's not double-counted
}

export interface StaffMember {
  id: string;
  name: string;
  role: WageRole;
  phone?: string;
  defaultDailyRate?: number;
  defaultEventRate?: number;
  active: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewRecord {
  id: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  rating: number; // 1 to 5
  comment: string;
  eventTypeName?: string;
  district?: string;
  approved: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface SiteSettings {
  contactPhone: string;
  contactEmail: string;
  instagramHandle: string;
  instagramUrl: string;
  statYears: string;
  statEvents: string;
  statReliability: string;
  transportDisclaimer: string;
  announcement: string;
  bookingsOpen: boolean;
  bookingsClosedMessage: string;
  blockedDates: string[];
  sections: Record<SectionKey, boolean>;
  updatedAt?: string;
}

export type SectionKey = 'services' | 'packages' | 'instruments' | 'custom' | 'experience' | 'reviews' | 'tracking';

export interface FinanceSettings {
  currency: string; // 'INR'
  timezone: string; // 'Asia/Kolkata'
  financialYearStartMonth: number; // 4 for April (Indian Financial Year)
  targetProfitMarginPercent: number; // e.g. 40%
  highOutstandingThreshold: number; // e.g. 50000
  lowStockThresholds: Record<string, number>;
  expenseCategories: string[];
  incomeCategories: string[];
  wageRoles: string[];
  defaultPaymentMethods: string[];
}

export interface BookingAuditRecord {
  id: string;
  sequenceNumber: number; // Strictly sequential FIFO indicator
  bookingId: string;
  action: 'created' | 'updated' | 'cancelled' | 'confirmed' | 'completed' | 'stage_advanced' | 'price_adjusted';
  source: 'website' | 'admin';
  actorUid: string;
  actorEmail: string;
  timestamp: string;
  details: Record<string, any>;
}

export interface FinancialAuditRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  role: Role | string;
  action:
    | 'INCOME_CREATED'
    | 'INCOME_UPDATED'
    | 'INCOME_DELETED'
    | 'EXPENSE_CREATED'
    | 'EXPENSE_UPDATED'
    | 'EXPENSE_DELETED'
    | 'WAGE_CREATED'
    | 'WAGE_UPDATED'
    | 'WAGE_PAID'
    | 'FINANCIAL_ADJUSTMENT'
    | 'FINANCIAL_FINALIZED';
  targetId: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
  timestamp: string;
  reason: string;
}

export interface InventoryAuditRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  itemKey: string;
  previousStock: number;
  newStock: number;
  reason: string;
  timestamp: string;
}

// Financial Aggregation & Snapshot interfaces
export interface FinancialSummary {
  periodLabel: string;
  startDate: string;
  endDate: string;
  
  // Revenue & Collections
  contractedRevenue: number;
  cashReceived: number;
  cashRefunded: number;
  netCashReceived: number;
  outstandingReceivable: number;
  collectionRatePercent: number;
  
  // Expenses & Costs
  directEventCosts: number;
  businessOverhead: number;
  totalExpenses: number;
  wagesTotal: number;
  
  // Profit Metrics
  eventContributionProfit: number;
  netBusinessProfit: number;
  cashFlow: number; // netCashReceived - totalExpenses
  netProfitMarginPercent: number;
  
  // Operational Stats
  totalBookings: number;
  completedEvents: number;
  averageBookingValue: number;
  averageProfitPerEvent: number;
}
