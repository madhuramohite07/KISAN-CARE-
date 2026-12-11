import { Sprout, Droplets, Waves, Sun, Thermometer, Gauge, Wind, Sunrise } from "lucide-react";
import type { Lang, LocalizedText, LocationWeather } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";

const L = (en: string, hi: string): LocalizedText => ({ en, hi });

export default function FarmParams({ data, lang }: { data: LocationWeather; lang: Lang }) {
  const c = data.current;
  const params = [
    {
      icon: Sprout,
      label: L("Soil temperature", "मिट्टी का तापमान"),
      value: c.soilTemp == null ? tr(L("Unavailable", "उपलब्ध नहीं"), lang) : `${c.soilTemp}°C`,
      hint:
        c.soilTemp == null
          ? L("Not supplied by this weather source", "इस मौसम स्रोत में उपलब्ध नहीं")
          : L("At 0–10 cm root zone", "0–10 सेमी जड़ क्षेत्र"),
      color: "#16a34a",
      bg: "#f0fdf4",
    },
    {
      icon: Droplets,
      label: L("Soil moisture", "मिट्टी की नमी"),
      value:
        c.soilMoisture == null ? tr(L("Unavailable", "उपलब्ध नहीं"), lang) : `${c.soilMoisture}%`,
      hint:
        c.soilMoisture == null
          ? L("Not supplied by this weather source", "इस मौसम स्रोत में उपलब्ध नहीं")
          : L("Root-zone availability", "जड़ क्षेत्र में पानी"),
      color: "#2563eb",
      bg: "#eff6ff",
    },
    {
      icon: Waves,
      label: L("Water need (ET₀)", "पानी की ज़रूरत"),
      value: c.et0 == null ? tr(L("Unavailable", "उपलब्ध नहीं"), lang) : `${c.et0} mm`,
      hint:
        c.et0 == null
          ? L("Not supplied by this weather source", "इस मौसम स्रोत में उपलब्ध नहीं")
          : L("Reference evapotranspiration", "संदर्भ वाष्पीकरण"),
      color: "#0891b2",
      bg: "#ecfeff",
    },
    {
      icon: Sun,
      label: L("UV index", "यूवी इंडेक्स"),
      value: `${c.uvIndex}`,
      hint:
        c.uvIndex >= 7
          ? L("Very high — protect skin", "बहुत ज़्यादा — सावधान")
          : L("Moderate range", "मध्यम स्तर"),
      color: "#d97706",
      bg: "#fffbeb",
    },
    {
      icon: Thermometer,
      label: L("Dew point", "ओस बिंदु"),
      value: `${c.dewPoint}°C`,
      hint: L("High = muggy, disease risk", "ज़्यादा = चिपचिपा, रोग जोखिम"),
      color: "#7c3aed",
      bg: "#f5f3ff",
    },
    {
      icon: Gauge,
      label: L("Pressure", "वायुदाब"),
      value: `${c.pressure}`,
      hint: L("hPa · falling = unsettled", "hPa · गिरना = अस्थिर मौसम"),
      color: "#475569",
      bg: "#f8fafc",
    },
    {
      icon: Wind,
      label: L("Wind direction", "हवा की दिशा"),
      value: tr(c.windDirection, lang),
      hint: L(`${c.windSpeed} km/h current speed`, `अभी ${c.windSpeed} किमी/घंटा`),
      color: "#0f766e",
      bg: "#f0fdfa",
    },
    {
      icon: Sunrise,
      label: L("Daylight", "दिन की रोशनी"),
      value: `${c.sunrise} – ${c.sunset}`,
      hint: L("Sunrise to sunset", "सूर्योदय से सूर्यास्त"),
      color: "#ea580c",
      bg: "#fff7ed",
    },
  ];

  return (
    <section>
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
          <Sprout className="w-5 h-5 text-kc-green" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-kc-text leading-tight">
            {tr({ en: "Farm Parameters", hi: "खेत के मापदंड" }, lang)}
          </h2>
          <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
            {tr(
              {
                en: "Field-level numbers that matter for crops.",
                hi: "फसल के लिए ज़रूरी खेत-स्तरीय आँकड़े।",
              },
              lang,
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {params.map((p) => (
          <div
            key={p.label.en}
            className="rounded-2xl border border-kc-border/70 p-3.5 sm:p-4 transition-transform hover:-translate-y-0.5"
            style={{ backgroundColor: p.bg }}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/80 flex items-center justify-center shrink-0">
                <p.icon className="w-4 h-4" style={{ color: p.color }} />
              </div>
              <p className="text-[11px] font-bold text-kc-muted leading-tight">
                {tr(p.label, lang)}
              </p>
            </div>
            <p
              className="mt-2.5 text-lg sm:text-xl font-extrabold leading-none"
              style={{ color: p.color }}
            >
              {p.value}
            </p>
            <p className="mt-1.5 text-[10px] text-kc-muted leading-tight">{tr(p.hint, lang)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
