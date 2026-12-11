import type { FarmAdvisory, LocationWeather, LocalizedText, WeatherAlert } from "./weatherTypes";
import { localizeHour } from "./weatherTypes";

/* ═══════════════════════════════════
   FARM ADVISORY RULE ENGINE
   Turns raw forecast numbers into simple,
   actionable "what should I do today?" cards.
   Thresholds follow common agromet practice
   (IMD/KALP style), kept clearly informational.
   ═══════════════════════════════════ */

const L = (en: string, hi: string): LocalizedText => ({ en, hi });
const round1 = (n: number) => Math.round(n * 10) / 10;
const max = (values: number[]) => (values.length ? Math.max(...values) : 0);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function bestSprayWindow(data: LocationWeather): LocalizedText {
  const hours = data.hourly.slice(0, 16);
  let bestIndex = -1;
  let bestScore = Number.POSITIVE_INFINITY;
  /* Only suggest daylight hours (6 AM – 6 PM) — farmers do not spray at night. */
  for (let i = 0; i < hours.length - 1; i++) {
    const hourNow = (14 + i) % 24;
    const hourNext = (15 + i) % 24;
    if (hourNow < 6 || hourNow > 18 || hourNext > 18) continue;
    const score =
      (hours[i]!.rainChance + hours[i + 1]!.rainChance) / 2 +
      (hours[i]!.rainMm + hours[i + 1]!.rainMm) * 5;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  if (bestIndex < 0) {
    return L("No good window today", "आज कोई अच्छा समय नहीं");
  }
  const from = hours[bestIndex]!.time;
  const to = hours[Math.min(bestIndex + 2, hours.length - 1)]!.time;
  return L(
    `Best window: ${from} – ${to}`,
    `सबसे अच्छा समय: ${localizeHour(from, "hi")} – ${localizeHour(to, "hi")}`,
  );
}

export function deriveAdvisories(data: LocationWeather): FarmAdvisory[] {
  const c = data.current;
  const next6 = data.hourly.slice(0, 6);
  const next12 = data.hourly.slice(0, 12);
  const rain6 = max(next6.map((h) => h.rainChance));
  /* Daily total is the API-level 24h figure — keep advisory consistent
     with the 7-day forecast card instead of summing hourly intensities. */
  const rain24 = round1(data.daily[0]?.rainMm ?? sum(data.hourly.map((h) => h.rainMm)));
  const maxWind = max(next12.map((h) => (h.rainChance > 50 ? c.windSpeed + 6 : c.windSpeed)));
  const maxTemp = max(data.daily.map((d) => d.high));

  /* 1. Spraying window */
  const sprayStatus =
    rain6 >= 60 || maxWind >= 30 || c.humidity >= 90
      ? "avoid"
      : rain6 >= 35 || maxWind >= 22 || c.humidity >= 80
        ? "caution"
        : "good";
  const spraying: FarmAdvisory = {
    kind: "spray",
    status: sprayStatus,
    title: L("Pesticide / spray", "दवा छिड़काव"),
    headline:
      sprayStatus === "good"
        ? L("Safe to spray", "छिड़काव कर सकते हैं")
        : sprayStatus === "caution"
          ? L("Spray only in dry hours", "सूखे समय ही छिड़काव करें")
          : L("Postpone spraying", "छिड़काव टालें"),
    detail:
      sprayStatus === "good"
        ? L(
            `Low rain chance and calm wind next 6 hours. Spray after dew dries.`,
            "अगले 6 घंटों में बारिश की संभावना कम और हवा शांत है। ओस सूखने के बाद छिड़काव करें।",
          )
        : L(
            `Rain chance ${rain6}% and wind ${c.windSpeed} km/h — spray may wash off or drift.`,
            `बारिश की संभावना ${rain6}% और हवा ${c.windSpeed} किमी/घंटा — दवा बह सकती है या हवा से उड़ सकती है।`,
          ),
    bestTime: bestSprayWindow(data),
  };

  /* 2. Irrigation */
  const irrigationStatus = rain24 >= 10 ? "avoid" : rain24 >= 4 ? "caution" : "good";
  const irrigation: FarmAdvisory = {
    kind: "irrigation",
    status: irrigationStatus,
    title: L("Irrigation", "सिंचाई"),
    headline:
      irrigationStatus === "good"
        ? L("Irrigate today", "आज सिंचाई करें")
        : irrigationStatus === "caution"
          ? L("Wait a day", "एक दिन रोज़गार रखें")
          : L("Skip irrigation", "सिंचाई रोकें"),
    detail:
      irrigationStatus === "good"
        ? L(
            c.soilMoisture == null
              ? `Only ${rain24} mm rain expected in 24 hours. Check soil before irrigating.`
              : `Only ${rain24} mm rain expected in 24 hours. Soil moisture is ${c.soilMoisture}%.`,
            c.soilMoisture == null
              ? `अगले 24 घंटों में सिर्फ़ ${rain24} मिमी बारिश है। सिंचाई से पहले मिट्टी जाँचें।`
              : `अगले 24 घंटों में सिर्फ़ ${rain24} मिमी बारिश है। मिट्टी की नमी ${c.soilMoisture}% है।`,
          )
        : L(
            `${rain24} mm rain expected in 24 hours — avoid extra watering and waterlogging.`,
            `अगले 24 घंटों में ${rain24} मिमी बारिश है — अतिरिक्त पानी और जलभराव से बचें।`,
          ),
  };

  /* 3. Field work */
  const fieldStatus =
    maxTemp >= 38 || c.rainChance >= 70
      ? "avoid"
      : maxTemp >= 34 || c.rainChance >= 50
        ? "caution"
        : "good";
  const fieldwork: FarmAdvisory = {
    kind: "fieldwork",
    status: fieldStatus,
    title: L("Field work", "खेत का काम"),
    headline:
      fieldStatus === "good"
        ? L("Most of the day suitable", "दिन का अधिकतर समय ठीक")
        : fieldStatus === "caution"
          ? L("Avoid afternoon 12–3 PM", "दोपहर 12–3 बजे से बचें")
          : L("Only early morning / evening", "केवल सुबह या शाम"),
    detail:
      fieldStatus === "good"
        ? L(
            `Comfortable temperature ${c.temperature}°C with manageable humidity.`,
            `तापमान ${c.temperature}°C और नमी नियंत्रण में है, काम के लिए अनुकूल।`,
          )
        : L(
            `Peak heat ${maxTemp}°C and ${c.rainChance}% rain chance — plan work for cooler hours.`,
            `अधिकतम तापमान ${maxTemp}°C और बारिश ${c.rainChance}% — ठंडे समय में काम प्लान करें।`,
          ),
  };

  /* 4. Disease risk */
  const diseaseStatus =
    c.humidity >= 80 && c.temperature >= 20 && c.temperature <= 32
      ? "avoid"
      : c.humidity >= 70
        ? "caution"
        : "good";
  const disease: FarmAdvisory = {
    kind: "disease",
    status: diseaseStatus,
    title: L("Fungal disease risk", "फफूंदी रोग जोखिम"),
    headline:
      diseaseStatus === "avoid"
        ? L("High risk", "ज़्यादा जोखिम")
        : diseaseStatus === "caution"
          ? L("Moderate risk", "मध्यम जोखिम")
          : L("Low risk", "कम जोखिम"),
    detail:
      diseaseStatus === "good"
        ? L(
            `Humidity ${c.humidity}% — conditions are less favourable for fungal growth.`,
            `नमी ${c.humidity}% — फफूंदी के लिए हालात कम अनुकूल हैं।`,
          )
        : L(
            `Humidity ${c.humidity}% with ${c.temperature}°C warmth favours leaf spots and blight. Check crops regularly.`,
            `नमी ${c.humidity}% और ${c.temperature}°C तापमान पत्ती धब्बे/झुलसा के लिए अनुकूल है। फसल नियमित देखें।`,
          ),
  };

  return [spraying, irrigation, fieldwork, disease];
}

export function deriveAlerts(data: LocationWeather): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  const c = data.current;
  const maxRainDay = [...data.daily].sort((a, b) => b.rainMm - a.rainMm)[0];
  const maxHeatDay = [...data.daily].sort((a, b) => b.high - a.high)[0];
  const minColdDay = [...data.daily].sort((a, b) => a.low - b.low)[0];
  const maxWindDay = [...data.daily].sort((a, b) => b.windSpeed - a.windSpeed)[0];
  const hasStorm = data.daily.some((d) => d.condition === "thunderstorm");

  if (maxRainDay && maxRainDay.rainMm >= 20) {
    alerts.push({
      id: "heavy-rain",
      kind: "rain",
      severity: "critical",
      title: L("Heavy rainfall expected", "भारी बारिश संभावित"),
      period: L(
        `${maxRainDay.label.en} · ${maxRainDay.rainMm} mm`,
        `${maxRainDay.label.hi} · ${maxRainDay.rainMm} मिमी`,
      ),
      description: L(
        `Around ${maxRainDay.rainMm} mm rain is forecast. Fields may get waterlogged.`,
        `लगभग ${maxRainDay.rainMm} मिमी बारिश की संभावना है। खेतों में जलभराव हो सकता है।`,
      ),
      action: L(
        "Clear drainage channels. Delay fertilizer and spraying until soil dries.",
        "निकासी नाली साफ़ करें। मिट्टी सूखने तक उर्वरक और छिड़काव रोकें।",
      ),
    });
  }

  if (hasStorm) {
    alerts.push({
      id: "lightning",
      kind: "lightning",
      severity: "critical",
      title: L("Thunderstorm & lightning", "तूफ़ान और बिजली"),
      period: L("In the coming days", "आने वाले दिनों में"),
      description: L(
        "Thunderstorms are expected. Open fields and tall trees are unsafe during lightning.",
        "तूफ़ान की संभावना है। बिजली के दौरान खुले खेत और ऊंचे पेड़ असुरक्षित हैं।",
      ),
      action: L(
        "Stop field work at the first thunder. Move to a safe sheltered place.",
        "गर्जना शुरू ही जमीन का काम रोकें और सुरक्षित आश्रय में जाएँ।",
      ),
    });
  }

  if (maxHeatDay && maxHeatDay.high >= 40) {
    alerts.push({
      id: "heat",
      kind: "heat",
      severity: maxHeatDay.high >= 43 ? "critical" : "warning",
      title: L("Heat wave", "गर्मी की लहर"),
      period: L(
        `${maxHeatDay.label.en} · ${maxHeatDay.high}°C`,
        `${maxHeatDay.label.hi} · ${maxHeatDay.high}°C`,
      ),
      description: L(
        `Maximum temperature may reach ${maxHeatDay.high}°C. Heat stress can affect flowering and grain filling.`,
        `अधिकतम तापमान ${maxHeatDay.high}°C तक पहुँच सकता है। गर्मी फूल और दाने भरने पर असर करती है।`,
      ),
      action: L(
        "Avoid 12–3 PM work. Irrigate sensitive crops in the evening and protect seedlings.",
        "12–3 बजे काम न करें। संवेदनशील फसल को शाम को पानी दें और पौधों को बचाएँ।",
      ),
    });
  }

  if (maxWindDay && maxWindDay.windSpeed >= 35) {
    alerts.push({
      id: "wind",
      kind: "wind",
      severity: "warning",
      title: L("Strong winds", "तेज़ हवा"),
      period: L(
        `${maxWindDay.label.en} · ${maxWindDay.windSpeed} km/h`,
        `${maxWindDay.label.hi} · ${maxWindDay.windSpeed} किमी/घंटा`,
      ),
      description: L(
        `Gusty winds up to ${maxWindDay.windSpeed} km/h are expected.`,
        `${maxWindDay.windSpeed} किमी/घंटा तक तेज़ हवा चलने की संभावना है।`,
      ),
      action: L(
        "Avoid spraying. Support tall crops and secure nets or polythene sheds.",
        "छिड़काव न करें। ऊँची फसलों को सहारा दें और जाल/पॉलीथिन मज़बूत करें।",
      ),
    });
  }

  if (minColdDay && minColdDay.low <= 8) {
    alerts.push({
      id: "frost",
      kind: "frost",
      severity: "critical",
      title: L("Frost risk", "पाले का खतरा"),
      period: L(
        `${minColdDay.label.en} · ${minColdDay.low}°C`,
        `${minColdDay.label.hi} · ${minColdDay.low}°C`,
      ),
      description: L(
        `Night temperature may fall to ${minColdDay.low}°C. Young seedlings are vulnerable.`,
        `रात का तापमान ${minColdDay.low}°C तक गिर सकता है। छोटे पौधों को नुकसान हो सकता है।`,
      ),
      action: L(
        "Cover seedlings overnight, avoid late irrigation and delay sowing if needed.",
        "रात भर पौधों को ढकें, देर शाम सिंचाई न करें और ज़रूरत हो तो बुवाई टालें।",
      ),
    });
  }

  if (c.humidity >= 85 && c.temperature >= 20 && c.temperature <= 32) {
    alerts.push({
      id: "disease",
      kind: "disease",
      severity: "warning",
      title: L("High humidity — disease watch", "ज़्यादा नमी — रोग निगरानी"),
      period: L("Today & next 2 days", "आज और अगले 2 दिन"),
      description: L(
        `Humidity ${c.humidity}% with ${c.temperature}°C creates favourable conditions for fungal diseases.`,
        `${c.humidity}% नमी और ${c.temperature}°C तापमान फफूंदी रोगों के लिए अनुकूल है।`,
      ),
      action: L(
        "Inspect leaves in the morning. Remove infected leaves and avoid overhead watering.",
        "सुबह पत्तियाँ देखें। संक्रमित पत्तियाँ हटाएँ और ऊपर से पानी न डालें।",
      ),
    });
  }

  const rank: Record<WeatherAlert["severity"], number> = {
    critical: 0,
    warning: 1,
    info: 2,
  };
  return alerts.sort((a, b) => rank[a.severity] - rank[b.severity]);
}
