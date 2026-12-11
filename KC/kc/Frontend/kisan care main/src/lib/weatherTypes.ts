/* ═══════════════════════════════════
   Weather page — shared types (API-ready shape)
   Strings are bilingual so the live API can
   later feed the exact same structures.
   ═══════════════════════════════════ */

import type { LocalizedText } from "./i18n";
import { localizeHour, tr } from "./i18n";

export type { Lang, LocalizedText } from "./i18n";
export { tr, localizeHour };

export type WeatherCondition =
  "sunny" | "partly-cloudy" | "cloudy" | "light-rain" | "rain" | "thunderstorm" | "hazy";

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  condition: WeatherCondition;
  conditionText: LocalizedText;
  high: number;
  low: number;
  rainChance: number;
  humidity: number;
  windSpeed: number;
  windDirection: LocalizedText;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  soilTemp: number | null;
  soilMoisture: number | null;
  et0: number | null;
  pressure: number;
  visibility: number;
  dewPoint: number;
  updatedAt: LocalizedText;
}

export interface HourlyPoint {
  time: string;
  temp: number;
  rainChance: number;
  rainMm: number;
  condition: WeatherCondition;
}

export interface DailyPoint {
  id: string;
  label: LocalizedText;
  date: string;
  condition: WeatherCondition;
  high: number;
  low: number;
  rainChance: number;
  rainMm: number;
  windSpeed: number;
  humidity: number;
}

export type AdvisoryKind = "spray" | "irrigation" | "fieldwork" | "disease";
export type AdvisoryStatus = "good" | "caution" | "avoid";

export interface FarmAdvisory {
  kind: AdvisoryKind;
  status: AdvisoryStatus;
  title: LocalizedText;
  headline: LocalizedText;
  detail: LocalizedText;
  bestTime?: LocalizedText;
}

export type AlertSeverity = "critical" | "warning" | "info";
export type AlertKind = "rain" | "heat" | "wind" | "frost" | "disease" | "lightning";

export interface WeatherAlert {
  id: string;
  kind: AlertKind;
  severity: AlertSeverity;
  title: LocalizedText;
  period: LocalizedText;
  description: LocalizedText;
  action: LocalizedText;
}

export interface RainfallSummaryData {
  last24h: number;
  last48h: number;
  last7Days: number;
  lastEvent: LocalizedText;
  trend: number[];
}

export interface LocationWeather {
  id: string;
  city: LocalizedText;
  region: LocalizedText;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  rainfall: RainfallSummaryData;
}
