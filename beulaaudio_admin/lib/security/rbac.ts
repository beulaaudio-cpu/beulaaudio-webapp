/**
 * Beula Audio Admin — Role-Based Access Control (RBAC)
 *
 * Defines permissions per role. Every admin API route must check that the
 * actor's role holds the required permission before performing a mutation.
 */

import { AuthSession } from "./auth";

export const PERMISSIONS = {
  // Bookings
  ordersRead: "orders.read",
  ordersCreate: "orders.create",
  ordersEdit: "orders.edit",
  ordersCancel: "orders.cancel",

  // Catalog
  catalogRead: "catalog.read",
  catalogEdit: "catalog.edit",

  // Customers
  customersRead: "customers.read",

  // Finance
  financeRead: "finance.read",
  financeEdit: "finance.edit",

  // Team / Users
  teamManage: "team.manage",

  // Reviews
  reviewsModerate: "reviews.moderate",

  // Settings
  settingsRead: "settings.read",
  settingsEdit: "settings.edit",

  // Audit
  auditRead: "audit.read",

  // Analytics
  analyticsRead: "analytics.read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * RBAC matrix — who can do what.
 * Owner has all permissions. Other roles get explicit subsets.
 */
const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  owner: Object.values(PERMISSIONS),
  admin: [
    PERMISSIONS.ordersRead,
    PERMISSIONS.ordersCreate,
    PERMISSIONS.ordersEdit,
    PERMISSIONS.ordersCancel,
    PERMISSIONS.catalogRead,
    PERMISSIONS.catalogEdit,
    PERMISSIONS.customersRead,
    PERMISSIONS.financeRead,
    PERMISSIONS.financeEdit,
    PERMISSIONS.reviewsModerate,
    PERMISSIONS.settingsRead,
    PERMISSIONS.settingsEdit,
    PERMISSIONS.auditRead,
    PERMISSIONS.analyticsRead,
  ],
  manager: [
    PERMISSIONS.ordersRead,
    PERMISSIONS.ordersCreate,
    PERMISSIONS.ordersEdit,
    PERMISSIONS.ordersCancel,
    PERMISSIONS.catalogRead,
    PERMISSIONS.catalogEdit,
    PERMISSIONS.customersRead,
    PERMISSIONS.reviewsModerate,
    PERMISSIONS.settingsRead,
    PERMISSIONS.analyticsRead,
  ],
  staff: [
    PERMISSIONS.ordersRead,
    PERMISSIONS.ordersCreate,
    PERMISSIONS.ordersEdit,
    PERMISSIONS.catalogRead,
    PERMISSIONS.customersRead,
  ],
  customer: [],
};

/**
 * Check if a session has the required permission.
 */
export function hasPermission(session: AuthSession, permission: Permission): boolean {
  const allowed = ROLE_PERMISSIONS[session.role] ?? [];
  return allowed.includes(permission);
}

/**
 * Check if a session is a staff member (not customer).
 */
export function isStaffRole(session: AuthSession): boolean {
  return session.role !== "customer";
}

/**
 * Check if a session has finance access.
 */
export function hasFinanceAccess(session: AuthSession): boolean {
  return Boolean(session.financeAccess) || session.role === "owner" || session.role === "admin";
}
