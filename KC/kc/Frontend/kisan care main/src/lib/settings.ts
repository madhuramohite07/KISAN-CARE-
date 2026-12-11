/* ═══════════════════════════════════
   Kisan Care — persisted user settings
   Synced with Neon backend when signed in,
   cached in localStorage for instant render.
   ═══════════════════════════════════ */

export type Language = "en" | "hi";
export type Theme = "light" | "dark" | "system";
export type AreaUnit = "acre" | "hectare";
export type TempUnit = "c" | "f";
export type RainUnit = "mm" | "inch";
export type WindUnit = "kmh" | "mph";
export type NotifyChannel = "in-app" | "sms" | "whatsapp" | "email";

export interface SettingsState {
  language: Language;
  location: string;
  areaUnit: AreaUnit;
  tempUnit: TempUnit;
  rainUnit: RainUnit;
  windUnit: WindUnit;
  theme: Theme;
  largeText: boolean;
  voiceGuidance: boolean;
  notifications: {
    enabled: boolean;
    weather: boolean;
    rain: boolean;
    market: boolean;
    schemes: boolean;
    disease: boolean;
    community: boolean;
    channel: NotifyChannel;
    quietHours: boolean;
    quietFrom: string;
    quietTo: string;
    heavyRainMm: number;
    heatTempC: number;
    windKmh: number;
  };
  offlineCache: boolean;
  anonymousAnalytics: boolean;
  personalizedAds: boolean;
  profile: {
    name: string;
    phone: string;
    village: string;
    state: string;
  };
}

export const SETTINGS_KEY = "kc-settings";

export const DEFAULT_SETTINGS: SettingsState = {
  language: "en",
  location: "nashik",
  areaUnit: "acre",
  tempUnit: "c",
  rainUnit: "mm",
  windUnit: "kmh",
  /* Light by default. Dark is applied only when the farmer explicitly
     chooses it — the OS "system" preference must not force dark mode. */
  theme: "light",
  largeText: false,
  voiceGuidance: false,
  notifications: {
    enabled: true,
    weather: true,
    rain: true,
    market: true,
    schemes: true,
    disease: true,
    community: false,
    channel: "in-app",
    quietHours: true,
    quietFrom: "22:00",
    quietTo: "06:00",
    heavyRainMm: 20,
    heatTempC: 40,
    windKmh: 35,
  },
  offlineCache: true,
  anonymousAnalytics: false,
  personalizedAds: false,
  profile: {
    name: "",
    phone: "",
    village: "",
    state: "",
  },
};

export function loadSettings(): SettingsState {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<SettingsState>) : {};
    const userRaw = window.localStorage.getItem("kc-user");
    const user = userRaw ? JSON.parse(userRaw) : null;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      language:
        (user?.language === "hi" || user?.language === "en" ? user.language : parsed.language) ??
        DEFAULT_SETTINGS.language,
      location: parsed.location || user?.location || DEFAULT_SETTINGS.location,
      /* Older builds saved "system" by default; OS dark preference then
         forced the whole app dark. Treat it as light unless the farmer
         explicitly picked dark or light. */
      theme: parsed.theme === "dark" ? "dark" : "light",
      notifications: { ...DEFAULT_SETTINGS.notifications, ...parsed.notifications },
      profile: {
        name: parsed.profile?.name || user?.name || "",
        phone: parsed.profile?.phone || user?.phone || "",
        village: parsed.profile?.village || user?.village || "",
        state: parsed.profile?.state || user?.state || "",
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const SETTINGS_CHANGED_EVENT = "kc-settings-changed";

export const LOCATION_LABELS: Record<
  string,
  { en: string; hi: string; shortEn: string; shortHi: string }
> = {
  nashik: {
    en: "Nashik, Maharashtra",
    hi: "नाशिक, महाराष्ट्र",
    shortEn: "Nashik, MH",
    shortHi: "नाशिक, MH",
  },
  pune: {
    en: "Pune, Maharashtra",
    hi: "पुणे, महाराष्ट्र",
    shortEn: "Pune, MH",
    shortHi: "पुणे, MH",
  },
  lucknow: {
    en: "Lucknow, Uttar Pradesh",
    hi: "लखनऊ, उत्तर प्रदेश",
    shortEn: "Lucknow, UP",
    shortHi: "लखनऊ, UP",
  },
  gps: { en: "My location", hi: "मेरा स्थान", shortEn: "Near me", shortHi: "मेरे पास" },
};

export function weatherLocationId(id: string): string {
  return id === "gps" || !LOCATION_LABELS[id] ? "nashik" : id;
}

export function locationLabel(id: string, lang: Language, short = false): string {
  const fallback = LOCATION_LABELS["gps"]!;
  const l = LOCATION_LABELS[id] ?? fallback;
  return lang === "hi" ? (short ? l.shortHi : l.hi) : short ? l.shortEn : l.en;
}

export interface AuthUser {
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  village?: string;
  state?: string;
  language?: Language | string;
  location?: string;
  settings?: Partial<SettingsState>;
  [key: string]: unknown;
}

export function hydrateSettingsFromUser(user: AuthUser | null | undefined): void {
  if (typeof window === "undefined" || !user) return;
  try {
    const current = loadSettings();
    const remotePrefs = user.settings && typeof user.settings === "object" ? user.settings : {};
    const merged: SettingsState = {
      ...current,
      ...remotePrefs,
      /* Keep the farmer's locally chosen language; account value is only a
         fallback. Otherwise every reload would undo their Hindi choice. */
      language:
        current.language ??
        (user.language === "hi" || user.language === "en"
          ? user.language
          : DEFAULT_SETTINGS.language),
      /* Keep the farmer's locally chosen farm location; the account value is
         only a fallback when no local preference was ever saved. */
      location: current.location ?? user.location ?? DEFAULT_SETTINGS.location,
      /* Never let a stale server setting force dark mode on a light-preference device. */
      theme: current.theme === "dark" ? "dark" : "light",
      notifications: { ...current.notifications, ...(remotePrefs.notifications || {}) },
      profile: {
        name: user.name || current.profile.name,
        phone: user.phone || current.profile.phone,
        village: user.village ?? current.profile.village,
        state: user.state ?? current.profile.state,
      },
    };
    saveSettings(merged);
  } catch {
    /* ignore */
  }
}

export function saveSettings(settings: SettingsState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.localStorage.setItem("kc-lang", settings.language);
    window.localStorage.setItem("kc-weather-lang", settings.language);
    window.localStorage.setItem("kc-location", settings.location);
    window.localStorage.setItem("kc-theme", settings.theme);
    window.localStorage.setItem("kc-text-size", settings.largeText ? "large" : "normal");
  } catch {
    /* storage unavailable */
  }
  try {
    window.dispatchEvent(new Event(SETTINGS_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
}

export function applySettingsGlobals(settings: SettingsState): void {
  if (typeof window === "undefined") return;
  const dark =
    settings.theme === "dark" ||
    (settings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.fontSize = settings.largeText ? "18px" : "16px";
  document.documentElement.lang = settings.language === "hi" ? "hi" : "en";
}

export function clearAllSettings(): void {
  if (typeof window === "undefined") return;
  const keys = [
    SETTINGS_KEY,
    "kc-lang",
    "kc-weather-lang",
    "kc-location",
    "kc-theme",
    "kc-text-size",
  ];
  keys.forEach((k) => window.localStorage.removeItem(k));
}
