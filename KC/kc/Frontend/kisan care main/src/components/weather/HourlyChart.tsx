import { useState } from "react";
import { CloudDrizzle, TrendingUp } from "lucide-react";
import type { HourlyPoint, Lang } from "@/lib/weatherTypes";
import { localizeHour, tr } from "@/lib/weatherTypes";

const W = 960;
const H = 220;
const PAD_L = 38;
const PAD_R = 18;
const PAD_T = 26;
const PAD_B = 44;
const PLOT_BOTTOM = H - PAD_B;
const PLOT_H = PLOT_BOTTOM - PAD_T;
const BAR_MAX = 72;

function smoothPath(points: [number, number][]): string {
  if (!points.length) return "";
  let d = `M ${points[0]![0]} ${points[0]![1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(i + 2, points.length - 1)]!;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export default function HourlyChart({ hourly, lang }: { hourly: HourlyPoint[]; lang: Lang }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const temps = hourly.map((h) => h.temp);
  const tMin = Math.floor(Math.min(...temps) - 2);
  const tMax = Math.ceil(Math.max(...temps) + 2);
  const range = Math.max(tMax - tMin, 1);
  const step = (W - PAD_L - PAD_R) / Math.max(hourly.length - 1, 1);
  const x = (i: number) => PAD_L + i * step;
  const y = (t: number) => PAD_T + ((tMax - t) / range) * PLOT_H;

  const points: [number, number][] = hourly.map((h, i) => [x(i), y(h.temp)]);
  const linePath = smoothPath(points);
  const areaPath = `${linePath} L ${x(hourly.length - 1)} ${PLOT_BOTTOM} L ${x(0)} ${PLOT_BOTTOM} Z`;
  const gridTemps = [tMin, Math.round((tMin + tMax) / 2), tMax];

  const active = hovered === null ? null : hourly[hovered];

  return (
    <section className="bg-white rounded-2xl border border-kc-border shadow-sm p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-kc-text leading-tight">
              {tr({ en: "Next 24 Hours", hi: "अगले 24 घंटे" }, lang)}
            </h2>
            <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
              {tr(
                { en: "Temperature line · rain chance bars", hi: "तापमान रेखा · बारिश की संभावना" },
                lang,
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-kc-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-1 rounded-full" style={{ background: "#f97316" }} />
            {tr({ en: "Temp °C", hi: "तापमान °C" }, lang)}
          </span>
          <span className="flex items-center gap-1.5">
            <CloudDrizzle className="w-3.5 h-3.5 text-blue-500" />
            {tr({ en: "Rain %", hi: "बारिश %" }, lang)}
          </span>
        </div>
      </div>

      {/* Live readout */}
      <div className="flex items-center gap-3 mb-1 text-xs">
        <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 font-bold">
          {active
            ? `${localizeHour(active.time, lang)} · ${active.temp}°C · ${active.rainChance}%`
            : tr(
                { en: "Hover or tap the chart for details", hi: "विवरण के लिए चार्ट पर टैप करें" },
                lang,
              )}
        </span>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[740px] h-auto block"
          role="img"
          aria-label={tr(
            {
              en: "24 hour temperature and rain chance chart",
              hi: "24 घंटे तापमान और बारिश चार्ट",
            },
            lang,
          )}
        >
          <defs>
            <linearGradient id="kc-temp-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="kc-temp-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>

          {/* rain bars */}
          {hourly.map((h, i) => {
            const barH = (h.rainChance / 100) * BAR_MAX;
            return (
              <rect
                key={`bar-${i}`}
                x={x(i) - 7}
                y={PLOT_BOTTOM - barH}
                width={14}
                height={barH}
                rx={5}
                fill={hovered === i ? "#2563eb" : "#60a5fa"}
                opacity={hovered === null || hovered === i ? 0.75 : 0.3}
              />
            );
          })}

          {/* grid lines + temp labels */}
          {gridTemps.map((t) => (
            <g key={`grid-${t}`}>
              <line
                x1={PAD_L}
                y1={y(t)}
                x2={W - PAD_R}
                y2={y(t)}
                stroke="#e5e7eb"
                strokeDasharray="4 5"
              />
              <text
                x={PAD_L - 8}
                y={y(t) + 4}
                textAnchor="end"
                fontSize="11"
                fill="#9ca3af"
                fontWeight="600"
              >
                {t}°
              </text>
            </g>
          ))}

          {/* "Now" marker */}
          <line
            x1={x(0)}
            y1={PAD_T - 8}
            x2={x(0)}
            y2={PLOT_BOTTOM}
            stroke="#2f9e44"
            strokeWidth="1.5"
            strokeDasharray="3 4"
          />
          <text
            x={x(0)}
            y={PAD_T - 12}
            textAnchor="middle"
            fontSize="10"
            fill="#2f9e44"
            fontWeight="800"
          >
            {tr({ en: "NOW", hi: "अभी" }, lang)}
          </text>

          {/* temperature area + line */}
          <path d={areaPath} fill="url(#kc-temp-area)" />
          <path
            d={linePath}
            fill="none"
            stroke="url(#kc-temp-line)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* point dots + x labels */}
          {hourly.map((h, i) => (
            <g key={`point-${i}`}>
              <circle
                cx={x(i)}
                cy={y(h.temp)}
                r={hovered === i ? 5 : 3}
                fill="#ffffff"
                stroke="#ea580c"
                strokeWidth="2.5"
              />
              {(i % 3 === 0 || i === hourly.length - 1) && (
                <text
                  x={x(i)}
                  y={H - 16}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="#6b7280"
                  fontWeight="600"
                >
                  {localizeHour(h.time, lang)}
                </text>
              )}
            </g>
          ))}

          {/* invisible hit targets + tooltip on hover */}
          {hourly.map((h, i) => (
            <rect
              key={`hit-${i}`}
              x={x(i) - step / 2}
              y={0}
              width={step}
              height={H}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              tabIndex={0}
              aria-label={`${h.time}: ${h.temp}°C, ${h.rainChance}%`}
            />
          ))}

          {active && hovered !== null && (
            <g pointerEvents="none">
              <rect
                x={Math.min(Math.max(x(hovered) - 48, PAD_L), W - PAD_R - 96)}
                y={2}
                width={96}
                height={22}
                rx={8}
                fill="#1f2937"
              />
              <text
                x={Math.min(Math.max(x(hovered), PAD_L + 48), W - PAD_R - 48)}
                y={17}
                textAnchor="middle"
                fontSize="11"
                fill="#ffffff"
                fontWeight="700"
              >
                {active.temp}° · {active.rainChance}%
              </text>
            </g>
          )}
        </svg>
      </div>
    </section>
  );
}
