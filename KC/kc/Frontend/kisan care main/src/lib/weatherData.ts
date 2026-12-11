/**
 * Kisan Care — Live weather data
 * Fetches real weather from the backend API (powered by Visual Crossing Weather).
 */

import type { LocationWeather, WeatherCondition } from "./weatherTypes";
import { locationLabel, weatherLocationId, type Language } from "@/lib/settings";
import { get } from "@/lib/api";

function toCondition(code: string): WeatherCondition {
  const m: Record<string, WeatherCondition> = {
    sunny: "sunny",
    "partly-cloudy": "partly-cloudy",
    cloudy: "cloudy",
    "light-rain": "light-rain",
    rain: "rain",
    thunderstorm: "thunderstorm",
    hazy: "hazy",
  };
  return m[code] ?? "partly-cloudy";
}

interface RawLocalized {
  en?: string;
  hi?: string;
}

interface RawHourlyPoint {
  time?: string;
  temp?: number;
  rainChance?: number;
  rainMm?: number;
  condition?: string;
}

interface RawDailyPoint {
  id?: string;
  label?: RawLocalized | string;
  date?: string;
  condition?: string;
  high?: number;
  low?: number;
  rainChance?: number;
  rainMm?: number;
  windSpeed?: number;
  humidity?: number;
}

interface RawWeatherPayload {
  id?: string;
  city?: RawLocalized | string;
  region?: RawLocalized | string;
  current?: {
    temperature?: number;
    feelsLike?: number;
    condition?: string;
    conditionText?: RawLocalized;
    high?: number;
    low?: number;
    rainChance?: number;
    humidity?: number;
    windSpeed?: number;
    windDirection?: RawLocalized;
    uvIndex?: number;
    sunrise?: string;
    sunset?: string;
    soilTemp?: number | null;
    soilMoisture?: number | null;
    et0?: number | null;
    pressure?: number;
    visibility?: number;
    dewPoint?: number;
    updatedAt?: RawLocalized;
  };
  hourly?: RawHourlyPoint[];
  daily?: RawDailyPoint[];
  rainfall?: {
    last24h?: number;
    last48h?: number;
    last7Days?: number;
    lastEvent?: RawLocalized;
    trend?: number[];
  };
}

function readLocalized(
  val: RawLocalized | string | undefined,
  fallback: string,
): { en: string; hi: string } {
  if (typeof val === "string") return { en: val || fallback, hi: val || fallback };
  return {
    en: val?.en || fallback,
    hi: val?.hi || fallback,
  };
}

function normalizeWeatherPayload(data: RawWeatherPayload, fallbackId: string): LocationWeather {
  return {
    id: data.id || fallbackId,
    city: readLocalized(data.city, fallbackId),
    region: readLocalized(data.region, ""),
    current: {
      temperature: data.current?.temperature ?? 0,
      feelsLike: data.current?.feelsLike ?? 0,
      condition: toCondition(data.current?.condition ?? "partly-cloudy"),
      conditionText: {
        en: data.current?.conditionText?.en ?? data.current?.condition ?? "",
        hi: data.current?.conditionText?.hi ?? data.current?.condition ?? "",
      },
      high: data.current?.high ?? 0,
      low: data.current?.low ?? 0,
      rainChance: data.current?.rainChance ?? 0,
      humidity: data.current?.humidity ?? 0,
      windSpeed: data.current?.windSpeed ?? 0,
      windDirection: {
        en: data.current?.windDirection?.en || "N",
        hi: data.current?.windDirection?.hi || "उत्तर",
      },
      uvIndex: data.current?.uvIndex ?? 0,
      sunrise: data.current?.sunrise ?? "",
      sunset: data.current?.sunset ?? "",
      soilTemp: data.current?.soilTemp ?? null,
      soilMoisture: data.current?.soilMoisture ?? null,
      et0: data.current?.et0 ?? null,
      pressure: data.current?.pressure ?? 1012,
      visibility: data.current?.visibility ?? 10,
      dewPoint: data.current?.dewPoint ?? 15,
      updatedAt: {
        en: data.current?.updatedAt?.en || "Live · just now",
        hi: data.current?.updatedAt?.hi || "लाइव · अभी",
      },
    },
    hourly: (data.hourly ?? []).map((h) => ({
      time: h.time ?? "",
      temp: h.temp ?? 0,
      rainChance: h.rainChance ?? 0,
      rainMm: h.rainMm ?? 0,
      condition: toCondition(h.condition ?? "partly-cloudy"),
    })),
    daily: (data.daily ?? []).map((d) => ({
      id: d.id ?? d.date ?? "",
      label: readLocalized(d.label, d.date ?? ""),
      date: d.date ?? "",
      condition: toCondition(d.condition ?? "partly-cloudy"),
      high: d.high ?? 0,
      low: d.low ?? 0,
      rainChance: d.rainChance ?? 0,
      rainMm: d.rainMm ?? 0,
      windSpeed: d.windSpeed ?? 0,
      humidity: d.humidity ?? 50,
    })),
    rainfall: {
      last24h: data.rainfall?.last24h ?? 0,
      last48h: data.rainfall?.last48h ?? 0,
      last7Days: data.rainfall?.last7Days ?? 0,
      lastEvent: {
        en: data.rainfall?.lastEvent?.en ?? "",
        hi: data.rainfall?.lastEvent?.hi ?? "",
      },
      trend: data.rainfall?.trend ?? [0, 0, 0, 0, 0, 0, 0],
    },
  };
}

async function throwWeatherApiError(res: Response, fallback: string): Promise<never> {
  let code: string | undefined;
  try {
    const body = (await res.json()) as { code?: unknown };
    if (typeof body.code === "string") code = body.code;
  } catch {
    /* use the safe fallback */
  }
  throw new Error(code || fallback);
}

export async function getWeatherForLocation(locationId: string): Promise<LocationWeather> {
  const validId = weatherLocationId(locationId);
  const res = await get(`/api/weather/${encodeURIComponent(validId)}`);
  if (!res.ok) return throwWeatherApiError(res, `Unable to load weather for ${validId}`);
  return normalizeWeatherPayload(await res.json(), validId);
}

export async function getWeatherByCoords(
  lat: number,
  lon: number,
  name = "My Location",
  region = "GPS",
): Promise<LocationWeather> {
  const res = await get(
    `/api/weather/coords?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&name=${encodeURIComponent(name)}&region=${encodeURIComponent(region)}`,
  );
  if (!res.ok) return throwWeatherApiError(res, "Unable to load weather for coordinates");
  return normalizeWeatherPayload(await res.json(), "gps");
}

/** Resolve GPS coordinates to a real village/town + district + state. */
export async function reverseGeocodePlace(
  lat: number,
  lon: number,
  lang: "en" | "hi" = "en",
): Promise<{ name: string; region: string; label?: string; coords?: string }> {
  try {
    const res = await get(
      `/api/weather/geocode?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
    );
    if (!res.ok) throw new Error("reverse geocode failed");
    const data = await res.json();
    const clean = (v: string | undefined) => (v ? v.replace(/,\s*[a-z]+\s*$/i, "").trim() : "");
    const name =
      lang === "hi" ? clean(data.name?.hi) || clean(data.name?.en) : clean(data.name?.en);
    const region = lang === "hi" ? data.region?.hi || data.region?.en : data.region?.en;
    const coords = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    /* Backend returns full as { en, hi } — pick the right language string. */
    const full =
      typeof data.full === "string"
        ? data.full
        : lang === "hi"
          ? data.full?.hi || data.full?.en
          : data.full?.en || data.full?.hi;
    return {
      name: name || "My Location",
      region: region || coords,
      label: full || `${name || "My Location"}, ${region || ""} · ${coords}`,
      coords,
    };
  } catch {
    const coords = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    return { name: "My Location", region: coords, label: `My Location · ${coords}`, coords };
  }
}

export async function searchWeatherLocations(
  query: string,
): Promise<{ name: string; region: string; lat: number; lon: number }[]> {
  if (query.trim().length < 2) return [];
  const res = await get(`/api/weather/search?q=${encodeURIComponent(query.trim())}`);
  if (!res.ok) return [];
  return res.json();
}

export const WEATHER_LOCATION_IDS: { id: string; city: { en: string; hi: string } }[] = [
  { id: "nashik", city: { en: "Nashik", hi: "नाशिक" } },
  { id: "pune", city: { en: "Pune", hi: "पुणे" } },
  { id: "lucknow", city: { en: "Lucknow", hi: "लखनऊ" } },
];

export function weatherLocationLabel(id: string, lang: Language, short = false): string {
  return locationLabel(id, lang, short);
}
