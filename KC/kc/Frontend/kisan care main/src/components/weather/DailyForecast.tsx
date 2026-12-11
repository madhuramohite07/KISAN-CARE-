import { useState } from "react";
import { CalendarDays, Droplets, Wind, ChevronDown, Thermometer } from "lucide-react";
import type { DailyPoint, Lang } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";
import { CONDITION_COLOR, ConditionIcon } from "./condition";

function DailyRow({
  day,
  index,
  expanded,
  onToggle,
  lang,
}: {
  day: DailyPoint;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  lang: Lang;
}) {
  const color = CONDITION_COLOR[day.condition];
  const isToday = index === 0;

  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-all ${
        isToday
          ? "border-kc-green/30 bg-emerald-50/40 shadow-sm"
          : "border-kc-border/70 bg-white hover:border-kc-border"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 text-left"
      >
        {/* Day */}
        <div className="w-[68px] sm:w-20 shrink-0">
          <p
            className={`text-sm font-extrabold leading-tight ${isToday ? "text-kc-green" : "text-kc-text"}`}
          >
            {tr(day.label, lang)}
          </p>
          <p className="text-[10px] text-kc-muted">{day.date}</p>
        </div>

        {/* Icon + condition */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <ConditionIcon condition={day.condition} className="w-6 h-6 shrink-0" />
          <div className="min-w-0 hidden sm:block">
            <p className="text-[11px] font-semibold text-kc-text truncate">
              {tr(
                {
                  en: day.condition.replace("-", " "),
                  hi:
                    day.condition === "sunny"
                      ? "धूप"
                      : day.condition === "partly-cloudy"
                        ? "आंशिक बादल"
                        : day.condition === "cloudy"
                          ? "बादल"
                          : day.condition === "light-rain"
                            ? "हल्की बारिश"
                            : day.condition === "rain"
                              ? "बारिश"
                              : "तूफ़ान",
                },
                lang,
              )}
            </p>
          </div>
        </div>

        {/* Rain chance */}
        <div className="w-[70px] sm:w-24 shrink-0">
          <div className="flex items-center gap-1 text-[11px] font-bold text-blue-600">
            <Droplets className="w-3.5 h-3.5" />
            {day.rainChance}%
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-blue-50 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${day.rainChance}%`, background: "#3b82f6" }}
            />
          </div>
        </div>

        {/* Temperatures */}
        <div className="w-[74px] sm:w-24 shrink-0 text-right">
          <span className="text-sm font-extrabold text-kc-text">{day.high}°</span>
          <span className="text-xs text-kc-muted"> / {day.low}°</span>
        </div>

        <ChevronDown
          className={`w-4 h-4 shrink-0 text-kc-muted transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded && (
        <div className="px-4 pb-3 pt-1 border-t border-kc-border/60 grid grid-cols-3 gap-2 animate-dash-1">
          <div className="rounded-xl bg-gray-50 p-2.5">
            <p className="text-[10px] text-kc-muted flex items-center gap-1">
              <Droplets className="w-3 h-3" />
              {tr({ en: "Expected rain", hi: "अनुमानित बारिश" }, lang)}
            </p>
            <p className="text-sm font-bold text-blue-700">{day.rainMm} mm</p>
          </div>
          <div className="rounded-xl bg-gray-50 p-2.5">
            <p className="text-[10px] text-kc-muted flex items-center gap-1">
              <Wind className="w-3 h-3" />
              {tr({ en: "Wind", hi: "हवा" }, lang)}
            </p>
            <p className="text-sm font-bold text-kc-text">{day.windSpeed} km/h</p>
          </div>
          <div className="rounded-xl bg-gray-50 p-2.5">
            <p className="text-[10px] text-kc-muted flex items-center gap-1">
              <Thermometer className="w-3 h-3" />
              {tr({ en: "Humidity", hi: "नमी" }, lang)}
            </p>
            <p className="text-sm font-bold text-kc-text">{day.humidity}%</p>
          </div>
          <div
            className="col-span-3 rounded-xl p-2.5 text-xs font-semibold flex items-center gap-2"
            style={{ backgroundColor: color + "18", color }}
          >
            <ConditionIcon condition={day.condition} className="w-4 h-4" />
            {tr(
              {
                en:
                  day.rainMm >= 15
                    ? "Wet field — delay fertilizer and spray."
                    : day.rainMm >= 5
                      ? "Light rain — check soil before irrigation."
                      : "Dry day — good for field operations.",
                hi:
                  day.rainMm >= 15
                    ? "गीला खेत — उर्वरक और छिड़काव रोकें।"
                    : day.rainMm >= 5
                      ? "हल्की बारिश — सिंचाई से पहले मिट्टी देखें।"
                      : "सूखा दिन — खेत के काम के लिए अच्छा।",
              },
              lang,
            )}
          </div>
        </div>
      )}
      {isToday && <div className="h-0.5" style={{ background: "#2f9e44" }} />}
    </div>
  );
}

export default function DailyForecast({ daily, lang }: { daily: DailyPoint[]; lang: Lang }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <section>
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
          <CalendarDays className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-kc-text leading-tight">
            {tr({ en: "7-Day Forecast", hi: "7 दिनों का मौसम" }, lang)}
          </h2>
          <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
            {tr(
              {
                en: "Tap a day for rainfall, wind and field tips.",
                hi: "बारिश, हवा और खेत सलाह के लिए दिन पर टैप करें।",
              },
              lang,
            )}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {daily.map((day, i) => (
          <DailyRow
            key={day.id}
            day={day}
            index={i}
            lang={lang}
            expanded={expanded === day.id}
            onToggle={() => setExpanded(expanded === day.id ? null : day.id)}
          />
        ))}
      </div>
    </section>
  );
}
