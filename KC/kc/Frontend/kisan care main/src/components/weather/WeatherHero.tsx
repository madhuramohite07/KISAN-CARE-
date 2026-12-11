import { Droplets, Wind, Sun, MapPin, Thermometer, Eye } from "lucide-react";
import type { Lang, LocationWeather } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";
import { heroGradient } from "./condition";

export default function WeatherHero({ data, lang }: { data: LocationWeather; lang: Lang }) {
  const c = data.current;
  const metrics = [
    {
      icon: Droplets,
      label: tr({ en: "Rain chance", hi: "बारिश की संभावना" }, lang),
      value: `${c.rainChance}%`,
    },
    {
      icon: Wind,
      label: tr({ en: "Wind", hi: "हवा" }, lang),
      value: `${c.windSpeed} km/h`,
    },
    {
      icon: Sun,
      label: tr({ en: "UV index", hi: "यूवी इंडेक्स" }, lang),
      value: `${c.uvIndex}`,
    },
    {
      icon: Eye,
      label: tr({ en: "Visibility", hi: "दृश्यता" }, lang),
      value: `${c.visibility} km`,
    },
  ];

  return (
    <section
      className="relative overflow-hidden rounded-3xl p-5 sm:p-7 text-white shadow-lg"
      style={{ background: heroGradient(c.condition) }}
      aria-label={tr({ en: "Current weather", hi: "वर्तमान मौसम" }, lang)}
    >
      {/* decorative blobs */}
      <div className="pointer-events-none absolute -right-16 -top-24 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute right-1/3 -bottom-28 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute left-1/4 -top-20 w-40 h-40 rounded-full bg-white/5 blur-2xl" />

      <div className="relative flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Left: location + temperature */}
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {tr(data.city, lang)}, {tr(data.region, lang)}
            </span>
          </div>

          <div className="mt-3 flex items-end gap-3">
            <span className="text-6xl sm:text-7xl font-extrabold leading-none tracking-tight">
              {c.temperature}°
            </span>
            <div className="pb-1.5">
              <div className="text-base sm:text-lg font-bold leading-tight">
                {tr(c.conditionText, lang)}
              </div>
              <div className="text-xs text-white/80 leading-tight">
                {tr({ en: "Feels like", hi: "महसूस" }, lang)}{" "}
                <span className="font-bold text-white">{c.feelsLike}°</span>
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-3 text-sm font-medium text-white/90">
            <span className="flex items-center gap-1">
              <Thermometer className="w-4 h-4" />
              {tr({ en: "High", hi: "अधिकतम" }, lang)} {c.high}° ·{" "}
              {tr({ en: "Low", hi: "न्यूनतम" }, lang)} {c.low}°
            </span>
          </div>
        </div>

        {/* Right: updated + sun times */}
        <div className="shrink-0 sm:text-right space-y-1.5 text-xs text-white/80">
          <p className="font-medium">{tr(c.updatedAt, lang)}</p>
          <p>
            {tr({ en: "Sunrise", hi: "सूर्योदय" }, lang)}{" "}
            <span className="font-bold text-white">{c.sunrise}</span> ·{" "}
            {tr({ en: "Sunset", hi: "सूर्यास्त" }, lang)}{" "}
            <span className="font-bold text-white">{c.sunset}</span>
          </p>
        </div>
      </div>

      {/* Metrics strip */}
      <div className="relative mt-5 pt-4 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <m.icon className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-white/70 truncate">{m.label}</p>
              <p className="text-sm font-bold leading-tight">{m.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
