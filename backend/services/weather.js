const LOCATION_META = {
  nashik: { lat: 20.0, lon: 73.79, cityEn: "Nashik", cityHi: "नाशिक", regionEn: "Maharashtra", regionHi: "महाराष्ट्र" },
  pune: { lat: 18.52, lon: 73.86, cityEn: "Pune", cityHi: "पुणे", regionEn: "Maharashtra", regionHi: "महाराष्ट्र" },
  lucknow: { lat: 26.85, lon: 80.95, cityEn: "Lucknow", cityHi: "लखनऊ", regionEn: "Uttar Pradesh", regionHi: "उत्तर प्रदेश" },
};

const { one, run } = require("../db");
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
const WEATHER_STALE_MAX_MS = 24 * 60 * 60 * 1000;
const PROVIDER_COOLDOWN_KEY = "__visual_crossing_cooldown__";
const inFlightWeather = new Map();
let localProviderCooldownUntil = 0;

class WeatherProviderError extends Error {
  constructor(status, retryAt = 0, message = "Weather provider is temporarily unavailable") {
    super(message);
    this.name = "WeatherProviderError";
    this.status = status;
    this.retryAt = retryAt;
  }
}

function weatherCacheKey(lat, lon) {
  // Forecast resolution is much coarser than this; rounding coalesces repeat GPS requests.
  return `forecast:visual-crossing:${Number(lat).toFixed(2)}:${Number(lon).toFixed(2)}`;
}

async function readWeatherCache(key) {
  const row = await one("SELECT payload_json, fetched_at FROM weather_cache WHERE cache_key = $1", [key]);
  if (!row) return null;
  try {
    return { payload: JSON.parse(row.payload_json), fetchedAt: Number(row.fetched_at) };
  } catch {
    return null;
  }
}

async function writeWeatherCache(key, payload, fetchedAt) {
  await run(
    `INSERT INTO weather_cache (cache_key, payload_json, fetched_at) VALUES ($1, $2, $3)
     ON CONFLICT (cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at`,
    [key, JSON.stringify(payload), fetchedAt],
  );
  if (key !== PROVIDER_COOLDOWN_KEY) {
    await run(
      "DELETE FROM weather_cache WHERE cache_key <> $1 AND cache_key <> $2 AND fetched_at < $3",
      [key, PROVIDER_COOLDOWN_KEY, Date.now() - WEATHER_STALE_MAX_MS],
    );
  }
}

async function getProviderCooldown() {
  const row = await one("SELECT payload_json FROM weather_cache WHERE cache_key = $1", [PROVIDER_COOLDOWN_KEY]);
  if (!row) return localProviderCooldownUntil;
  try {
    return Math.max(localProviderCooldownUntil, Number(JSON.parse(row.payload_json).blockedUntil) || 0);
  } catch {
    return localProviderCooldownUntil;
  }
}

async function setProviderCooldown(blockedUntil) {
  localProviderCooldownUntil = Math.max(localProviderCooldownUntil, blockedUntil);
  await writeWeatherCache(PROVIDER_COOLDOWN_KEY, { blockedUntil }, blockedUntil);
}

function freshnessLabel(fetchedAt, status) {
  const date = new Date(fetchedAt);
  const time = Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(date);
  const prefix = status === "live" ? "Updated" : status === "stale" ? "Cached forecast" : "Cached";
  const prefixHi = status === "live" ? "अपडेट" : status === "stale" ? "पुराना कैश पूर्वानुमान" : "कैश किया गया";
  return {
    en: `${prefix}${time ? ` · ${time}` : ""}`,
    hi: `${prefixHi}${time ? ` · ${time}` : ""}`,
  };
}

function withFreshness(payload, fetchedAt, status, id, cityName, regionName) {
  const result = structuredClone(payload);
  result.id = id;
  if (cityName) result.city = { en: cityName, hi: cityName };
  if (regionName) result.region = { en: regionName, hi: regionName };
  result.current.updatedAt = freshnessLabel(fetchedAt, status);
  result.weatherStatus = status;
  result.weatherFetchedAt = new Date(fetchedAt).toISOString();
  return result;
}

function retryAtFromResponse(resp, body, now) {
  const retryAfter = resp.headers?.get?.("retry-after");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    const date = Number.isFinite(seconds) ? now + Math.max(0, seconds) * 1000 : Date.parse(retryAfter);
    if (Number.isFinite(date)) return Math.min(date, now + WEATHER_STALE_MAX_MS);
  }
  if (/daily api request limit exceeded/i.test(body)) {
    const tomorrowUtc = new Date(now);
    tomorrowUtc.setUTCHours(24, 0, 0, 0);
    return tomorrowUtc.getTime();
  }
  return now + 60 * 60 * 1000;
}

const WMO_MAP = {
  0: { condition: "sunny", en: "Clear sky", hi: "साफ़ आसमान" },
  1: { condition: "partly-cloudy", en: "Mainly clear", hi: "मुख्यतः साफ़" },
  2: { condition: "partly-cloudy", en: "Partly cloudy", hi: "आंशिक बादल" },
  3: { condition: "cloudy", en: "Overcast", hi: "घने बादल" },
  45: { condition: "hazy", en: "Foggy", hi: "कोहरा" },
  48: { condition: "hazy", en: "Dense fog", hi: "घना कोहरा" },
  51: { condition: "light-rain", en: "Light drizzle", hi: "हल्की फुहार" },
  53: { condition: "light-rain", en: "Moderate drizzle", hi: "मध्यम फुहार" },
  55: { condition: "light-rain", en: "Dense drizzle", hi: "तेज़ फुहार" },
  61: { condition: "light-rain", en: "Light rain", hi: "हल्की बारिश" },
  63: { condition: "rain", en: "Moderate rain", hi: "मध्यम बारिश" },
  65: { condition: "rain", en: "Heavy rain", hi: "भारी बारिश" },
  80: { condition: "light-rain", en: "Light showers", hi: "हल्की बौछारें" },
  81: { condition: "rain", en: "Moderate showers", hi: "मध्यम बौछारें" },
  82: { condition: "rain", en: "Heavy showers", hi: "तेज़ बौछारें" },
  95: { condition: "thunderstorm", en: "Thunderstorm", hi: "आंधी-तूफ़ान" },
  96: { condition: "thunderstorm", en: "Thunderstorm with hail", hi: "ओलावृष्टि के साथ तूफ़ान" },
  99: { condition: "thunderstorm", en: "Severe thunderstorm", hi: "गंभीर तूफ़ान" },
};

function mapWmo(code) {
  return WMO_MAP[code] || { condition: "partly-cloudy", en: "Partly cloudy", hi: "आंशिक बादल" };
}

function mapVisualCrossingCondition(icon = "", description = "") {
  const value = `${icon} ${description}`.toLowerCase();
  if (value.includes("thunder") || value.includes("lightning")) return mapWmo(95);
  if (value.includes("snow") || value.includes("sleet") || value.includes("hail")) return mapWmo(3);
  if (value.includes("rain") || value.includes("shower") || value.includes("drizzle")) {
    return mapWmo(value.includes("heavy") ? 65 : 61);
  }
  if (value.includes("fog") || value.includes("mist")) return mapWmo(45);
  if (value.includes("overcast")) return mapWmo(3);
  if (value.includes("cloud")) return mapWmo(value.includes("partly") || value.includes("partial") ? 2 : 3);
  if (value.includes("clear") || value.includes("sun")) return mapWmo(0);
  return mapWmo(1);
}

function localDateInIndia(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function shiftIsoDate(isoDate, offsetDays) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function degToCompass(deg) {
  if (typeof deg !== "number") return { en: "N", hi: "उत्तर" };
  const dirsEn = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const dirsHi = ["उत्तर", "उत्तर-पूर्व", "पूर्व", "दक्षिण-पूर्व", "दक्षिण", "दक्षिण-पश्चिम", "पश्चिम", "उत्तर-पश्चिम"];
  const idx = Math.round(deg / 45) % 8;
  return { en: dirsEn[idx], hi: dirsHi[idx] };
}

function formatHourLabel(isoStr, isFirst) {
  if (isFirst) return "Now";
  const match = String(isoStr).match(/T(\d{2}):/);
  if (!match) return isoStr;
  let h = Number(match[1]);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h} ${ampm}`;
}

function formatClock(isoStr) {
  if (!isoStr) return "";
  const part = String(isoStr).split("T").pop();
  const match = part.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return isoStr;
  let h = Number(match[1]);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${match[2]} ${ampm}`;
}

const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES_HI = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDayMeta(isoDate, idxFromToday) {
  const d = new Date(`${isoDate}T00:00:00`);
  const dayDate = `${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
  if (idxFromToday === 0) return { label: { en: "Today", hi: "आज" }, date: dayDate };
  if (idxFromToday === 1) return { label: { en: "Tomorrow", hi: "कल" }, date: dayDate };
  return {
    label: { en: DAY_NAMES_EN[d.getDay()], hi: DAY_NAMES_HI[d.getDay()] },
    date: dayDate,
  };
}

async function fetchWeatherFromProvider(lat, lon, id = "custom", cityName = "", regionName = "") {
  if (!Number.isFinite(Number(lat)) || Number(lat) < -90 || Number(lat) > 90 || !Number.isFinite(Number(lon)) || Number(lon) < -180 || Number(lon) > 180) {
    throw new Error("Valid latitude and longitude are required");
  }
  const today = localDateInIndia();
  const location = encodeURIComponent(`${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`);
  const endpoint = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}`;
  const requestSection = async (startDate, endDate, include) => {
    const params = new URLSearchParams({
      unitGroup: "metric",
      include,
      source: "llms",
      appid: "kisan-care",
      contentType: "json",
    });
    const response = await fetch(`${endpoint}/${startDate}/${endDate}?${params}`, {
      headers: {
        Accept: "application/json",
        "X-VC-Source": "llms",
        "X-VC-AppId": "kisan-care",
      },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 429) {
        const retryAt = retryAtFromResponse(response, errorText, Date.now());
        try {
          await setProviderCooldown(retryAt);
        } catch (error) {
          console.warn("[weather] cooldown persistence failed", error?.code || error?.name || "Error");
          localProviderCooldownUntil = Math.max(localProviderCooldownUntil, retryAt);
        }
        throw new WeatherProviderError(response.status, retryAt, "Weather provider request limit reached");
      }
      throw new Error(`Visual Crossing error (${response.status}): ${errorText.slice(0, 160)}`);
    }
    return response.json();
  };

  // Keep each anonymous request below Visual Crossing's documented maximum query cost.
  const dailyData = await requestSection(shiftIsoDate(today, -7), shiftIsoDate(today, 6), "current,days");
  const hourlyData = await requestSection(today, shiftIsoDate(today, 1), "hours");
  const current = dailyData.currentConditions || {};
  const dailyRecords = Array.isArray(dailyData.days) ? dailyData.days : [];
  const todayIdx = Math.max(0, dailyRecords.findIndex((day) => day.datetime === today));
  const todayRecord = dailyRecords[todayIdx] || {};
  const hourlyRecords = (hourlyData.days || []).flatMap((day) =>
    (day.hours || []).map((hour) => ({ ...hour, datetime: `${day.datetime}T${hour.datetime}` })),
  );
  const currentTime = String(current.datetime || "00:00").slice(0, 5);
  let startHourIdx = hourlyRecords.findIndex((hour) => hour.datetime >= `${today}T${currentTime}`);
  if (startHourIdx < 0) startHourIdx = 0;

  const next24Hourly = hourlyRecords.slice(startHourIdx, startHourIdx + 24).map((hour, index) => ({
    time: formatHourLabel(hour.datetime, index === 0),
    temp: Math.round(hour.temp ?? current.temp ?? 0),
    rainChance: Math.round(hour.precipprob ?? 0),
    rainMm: Math.round((hour.precip ?? 0) * 10) / 10,
    condition: mapVisualCrossingCondition(hour.icon, hour.conditions).condition,
  }));

  const forecastDaily = dailyRecords.slice(todayIdx, todayIdx + 7).map((day, index) => {
    const dayDate = String(day.datetime || "");
    const dMeta = formatDayMeta(dayDate, index);
    return {
      id: dayDate,
      label: dMeta.label,
      date: dMeta.date,
      condition: mapVisualCrossingCondition(day.icon, day.conditions).condition,
      high: Math.round(day.tempmax ?? 0),
      low: Math.round(day.tempmin ?? 0),
      rainChance: Math.round(day.precipprob ?? 0),
      rainMm: Math.round((day.precip ?? 0) * 10) / 10,
      windSpeed: Math.round(day.windspeed ?? 0),
      humidity: Math.round(day.humidity ?? current.humidity ?? 0),
    };
  });

  // Earlier daily records are observed rainfall; they are never filled with forecast guesses.
  const pastSlice = dailyRecords
    .slice(Math.max(0, todayIdx - 7), todayIdx)
    .map((day) => Math.round((Number(day.precip) || 0) * 10) / 10);
  const last24h = pastSlice.length ? pastSlice[pastSlice.length - 1] : 0;
  const last48h = Math.round(pastSlice.slice(-2).reduce((a, b) => a + b, 0) * 10) / 10;
  const last7Days = Math.round(pastSlice.reduce((a, b) => a + b, 0) * 10) / 10;

  let lastRainIdx = -1;
  for (let i = pastSlice.length - 1; i >= 0; i--) {
    if (pastSlice[i] >= 0.5) {
      lastRainIdx = i;
      break;
    }
  }
  const daysAgo = lastRainIdx >= 0 ? pastSlice.length - lastRainIdx : null;
  const lastEvent =
    daysAgo === null
      ? { en: "No significant rain in last 7 days", hi: "पिछले 7 दिनों में कोई खास बारिश नहीं" }
      : daysAgo === 1
        ? { en: `${pastSlice[lastRainIdx]} mm yesterday`, hi: `कल ${pastSlice[lastRainIdx]} मिमी बारिश` }
        : { en: `${pastSlice[lastRainIdx]} mm (${daysAgo} days ago)`, hi: `${daysAgo} दिन पहले ${pastSlice[lastRainIdx]} मिमी` };

  const meta = LOCATION_META[id];
  const resolvedCityEn = cityName || meta?.cityEn || id;
  const resolvedCityHi = meta?.cityHi || cityName || id;
  const resolvedRegionEn = regionName || meta?.regionEn || "";
  const resolvedRegionHi = meta?.regionHi || regionName || "";
  const condition = mapVisualCrossingCondition(current.icon, current.conditions);
  const fetchedAt = new Date().toISOString();

  return {
    id,
    city: { en: resolvedCityEn, hi: resolvedCityHi },
    region: { en: resolvedRegionEn, hi: resolvedRegionHi },
    current: {
      temperature: Math.round(current.temp ?? 0),
      feelsLike: Math.round(current.feelslike ?? current.temp ?? 0),
      condition: condition.condition,
      conditionText: { en: condition.en, hi: condition.hi },
      high: Math.round(todayRecord.tempmax ?? current.temp ?? 0),
      low: Math.round(todayRecord.tempmin ?? current.temp ?? 0),
      rainChance: Math.round(todayRecord.precipprob ?? current.precipprob ?? 0),
      humidity: Math.round(current.humidity ?? 0),
      windSpeed: Math.round(current.windspeed ?? 0),
      windDirection: degToCompass(current.winddir),
      uvIndex: Math.round((current.uvindex ?? todayRecord.uvindex ?? 0) * 10) / 10,
      sunrise: formatClock(todayRecord.sunrise),
      sunset: formatClock(todayRecord.sunset),
      soilTemp: null,
      soilMoisture: null,
      et0: null,
      pressure: Math.round(current.pressure ?? 1012),
      visibility: Math.round(current.visibility ?? 0),
      dewPoint: Math.round(current.dew ?? 0),
      updatedAt: freshnessLabel(Date.now(), "live"),
    },
    hourly: next24Hourly,
    daily: forecastDaily,
    rainfall: {
      last24h,
      last48h,
      last7Days,
      lastEvent,
      trend: pastSlice.length ? pastSlice : [0, 0, 0, 0, 0, 0, 0],
    },
    weatherStatus: "live",
    weatherFetchedAt: fetchedAt,
    weatherSource: "Visual Crossing Weather",
  };
}

async function fetchWeatherByCoords(lat, lon, id = "custom", cityName = "", regionName = "") {
  if (!Number.isFinite(Number(lat)) || Number(lat) < -90 || Number(lat) > 90 || !Number.isFinite(Number(lon)) || Number(lon) < -180 || Number(lon) > 180) {
    throw new Error("Valid latitude and longitude are required");
  }
  const key = weatherCacheKey(lat, lon);
  if (inFlightWeather.has(key)) {
    const shared = await inFlightWeather.get(key);
    const sharedFetchedAt = Date.parse(shared.weatherFetchedAt) || Date.now();
    return withFreshness(shared, sharedFetchedAt, shared.weatherStatus || "cached", id, cityName, regionName);
  }

  const request = (async () => {
    const now = Date.now();
    let cached = null;
    try {
      cached = await readWeatherCache(key);
    } catch (error) {
      console.warn("[weather] cache read failed", error?.code || error?.name || "Error");
    }
    if (cached && now - cached.fetchedAt <= WEATHER_CACHE_TTL_MS) {
      return withFreshness(cached.payload, cached.fetchedAt, "cached", id, cityName, regionName);
    }

    let cooldownUntil = localProviderCooldownUntil;
    try {
      cooldownUntil = Math.max(cooldownUntil, await getProviderCooldown());
    } catch (error) {
      console.warn("[weather] cooldown read failed", error?.code || error?.name || "Error");
    }
    if (cooldownUntil > now) {
      if (cached && now - cached.fetchedAt <= WEATHER_STALE_MAX_MS) {
        return withFreshness(cached.payload, cached.fetchedAt, "stale", id, cityName, regionName);
      }
      throw new WeatherProviderError(429, cooldownUntil);
    }

    try {
      const payload = await fetchWeatherFromProvider(lat, lon, id, cityName, regionName);
      const fetchedAt = Date.now();
      try {
        await writeWeatherCache(key, payload, fetchedAt);
      } catch (error) {
        console.warn("[weather] cache persistence failed", error?.code || error?.name || "Error");
      }
      return withFreshness(payload, fetchedAt, "live", id, cityName, regionName);
    } catch (error) {
      if (cached && Date.now() - cached.fetchedAt <= WEATHER_STALE_MAX_MS) {
        return withFreshness(cached.payload, cached.fetchedAt, "stale", id, cityName, regionName);
      }
      throw error;
    }
  })();

  inFlightWeather.set(key, request);
  try {
    return await request;
  } finally {
    inFlightWeather.delete(key);
  }
}

async function fetchWeatherForLocationId(locationId) {
  const key = (locationId || "nashik").toLowerCase();
  const meta = LOCATION_META[key] || LOCATION_META.nashik;
  return fetchWeatherByCoords(meta.lat, meta.lon, key in LOCATION_META ? key : "nashik");
}

/* Turn GPS coordinates into a real place name (village/town, district, state).
   Free, keyless BigDataCloud reverse geocoder — no API key required. */
async function reverseGeocode(lat, lon) {
  const cleanLat = Number(lat);
  const cleanLon = Number(lon);
  if (!Number.isFinite(cleanLat) || !Number.isFinite(cleanLon)) {
    throw new Error("Valid latitude and longitude are required");
  }
  const fetchPlace = async (lang) => {
    try {
      const url =
        `https://api.bigdatacloud.net/data/reverse-geocode-client` +
        `?latitude=${encodeURIComponent(cleanLat)}&longitude=${encodeURIComponent(cleanLon)}` +
        `&localityLanguage=${encodeURIComponent(lang)}`;
      const r = await fetch(url);
      if (!r.ok) return null;
      return await r.json();
    } catch {
      return null;
    }
  };
  const [en, hi] = await Promise.all([fetchPlace("en"), fetchPlace("hi")]);
  /* Prefer the most specific settlement name available. */
  const locality = (p) =>
    p?.locality || p?.city || p?.principalSubdivision || p?.continent || "My Location";
  const region = (p) => {
    const parts = [
      p?.district || p?.principalSubdivision,
      p?.principalSubdivision && p?.district ? "" : p?.country,
    ].filter(Boolean);
    return parts.join(", ") || `${cleanLat.toFixed(3)}, ${cleanLon.toFixed(3)}`;
  };
  const coords = `${cleanLat.toFixed(4)}, ${cleanLon.toFixed(4)}`;
  const full = (p) => `${locality(p)}, ${region(p)} · ${coords}`;

  return {
    lat: cleanLat,
    lon: cleanLon,
    name: { en: locality(en), hi: hi ? locality(hi) : locality(en) },
    region: { en: region(en), hi: hi ? region(hi) : region(en) },
    full: { en: full(en), hi: hi ? full(hi) : full(en) },
    coords,
    accuracy: "gps",
  };
}

async function searchLocations(query) {
  const q = (query || "").trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`;
  const resp = await fetch(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data.results || [])
    .filter((r) => !r.country_code || r.country_code === "IN" || q.length > 3)
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      region: [r.admin1, r.country].filter(Boolean).join(", "),
      lat: r.latitude,
      lon: r.longitude,
    }));
}

module.exports = {
  LOCATION_META,
  fetchWeatherByCoords,
  fetchWeatherForLocationId,
  WeatherProviderError,
  searchLocations,
  reverseGeocode,
};
