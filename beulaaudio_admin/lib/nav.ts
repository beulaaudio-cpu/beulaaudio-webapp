export type ModuleId =
  | 'dashboard'
  | 'orders'
  | 'calendar'
  | 'inventory'
  | 'packages'
  | 'customers'
  | 'finance'
  | 'reviews'
  | 'website'
  | 'settings';

export interface TabDef {
  id: string;
  label: string;
  superAdminOnly?: boolean;
  financeOnly?: boolean;
}

export const MODULE_TITLES: Record<ModuleId, string> = {
  dashboard: 'Home',
  orders: 'Event Orders',
  calendar: 'Calendar',
  inventory: 'Gear Stock',
  packages: 'Audio Setups',
  customers: 'Customers',
  finance: 'Cash Book',
  reviews: 'Reviews',
  website: 'Website',
  settings: 'Settings',
};

export const MODULE_TABS: Partial<Record<ModuleId, TabDef[]>> = {
  orders: [
    { id: 'list', label: 'All Orders' },
    { id: 'dispatch', label: 'Live Dispatch' },
  ],
  finance: [
    { id: 'overview', label: 'Cash Summary', financeOnly: true },
    { id: 'income', label: 'Cash In (Payments)', financeOnly: true },
    { id: 'expenses', label: 'Cash Out (Expenses)', financeOnly: true },
    { id: 'wages', label: 'Crew Wages', financeOnly: true },
    { id: 'reports', label: 'Reports', financeOnly: true },
  ],
  website: [
    { id: 'overview', label: 'Overview' },
    { id: 'content', label: 'Content' },
    { id: 'sections', label: 'Sections' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'pricing', label: 'Pricing' },
  ],
  settings: [
    { id: 'team', label: 'Team', superAdminOnly: true },
    { id: 'audit', label: 'Audit log', superAdminOnly: true },
  ],
};

/** Old module ids (command palette, saved links) → new "module:tab" ids. */
const LEGACY: Record<string, string> = {
  dispatch: 'orders:dispatch',
  'finance-overview': 'finance:overview',
  'finance-profit': 'finance:overview',
  'finance-income': 'finance:income',
  'finance-expenses': 'finance:expenses',
  'finance-wages': 'finance:wages',
  'finance-reports': 'finance:reports',
  analytics: 'finance:overview',
  audit: 'settings:audit',
  'admin-users': 'settings:team',
  'custom-setup': 'packages',
  calculator: 'dashboard',
};

export function normalizeModule(id: string): string {
  return LEGACY[id] ?? id;
}

export function splitModule(id: string): { module: ModuleId; tab?: string } {
  const [m, t] = normalizeModule(id).split(':');
  return { module: (m in MODULE_TITLES ? m : 'dashboard') as ModuleId, tab: t };
}
