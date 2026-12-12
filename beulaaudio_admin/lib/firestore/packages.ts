/**
 * Beula Audio — Packages Service (Neon-backed Edge API)
 */

import type { PackageDefinition, PackageItem } from '@/shared/types';

export async function subscribePackages(callback: (data: PackageDefinition[]) => void): Promise<() => void> {
  try {
    const res = await fetch('/api/packages');
    const data = await res.json();
    if (data.success && Array.isArray(data.packages)) callback(data.packages);
    else callback([]);
  } catch { callback([]); }
  return () => {};
}

export async function updatePackagePrice(packageId: string, basePrice: number | null): Promise<void> {
  try {
    await fetch('/api/packages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: packageId, basePrice }),
    });
  } catch {}
}

export async function togglePackagePublish(packageId: string, published: boolean): Promise<void> {
  try {
    await fetch('/api/packages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: packageId, published }),
    });
  } catch {}
}

export async function updatePackageItems(packageId: string, items: PackageItem[]): Promise<void> {
  try {
    await fetch('/api/packages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: packageId, items }),
    });
  } catch {}
}

export async function createPackage(pkg: PackageDefinition): Promise<boolean> {
  try {
    const res = await fetch('/api/packages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pkg),
    });
    const data = await res.json();
    return data.success === true;
  } catch { return false; }
}

export async function deletePackage(packageId: string): Promise<boolean> {
  try {
    const res = await fetch('/api/packages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: packageId, published: false }),
    });
    const data = await res.json();
    return data.success === true;
  } catch { return false; }
}

export const INITIAL_PACKAGES: PackageDefinition[] = [];
