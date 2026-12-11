import { Clock, ShieldCheck, Sparkles, Droplets, Sprout, Bug } from "lucide-react";
import type { AdvisoryKind, AdvisoryStatus, FarmAdvisory, Lang } from "@/lib/weatherTypes";
import { tr } from "@/lib/weatherTypes";

const STATUS_STYLE: Record<
  AdvisoryStatus,
  {
    icon: string;
    bg: string;
    border: string;
    badge: string;
    badgeText: string;
    label: { en: string; hi: string };
  }
> = {
  good: {
    icon: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    badge: "#d1fae5",
    badgeText: "#047857",
    label: { en: "FAVOURABLE", hi: "अनुकूल" },
  },
  caution: {
    icon: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    badge: "#fef3c7",
    badgeText: "#b45309",
    label: { en: "BE CAREFUL", hi: "सावधानी" },
  },
  avoid: {
    icon: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    badge: "#fee2e2",
    badgeText: "#b91c1c",
    label: { en: "AVOID", hi: "न करें" },
  },
};

const KIND_ICON: Record<AdvisoryKind, React.ElementType> = {
  spray: Sparkles,
  irrigation: Droplets,
  fieldwork: Sprout,
  disease: Bug,
};

export default function AdvisoryTiles({
  advisories,
  lang,
}: {
  advisories: FarmAdvisory[];
  lang: Lang;
}) {
  return (
    <section>
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-kc-green" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-kc-text leading-tight">
            {tr({ en: "Today's Farm Advisory", hi: "आज की खेती सलाह" }, lang)}
          </h2>
          <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
            {tr(
              {
                en: "Simple actions based on the forecast — check before you head to the field.",
                hi: "मौसम के अनुसार सरल सलाह — खेत जाने से पहले देख लें।",
              },
              lang,
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {advisories.map((a) => {
          const style = STATUS_STYLE[a.status];
          const Icon = KIND_ICON[a.kind];
          return (
            <article
              key={a.kind}
              className="rounded-2xl border p-4 sm:p-5 transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: style.bg, borderColor: style.border }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: style.badge }}
                  >
                    <Icon className="w-5 h-5" style={{ color: style.icon }} />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-bold uppercase tracking-wide"
                      style={{ color: style.badgeText }}
                    >
                      {tr(a.title, lang)}
                    </p>
                    <h3 className="text-sm sm:text-base font-extrabold text-kc-text leading-snug mt-0.5">
                      {tr(a.headline, lang)}
                    </h3>
                  </div>
                </div>
                <span
                  className="shrink-0 px-2 py-1 rounded-full text-[9px] font-extrabold tracking-wide"
                  style={{ backgroundColor: style.badge, color: style.badgeText }}
                >
                  {tr(style.label, lang)}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-kc-muted leading-relaxed mt-3">
                {tr(a.detail, lang)}
              </p>

              {a.bestTime && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/80 border text-[11px] font-bold">
                  <Clock className="w-3.5 h-3.5" style={{ color: style.icon }} />
                  <span style={{ color: style.badgeText }}>{tr(a.bestTime, lang)}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
