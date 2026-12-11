import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  CloudSun,
  Languages,
  MapPin,
  LocateFixed,
  Info,
  ExternalLink,
  Phone,
  RefreshCw,
  AlertTriangle,
  Search,
} from "lucide-react";
import WeatherHero from "@/components/weather/WeatherHero";
import AdvisoryTiles from "@/components/weather/AdvisoryTiles";
import AlertsBar from "@/components/weather/AlertsBar";
import HourlyChart from "@/components/weather/HourlyChart";
import DailyForecast from "@/components/weather/DailyForecast";
import FarmParams from "@/components/weather/FarmParams";
import RainfallSummary from "@/components/weather/RainfallSummary";
import { deriveAdvisories, deriveAlerts } from "@/lib/weatherAdvisory";
import {
  getWeatherByCoords,
  getWeatherForLocation,
  searchWeatherLocations,
  reverseGeocodePlace,
  WEATHER_LOCATION_IDS,
} from "@/lib/weatherData";
import type { Lang, LocationWeather } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";
import {
  loadSettings,
  saveSettings,
  weatherLocationId,
  SETTINGS_CHANGED_EVENT,
} from "@/lib/settings";

export const Route = createFileRoute("/weather")({
  head: () => ({
    meta: [
      { title: "Weather & Farm Advisory — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Live 7-day weather forecast, hourly rain chance, soil temperature, farm advisory, and weather alerts for Indian farmers.",
      },
    ],
  }),
  component: WeatherPage,
});

const OFFICIAL_SOURCES = [
  {
    title: {
      en: "IMD Mausam — official forecast & warnings",
      hi: "IMD मौसम — आधिकारिक पूर्वानुमान व चेतावनी",
    },
    detail: { en: "India Meteorological Department", hi: "भारतीय मौसम विज्ञान विभाग" },
    url: "https://mausam.imd.gov.in/",
  },
  {
    title: { en: "Agromet Advisory Services", hi: "कृषि मौसम सलाह सेवाएँ" },
    detail: { en: "District-level crop advisories (IMD)", hi: "जिला स्तरीय फसल सलाह (IMD)" },
    url: "https://mausam.imd.gov.in/responsive/servicesMetAgriculture.php",
  },
  {
    title: { en: "KALP — location-specific crop advisory", hi: "KALP — स्थान विशेष फसल सलाह" },
    detail: { en: "IMD agromet portal", hi: "IMD कृषि मौसम पोर्टल" },
    url: "https://webgis.imd.gov.in/agro",
  },
  {
    title: { en: "Kisan Call Centre", hi: "किसान कॉल सेंटर" },
    detail: { en: "Toll-free: 1800-180-1551", hi: "टोल-फ्री: 1800-180-1551" },
    url: "tel:18001801551",
  },
];

function OfficialSources({ lang }: { lang: Lang }) {
  return (
    <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
          <CloudSun className="w-5 h-5 text-sky-600" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-kc-text leading-tight">
            {tr({ en: "Official Weather Sources", hi: "आधिकारिक मौसम स्रोत" }, lang)}
          </h2>
          <p className="text-xs text-kc-muted mt-0.5">
            {tr(
              {
                en: "For official verification and district bulletins, use these public government services.",
                hi: "आधिकारिक पुष्टि और जिला बुलेटिन के लिए इन सरकारी सेवाओं का उपयोग करें।",
              },
              lang,
            )}
          </p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {OFFICIAL_SOURCES.map((s) => {
          const isPhone = s.url.startsWith("tel:");
          return (
            <a
              key={s.title.en}
              href={s.url}
              target={isPhone ? undefined : "_blank"}
              rel={isPhone ? undefined : "noopener noreferrer"}
              className="group flex items-center gap-3 p-3 rounded-xl border border-kc-border/70 hover:border-kc-green/40 hover:bg-emerald-50/40 transition"
            >
              <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                {isPhone ? (
                  <Phone className="w-4 h-4 text-kc-green" />
                ) : (
                  <ExternalLink className="w-4 h-4 text-sky-600" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-bold text-kc-text leading-snug group-hover:text-kc-green transition">
                  {tr(s.title, lang)}
                </p>
                <p className="text-[11px] text-kc-muted">{tr(s.detail, lang)}</p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-56 rounded-3xl bg-gray-200/80" />
      <div className="grid sm:grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-2xl bg-gray-200/70" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-gray-200/60" />
    </div>
  );
}

function WeatherPage() {
  const [lang, setLang] = useState<Lang>("en");
  /* Start with a stable value so SSR and first client render match; the saved
     location is applied in the mount effect below (localStorage is client-only). */
  const [selectedCity, setSelectedCity] = useState<string>("nashik");
  const [customCoords, setCustomCoords] = useState<{
    lat: number;
    lon: number;
    name: string;
    region: string;
  } | null>(null);
  const [cityQuery, setCityQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    { name: string; region: string; lat: number; lon: number }[]
  >([]);
  const [data, setData] = useState<LocationWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  /* Sync saved location on mount (SSR-safe) and follow live Settings changes.
     If the farmer already allowed GPS (or used it before), restore that exact
     location automatically instead of showing a generic city. */
  useEffect(() => {
    const apply = () => {
      const s = loadSettings();
      const next = weatherLocationId(s.location);
      setGpsStatus(null);
      setCustomCoords(null);
      setSelectedCity(next);
    };
    apply();

    (async () => {
      try {
        /* Restore last exact location first. */
        const saved = window.localStorage.getItem("kc-gps-location");
        if (saved) {
          const p = JSON.parse(saved);
          if (Number.isFinite(p.lat) && Number.isFinite(p.lon)) {
            setCustomCoords({ lat: p.lat, lon: p.lon, name: p.name, region: p.region });
            setGpsStatus(
              tr(
                {
                  en: `Your exact location: ${p.name}, ${p.region}`,
                  hi: `आपका सटीक स्थान: ${p.name}, ${p.region}`,
                },
                lang,
              ),
            );
            return;
          }
        }
        /* Auto-detect when permission was already granted — no extra tap. */
        if (navigator.permissions?.query) {
          const status = await navigator.permissions.query({
            name: "geolocation" as PermissionName,
          });
          if (status.state === "granted") void detectMyLocation(true);
        }
      } catch {
        /* permissions API unsupported — farmer can still tap Use GPS */
      }
    })();

    window.addEventListener(SETTINGS_CHANGED_EVENT, apply);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, apply);
  }, []);

  useEffect(() => {
    const q = cityQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      searchWeatherLocations(q)
        .then(setSearchResults)
        .catch(() => setSearchResults([]));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [cityQuery]);

  /* Restore the saved weather language (SSR-safe). */
  useEffect(() => {
    try {
      const s = loadSettings();
      const saved = window.localStorage.getItem("kc-weather-lang") || s.language;
      if (saved === "hi" || saved === "en") setLang(saved);
    } catch {
      /* ignore */
    }
  }, []);

  function changeLang(next: Lang) {
    setLang(next);
    try {
      window.localStorage.setItem("kc-weather-lang", next);
      /* Keep app-wide language in sync too. */
      const s = loadSettings();
      saveSettings({ ...s, language: next });
    } catch {
      /* ignore */
    }
  }

  /* Ask the browser for the farmer's exact field location. Tries GPS first;
     if the device has no GPS fix, falls back to network-based positioning so
     an approximate field location is still shown instead of a generic city. */
  function detectMyLocation(silent = false, highAccuracy = true, attempt = 1) {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      if (!silent)
        setGpsStatus(
          tr(
            {
              en: "GPS is not supported by this browser.",
              hi: "इस ब्राउज़र में GPS उपलब्ध नहीं है।",
            },
            lang,
          ),
        );
      return;
    }
    if (
      !window.isSecureContext &&
      location.hostname !== "localhost" &&
      location.hostname !== "127.0.0.1"
    ) {
      if (!silent)
        setGpsStatus(
          tr(
            {
              en: "Location needs HTTPS. Open this site over https:// to use GPS.",
              hi: "स्थान के लिए HTTPS ज़रूरी है। GPS के लिए https:// साइट खोलें।",
            },
            lang,
          ),
        );
      return;
    }
    if (!silent) {
      setGpsStatus(
        highAccuracy
          ? tr(
              {
                en: "Detecting your exact location...",
                hi: "आपकी सटीक स्थान की पहचान हो रही है...",
              },
              lang,
            )
          : tr(
              { en: "Trying network location...", hi: "नेटवर्क से स्थान पता लगा रहे हैं..." },
              lang,
            ),
      );
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy || 0);
        const place = await reverseGeocodePlace(lat, lon, lang);
        setCustomCoords({ lat, lon, name: place.name, region: place.region });
        const label =
          place.label || `${place.name}, ${place.region} · ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        setGpsStatus(
          tr(
            {
              en: `Exact location: ${label} (±${accuracy} m)${accuracy > 100 ? " — approximate, move outdoors for better GPS" : ""}`,
              hi: `सटीक स्थान: ${label} (±${accuracy} मी)${accuracy > 100 ? " — अनुमानित, बेहतर GPS के लिए बाहर जाएँ" : ""}`,
            },
            lang,
          ),
        );
        try {
          window.localStorage.setItem(
            "kc-gps-location",
            JSON.stringify({ lat, lon, name: place.name, region: place.region, label }),
          );
        } catch {
          /* storage unavailable — session-only location still works */
        }
      },
      (err) => {
        if (silent) return;
        const denied = err?.code === err?.PERMISSION_DENIED;
        if (denied) {
          setGpsStatus(
            tr(
              {
                en: "Location permission denied. Allow location in your browser, or pick a city below.",
                hi: "स्थान की अनुमति नहीं मिली। ब्राउज़र में अनुमति दें या नीचे शहर चुनें।",
              },
              lang,
            ),
          );
          return;
        }
        if (highAccuracy && attempt === 1) {
          /* No GPS fix (common on laptops) — retry with Wi-Fi/cell positioning. */
          setGpsStatus(
            tr(
              {
                en: "GPS fix unavailable — trying network location...",
                hi: "GPS सिग्नल नहीं मिला — नेटवर्क से कोशिश कर रहे हैं...",
              },
              lang,
            ),
          );
          detectMyLocation(false, false, 2);
          return;
        }
        setGpsStatus(
          tr(
            {
              en: "Location unavailable. Pick a city or search below.",
              hi: "स्थान उपलब्ध नहीं। शहर चुनें या खोजें।",
            },
            lang,
          ),
        );
      },
      {
        enableHighAccuracy: highAccuracy,
        timeout: highAccuracy ? 10000 : 15000,
        maximumAge: 30000,
      },
    );
  }

  function handleUseGps() {
    void detectMyLocation(false);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const fetched = customCoords
          ? await getWeatherByCoords(
              customCoords.lat,
              customCoords.lon,
              customCoords.name,
              customCoords.region,
            )
          : await getWeatherForLocation(weatherLocationId(selectedCity));
        if (!cancelled) setData(fetched);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Weather data unavailable");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedCity, customCoords, refreshKey]);

  const advisories = useMemo(() => (data ? deriveAdvisories(data) : []), [data]);
  const alerts = useMemo(() => (data ? deriveAlerts(data) : []), [data]);

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto pb-20 sm:pb-24 lg:pb-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-kc-text mb-2">
                {tr({ en: "Weather & Farm Advisory", hi: "मौसम और खेती सलाह" }, lang)}
              </h1>
              <p className="text-sm sm:text-base text-kc-muted">
                {tr(
                  {
                    en: "Live Visual Crossing hourly forecast, 7-day outlook, rainfall history and spraying advice.",
                    hi: "Visual Crossing से लाइव घंटेवार पूर्वानुमान, 7 दिनों का मौसम, बारिश का रिकॉर्ड और छिड़काव सलाह।",
                  },
                  lang,
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
              <Languages className="w-4 h-4 text-kc-muted" />
              <div className="flex p-1 rounded-xl bg-white border border-kc-border shadow-sm">
                {(["en", "hi"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => changeLang(l)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      lang === l
                        ? "bg-kc-green text-white shadow-sm"
                        : "text-kc-muted hover:text-kc-text"
                    }`}
                  >
                    {l === "en" ? "English" : "हिंदी"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Location bar + Search */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 pr-2 text-xs font-bold text-kc-muted">
                <MapPin className="w-4 h-4 text-kc-green" />
                {tr({ en: "Location", hi: "स्थान" }, lang)}
              </div>
              {WEATHER_LOCATION_IDS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    try {
                      window.localStorage.removeItem("kc-gps-location");
                    } catch {
                      /* ignore */
                    }
                    setCustomCoords(null);
                    setSelectedCity(loc.id);
                    setGpsStatus(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    !customCoords && selectedCity === loc.id
                      ? "bg-kc-green text-white border-kc-green shadow-sm"
                      : "bg-white text-kc-text border-kc-border hover:border-kc-green/50"
                  }`}
                >
                  {tr(loc.city, lang)}
                </button>
              ))}
              <button
                type="button"
                onClick={handleUseGps}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                  customCoords
                    ? "bg-kc-green text-white border-kc-green shadow-sm"
                    : "border-kc-green/30 bg-emerald-50 text-kc-green hover:bg-emerald-100"
                }`}
              >
                <LocateFixed className="w-3.5 h-3.5" />
                {tr({ en: "Use my location", hi: "मेरा स्थान लगाएँ" }, lang)}
              </button>
              <button
                type="button"
                onClick={() => setRefreshKey((k) => k + 1)}
                aria-label={tr({ en: "Refresh", hi: "रिफ़्रेश" }, lang)}
                className="p-2 rounded-xl border border-kc-border bg-white text-kc-muted hover:text-kc-green transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>

            <div className="relative max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={tr(
                  {
                    en: "Search any village, town or district...",
                    hi: "कोई भी गाँव, शहर या जिला खोजें...",
                  },
                  lang,
                )}
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-kc-border bg-white text-xs sm:text-sm outline-none focus:border-kc-green"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-11 bg-white border border-kc-border rounded-xl shadow-lg z-30 py-1 overflow-hidden">
                  {searchResults.map((r, i) => (
                    <button
                      key={`${r.lat}-${r.lon}-${i}`}
                      type="button"
                      onClick={() => {
                        try {
                          window.localStorage.removeItem("kc-gps-location");
                        } catch {
                          /* ignore */
                        }
                        setCustomCoords({ lat: r.lat, lon: r.lon, name: r.name, region: r.region });
                        setCityQuery("");
                        setSearchResults([]);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs hover:bg-emerald-50 transition cursor-pointer"
                    >
                      <span className="font-bold text-kc-text">{r.name}</span>{" "}
                      <span className="text-kc-muted">{r.region}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {gpsStatus && (
            <div className="flex items-center gap-2 text-xs text-kc-muted px-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{gpsStatus}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold">
                  {tr({ en: "Could not load weather data", hi: "मौसम डेटा लोड नहीं हो सका" }, lang)}
                </p>
                <p className="text-xs mt-1">
                  {error === "WEATHER_PROVIDER_RATE_LIMITED"
                    ? tr(
                        {
                          en: "The weather provider has reached its request limit. Please try again later.",
                          hi: "मौसम सेवा की अनुरोध सीमा पूरी हो गई है। कृपया बाद में फिर कोशिश करें।",
                        },
                        lang,
                      )
                    : error}
                </p>
              </div>
            </div>
          )}

          {loading || !data ? (
            <LoadingSkeleton />
          ) : (
            <>
              <WeatherHero data={data} lang={lang} />
              <p className="-mt-4 px-2 text-[11px] text-kc-muted">
                {lang === "hi" ? "मौसम डेटा स्रोत: " : "Weather data provided by "}
                <a
                  href="https://www.visualcrossing.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-kc-green"
                >
                  Visual Crossing Weather
                </a>
              </p>
              <AdvisoryTiles advisories={advisories} lang={lang} />
              <AlertsBar alerts={alerts} lang={lang} />
              <div className="grid xl:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
                <HourlyChart hourly={data.hourly} lang={lang} />
                <DailyForecast daily={data.daily} lang={lang} />
              </div>
              <FarmParams data={data} lang={lang} />
              <RainfallSummary rainfall={data.rainfall} lang={lang} />
              <OfficialSources lang={lang} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
