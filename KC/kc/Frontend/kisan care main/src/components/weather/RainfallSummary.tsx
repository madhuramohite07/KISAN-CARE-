import { CloudRain, CalendarClock, Info } from "lucide-react";
import type { Lang, RainfallSummaryData } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";

function Sparkline({ values }: { values: number[] }) {
  const W = 260;
  const H = 70;
  const max = Math.max(...values, 1);
  const step = W / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => [i * step, H - 8 - (v / max) * (H - 22)] as [number, number]);
  const line = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" ");
  const area = `${line} L ${W} ${H} L 0 ${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-[70px]"
      role="img"
      aria-label="7 day rainfall trend"
    >
      <defs>
        <linearGradient id="kc-rain-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" y1={H * f} x2={W} y2={H * f} stroke="#e5e7eb" strokeDasharray="3 4" />
      ))}
      <path d={area} fill="url(#kc-rain-area)" />
      <path
        d={line}
        fill="none"
        stroke="#2563eb"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="3" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
      ))}
    </svg>
  );
}

export default function RainfallSummary({
  rainfall,
  lang,
}: {
  rainfall: RainfallSummaryData;
  lang: Lang;
}) {
  const totals = [
    { key: "24h", label: L("Last 24h", "पिछले 24 घंटे"), value: rainfall.last24h },
    { key: "48h", label: L("Last 48h", "पिछले 48 घंटे"), value: rainfall.last48h },
    { key: "7d", label: L("Last 7 days", "पिछले 7 दिन"), value: rainfall.last7Days },
  ];

  return (
    <section className="bg-white rounded-2xl border border-kc-border shadow-sm p-4 sm:p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
          <CloudRain className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-kc-text leading-tight">
            {tr({ en: "Rainfall Summary", hi: "बारिश का हिसाब" }, lang)}
          </h2>
          <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
            {tr(
              {
                en: "How much rain actually fell in your field.",
                hi: "आपके खेत में कितनी बारिश हुई।",
              },
              lang,
            )}
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-[1fr_1.1fr] gap-4">
        <div className="grid grid-cols-3 gap-2">
          {totals.map((t) => (
            <div key={t.key} className="rounded-xl bg-blue-50/70 p-3 text-center">
              <p className="text-[10px] font-bold text-blue-700/80 leading-tight">
                {tr(t.label, lang)}
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-blue-700 mt-1">
                {t.value}
                <span className="text-xs font-bold ml-0.5">mm</span>
              </p>
            </div>
          ))}
          <div className="col-span-3 flex items-start gap-2 rounded-xl bg-gray-50 p-3">
            <CalendarClock className="w-4 h-4 shrink-0 mt-0.5 text-kc-muted" />
            <p className="text-xs text-kc-muted">
              <span className="font-bold text-kc-text">
                {tr({ en: "Last rain: ", hi: "आख़िरी बारिश: " }, lang)}
              </span>
              {tr(rainfall.lastEvent, lang)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-kc-border/70 p-3">
          <p className="text-[11px] font-bold text-kc-muted mb-1">
            {tr({ en: "7-day rainfall trend", hi: "7 दिनों का बारिश रुझान" }, lang)}
          </p>
          <Sparkline values={rainfall.trend} />
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-100">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
          {tr(
            {
              en: "Rain totals are estimates from forecast models. Confirm with your local rain gauge before irrigation decisions.",
              hi: "बारिश के आँकड़े मॉडल अनुमान हैं। सिंचाई के निर्णय से पहले स्थानीय रेन गेज से पुष्टि करें।",
            },
            lang,
          )}
        </p>
      </div>
    </section>
  );
}

/* local helper kept here so data files stay API-shape clean */
function L(en: string, hi: string) {
  return { en, hi };
}
