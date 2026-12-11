import {
  CloudRain,
  Thermometer,
  Wind,
  Snowflake,
  Bug,
  CloudLightning,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import type { AlertKind, AlertSeverity, Lang, WeatherAlert } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";

const SEVERITY_STYLE: Record<
  AlertSeverity,
  {
    icon: string;
    bg: string;
    border: string;
    badge: string;
    badgeText: string;
    label: { en: string; hi: string };
  }
> = {
  critical: {
    icon: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    badge: "#fee2e2",
    badgeText: "#b91c1c",
    label: { en: "HIGH PRIORITY", hi: "ज़रूरी" },
  },
  warning: {
    icon: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    badge: "#fef3c7",
    badgeText: "#b45309",
    label: { en: "WATCH", hi: "निगरानी" },
  },
  info: {
    icon: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    badge: "#dbeafe",
    badgeText: "#1d4ed8",
    label: { en: "INFO", hi: "जानकारी" },
  },
};

const ALERT_ICON: Record<AlertKind, React.ElementType> = {
  rain: CloudRain,
  heat: Thermometer,
  wind: Wind,
  frost: Snowflake,
  disease: Bug,
  lightning: CloudLightning,
};

export default function AlertsBar({ alerts, lang }: { alerts: WeatherAlert[]; lang: Lang }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5 text-kc-red" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-kc-text leading-tight">
              {tr({ en: "Active Weather Alerts", hi: "सक्रिय मौसम चेतावनी" }, lang)}
            </h2>
            <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
              {tr(
                {
                  en: "Priority-wise warnings for your location. Take action early.",
                  hi: "आपके इलाके के लिए प्राथमिकता अनुसार चेतावनी। समय से कदम उठाएँ।",
                },
                lang,
              )}
            </p>
          </div>
        </div>
        <span className="shrink-0 px-3 py-1.5 rounded-full bg-red-50 border border-red-100 text-xs font-extrabold text-red-700">
          {alerts.length} {tr({ en: "active", hi: "सक्रिय" }, lang)}
        </span>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => {
          const style = SEVERITY_STYLE[alert.severity];
          const Icon = ALERT_ICON[alert.kind];
          return (
            <article
              key={alert.id}
              className="rounded-2xl border p-4 sm:p-5"
              style={{ backgroundColor: style.bg, borderColor: style.border }}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: style.badge }}
                >
                  <Icon className="w-5 h-5" style={{ color: style.icon }} />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-kc-text">
                      {tr(alert.title, lang)}
                    </h3>
                    <span
                      className="px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide"
                      style={{ backgroundColor: style.badge, color: style.badgeText }}
                    >
                      {tr(style.label, lang)}
                    </span>
                    <span className="text-[11px] font-bold" style={{ color: style.badgeText }}>
                      {tr(alert.period, lang)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-kc-muted leading-relaxed">
                    {tr(alert.description, lang)}
                  </p>

                  <div
                    className="flex items-start gap-2 p-3 rounded-xl bg-white/80 border text-xs sm:text-sm"
                    style={{ borderColor: style.border }}
                  >
                    <ArrowRight className="w-4 h-4 shrink-0 mt-0.5" style={{ color: style.icon }} />
                    <div>
                      <span className="font-bold" style={{ color: style.badgeText }}>
                        {tr({ en: "What to do: ", hi: "क्या करें: " }, lang)}
                      </span>
                      <span className="text-kc-text">{tr(alert.action, lang)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
