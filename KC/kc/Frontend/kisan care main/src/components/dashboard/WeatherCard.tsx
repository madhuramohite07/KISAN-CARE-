import { CloudSun, CloudRain, Sun, MapPin, RefreshCw, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  loadSettings,
  locationLabel,
  SETTINGS_CHANGED_EVENT,
  weatherLocationId,
  type Language,
} from "@/lib/settings";
import type { LocationWeather } from "@/lib/weatherTypes";
import { get } from "@/lib/api";

function WeatherCenterGraphic({ condition }: { condition: string }) {
  const Icon =
    condition === "rain" || condition === "light-rain"
      ? CloudRain
      : condition === "sunny"
        ? Sun
        : CloudSun;
  return (
    <div className="relative w-20 h-16 sm:w-24 sm:h-20 flex items-center justify-center select-none animate-sun-3d">
      <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-md" fill="none">
        <circle cx="62" cy="34" r="20" fill="url(#sunGrad)" />
        <circle
          cx="62"
          cy="34"
          r="23"
          stroke="#FBBF24"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          opacity="0.6"
        />
        <path
          d="M26 62 L66 62 C 73 62, 78 57, 78 50 C 78 44, 74 39, 68 38.5 C 66 28, 56 22, 46 24 C 40 25, 34 29, 32 35 C 24 36, 18 42, 18 50 C 18 57, 21 62, 26 62 Z"
          fill="url(#cloudGrad)"
        />
        <path
          d="M28 60 L64 60 C 69 60, 74 56, 74 50 C 74 45, 71 41, 66 40 C 64 31, 55 26, 46 27 C 41 28, 36 32, 34 37 C 28 38, 22 43, 22 50 C 22 56, 25 60, 28 60 Z"
          fill="#FFFFFF"
        />
        <defs>
          <linearGradient
            id="sunGrad"
            x1="42"
            y1="14"
            x2="82"
            y2="54"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FDE047" />
            <stop offset="0.6" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient
            id="cloudGrad"
            x1="48"
            y1="22"
            x2="48"
            y2="62"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
      </svg>
      <Icon className="absolute w-8 h-8 text-amber-500" />
    </div>
  );
}

export default function WeatherCard() {
  const [locId, setLocId] = useState(() => loadSettings().location);
  const [lang, setLang] = useState<Language>(() => loadSettings().language);
  const [data, setData] = useState<LocationWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handler = () => {
      const s = loadSettings();
      setLocId(s.location);
      setLang(s.language);
    };
    window.addEventListener(SETTINGS_CHANGED_EVENT, handler);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await get(`/api/weather/${encodeURIComponent(weatherLocationId(locId))}`);
        if (!cancelled) {
          if (res.ok) setData(await res.json());
          else {
            const body = (await res.json().catch(() => ({}))) as { code?: string };
            setError(body.code || "WEATHER_UNAVAILABLE");
          }
        }
      } catch {
        if (!cancelled) setError("WEATHER_UNAVAILABLE");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [locId]);

  const location = locationLabel(locId, lang, true);
  const cur = data?.current ?? null;

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-center items-center min-h-[210px]">
        <RefreshCw className="w-7 h-7 animate-spin mb-2 text-kc-muted" />
        <span className="text-xs text-kc-muted">Loading weather…</span>
      </div>
    );
  }

  if (error || !cur) {
    return (
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-center items-center text-center min-h-[210px]">
        <AlertTriangle className="w-7 h-7 text-amber-500 mb-2" />
        <span className="text-xs font-semibold text-kc-text">
          {error === "WEATHER_PROVIDER_RATE_LIMITED"
            ? lang === "hi"
              ? "मौसम सेवा की सीमा पूरी"
              : "Weather service limit reached"
            : lang === "hi"
              ? "मौसम उपलब्ध नहीं"
              : "Weather unavailable"}
        </span>
        <Link to="/weather" className="text-xs font-bold text-kc-green hover:underline mt-2">
          Open Weather Page
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between card-3d-hover">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center">
            <CloudSun className="w-4 h-4 text-amber-500" />
          </div>
          <span className="font-bold text-sm text-kc-text">Weather</span>
        </div>
        <Link to="/weather" className="text-xs font-semibold text-kc-green hover:underline">
          Forecast
        </Link>
      </div>

      <div className="flex items-center justify-between gap-2 my-1">
        <div className="shrink-0">
          <div className="text-2xl sm:text-[36px] font-bold text-kc-text leading-tight">
            {cur.temperature}°C
          </div>
          <div className="text-xs font-semibold text-kc-muted mt-0.5">
            {cur.conditionText?.[lang] || cur.conditionText?.en || cur.condition}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-kc-muted mt-1 font-medium">
            <MapPin className="w-3 h-3 text-kc-green shrink-0" />
            <span className="truncate max-w-[110px] sm:max-w-none">{location}</span>
          </div>
        </div>

        <div className="flex justify-center scale-90 sm:scale-100">
          <WeatherCenterGraphic condition={cur.condition} />
        </div>

        <div className="space-y-1 sm:space-y-1.5 text-right shrink-0">
          <div className="text-[11px] sm:text-xs text-kc-muted flex items-center justify-end gap-1.5">
            <span>Humidity</span>
            <span className="font-bold text-kc-text">{cur.humidity}%</span>
          </div>
          <div className="text-[11px] sm:text-xs text-kc-muted flex items-center justify-end gap-1.5">
            <span>Wind</span>
            <span className="font-bold text-kc-text">{cur.windSpeed} km/h</span>
          </div>
          <div className="text-[11px] sm:text-xs text-kc-muted flex items-center justify-end gap-1.5">
            <span>Rain</span>
            <span className="font-bold text-kc-text">{cur.rainChance}%</span>
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-kc-muted">
        {lang === "hi" ? "मौसम डेटा स्रोत: " : "Weather data provided by "}
        <a
          href="https://www.visualcrossing.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Visual Crossing Weather
        </a>
      </p>
    </div>
  );
}
