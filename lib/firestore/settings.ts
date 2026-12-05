/**
 * lib/firestore/settings.ts — Neon-backed Edge API service for site settings
 */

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
  sections: Record<string, boolean>;
  updatedAt?: string;
}

export type SectionKey = "services" | "packages" | "instruments" | "custom" | "experience" | "reviews" | "tracking";
export const SECTION_KEYS: SectionKey[] = ["services", "packages", "instruments", "custom", "experience", "reviews", "tracking"];

export const DEFAULT_SETTINGS: SiteSettings = {
  contactPhone: "+91 89395 30757",
  contactEmail: "beulaaudio@gmail.com",
  instagramHandle: "beula_audio_dj_instruments",
  instagramUrl: "https://www.instagram.com/beula_audio_dj_instruments/",
  statYears: "9+",
  statEvents: "1,500+",
  statReliability: "100%",
  transportDisclaimer:
    "Transportation / delivery charges are not included in the package price. Transportation charges may vary depending on event location.",
  announcement: "",
  bookingsOpen: true,
  bookingsClosedMessage: "",
  blockedDates: [],
  sections: { services: true, packages: true, instruments: true, custom: true, experience: true, reviews: true, tracking: true },
};

function merge(data: Partial<SiteSettings>): SiteSettings {
  return { ...DEFAULT_SETTINGS, ...data, sections: { ...DEFAULT_SETTINGS.sections, ...(data.sections || {}) } };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const res = await fetch("/api/settings");
    const data = await res.json();
    if (data.success && data.settings) {
      return merge(data.settings);
    }
  } catch (err) {
    console.warn("Using default settings fallback:", err);
  }
  return DEFAULT_SETTINGS;
}

export function subscribeSiteSettings(callback: (settings: SiteSettings) => void): () => void {
  getSiteSettings().then((settings) => callback(settings));
  return () => {};
}

export async function updateSiteSettings(updates: Partial<SiteSettings>): Promise<boolean> {
  try {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    return data.success === true;
  } catch (err) {
    console.error("Error updating site settings:", err);
    return false;
  }
}
