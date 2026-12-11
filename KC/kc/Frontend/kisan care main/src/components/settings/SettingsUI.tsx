import type { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import type { Lang, LocalizedText } from "@/lib/i18n";
import { tr } from "@/lib/i18n";

type Text = string | LocalizedText;
const resolve = (value: Text, lang: Lang): string =>
  typeof value === "string" ? value : tr(value, lang);

/* Real CSS values only — no Tailwind class strings in style props. */
export const TONES = {
  green: { bg: "#ecfdf5", color: "#059669", border: "#a7f3d0" },
  blue: { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe" },
  amber: { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
  purple: { bg: "#f5f3ff", color: "#7c3aed", border: "#ddd6fe" },
  red: { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" },
} as const;

export type Tone = keyof typeof TONES;

export function SectionCard({
  icon: Icon,
  title,
  description,
  tone = "green",
  lang,
  children,
}: {
  icon: React.ElementType;
  title: Text;
  description: Text;
  tone?: Tone;
  lang: Lang;
  children: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <section className="bg-white rounded-2xl border border-kc-border shadow-sm overflow-hidden">
      <div
        className="flex items-start gap-3.5 p-4 sm:p-5 border-b border-kc-border/70"
        style={{ backgroundColor: `color-mix(in oklab, ${t.bg} 28%, var(--color-card))` }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: "var(--color-card)",
            color: t.color,
            border: `1px solid ${t.border}`,
          }}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-kc-text leading-tight">
            {resolve(title, lang)}
          </h2>
          <p className="text-[11px] sm:text-xs text-kc-muted mt-0.5 leading-relaxed">
            {resolve(description, lang)}
          </p>
        </div>
      </div>
      <div className="divide-y divide-kc-border/60">{children}</div>
    </section>
  );
}

export function SettingRow({
  icon: Icon,
  title,
  description,
  lang,
  children,
  disabled = false,
  tone = "green",
}: {
  icon: React.ElementType;
  title: Text;
  description?: Text;
  lang: Lang;
  children: ReactNode;
  disabled?: boolean;
  tone?: Tone;
}) {
  const t = TONES[tone];
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 ${disabled ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: `color-mix(in oklab, ${t.bg} 62%, var(--color-card))`,
            color: t.color,
          }}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-kc-text leading-snug">{resolve(title, lang)}</p>
          {description && (
            <p className="text-[11px] sm:text-xs text-kc-muted mt-0.5 leading-snug">
              {resolve(description, lang)}
            </p>
          )}
        </div>
      </div>
      <div className="shrink-0 sm:max-w-[52%] sm:flex sm:justify-end">{children}</div>
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-gray-100/80 border border-kc-border/60 max-w-full"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
            value === o.value
              ? "bg-white text-kc-green shadow-sm ring-1 ring-kc-green/20"
              : "text-kc-muted hover:text-kc-text hover:bg-white/70"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SliderSetting({
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  ariaLabel,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (value: number) => void;
  ariaLabel: string;
}) {
  return (
    <div className="flex items-center gap-3 w-full sm:w-56">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel}
        className="flex-1 h-1.5 rounded-full cursor-pointer"
        style={{ accentColor: "#2f9e44" }}
      />
      <span className="w-16 text-right text-xs font-extrabold text-kc-green">
        {value}
        <span className="text-[10px] ml-0.5">{unit}</span>
      </span>
    </div>
  );
}

export function ToggleControl({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <Switch
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={label}
      className="data-[state=checked]:bg-kc-green"
    />
  );
}
