/**
 * Beula Audio — Inventory Item Name Mapping
 * Maps CurrentInventory keys to human-readable display names and categories.
 */

export const INVENTORY_ITEM_NAMES: Record<string, string> = {
  vrxTop: 'VRX Top Speaker',
  bassSpeaker: '18 Sound Speaker',
  topSpeaker: 'Top Speaker (15")',
  sharpy: 'Sharpy Moving Head',
  parcan: 'Parcan LED Light',
  honeyComb: 'Honey Comb Light',
  blinder: 'Blinder Light',
  moving: 'Moving Head Light',
  spyder: 'Spyder Effect Light',
  dandiya: 'Dandiya LED Effect',
  monitor: 'Floor Monitor Speaker',
  mic: 'Wireless Microphone',
  djMaskWhiteBlack: 'DJ Front Mask (Black/White)',
  djLedMask: 'DJ Front Mask (LED)',
  truss: 'Truss Structure',
  boxTruss: 'Box Truss',
  smoke: 'Smoke / Haze Machine',
  djPlayer: 'DJ Player / Controller',
  effectLights: 'Effect Lights Bundle',
};

export type InventoryCategory = 'sound' | 'lighting' | 'rigging' | 'mask' | 'other';

export const INVENTORY_CATEGORY_MAP: Record<string, InventoryCategory> = {
  vrxTop: 'sound',
  bassSpeaker: 'sound',
  topSpeaker: 'sound',
  monitor: 'sound',
  sharpy: 'lighting',
  parcan: 'lighting',
  honeyComb: 'lighting',
  blinder: 'lighting',
  moving: 'lighting',
  spyder: 'lighting',
  dandiya: 'lighting',
  effectLights: 'lighting',
  truss: 'rigging',
  boxTruss: 'rigging',
  djMaskWhiteBlack: 'mask',
  djLedMask: 'mask',
  smoke: 'other',
  djPlayer: 'other',
  mic: 'other',
};
