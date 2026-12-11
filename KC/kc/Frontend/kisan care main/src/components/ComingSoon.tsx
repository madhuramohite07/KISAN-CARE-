import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Bell, CheckCircle2, Hammer, Info, Sparkles } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import { L, tr, type Lang, type LocalizedText } from "@/lib/i18n";
import { loadSettings } from "@/lib/settings";

/* Shared premium "Coming Soon" page for planned features. */

export interface ComingSoonPlan {
  icon: React.ElementType;
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  image: string;
  color: string;
  features: { en: string; hi: string }[];
  steps: { title: LocalizedText; detail: LocalizedText }[];
  storageKey: string;
}

export default function ComingSoon({ plan }: { plan: ComingSoonPlan }) {
  const [lang, setLang] = useState<Lang>("en");
  const [notified, setNotified] = useState(false);

  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  useEffect(() => {
    const saved = loadSettings();
    setLang(saved.language);
    try {
      setNotified(window.localStorage.getItem(plan.storageKey) === "1");
    } catch {
      /* storage unavailable */
    }
  }, [plan.storageKey]);

  function toggleNotify() {
    const next = !notified;
    setNotified(next);
    try {
      window.localStorage.setItem(plan.storageKey, next ? "1" : "0");
    } catch {
      /* storage unavailable */
    }
  }

  const Icon = plan.icon;

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-4xl w-full mx-auto pb-20 sm:pb-24 lg:pb-10 space-y-5">
          {/* Cover */}
          <section className="relative overflow-hidden rounded-3xl min-h-[260px] sm:min-h-[320px] flex items-end">
            <img src={plan.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to top, #06140ff2 0%, #06140fb0 45%, #06140f10 100%), linear-gradient(120deg, ${plan.color}55, transparent 60%)`,
              }}
            />
            <div className="relative p-5 sm:p-8 w-full text-white">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold border border-white/25 bg-white/15 backdrop-blur-sm">
                  <Hammer className="w-3.5 h-3.5" />
                  {t("Coming Soon", "जल्द आ रहा है")}
                </span>
                <span className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/15 backdrop-blur-sm border border-white/25 flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5" />
                  {tr(plan.eyebrow, lang)}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {tr(plan.title, lang)}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
                {tr(plan.description, lang)}
              </p>
            </div>
          </section>

          {/* Status */}
          <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `color-mix(in oklab, ${plan.color} 14%, var(--color-card))`,
                    color: plan.color,
                  }}
                >
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-kc-text">
                    {t("We're building this", "हम इसे बना रहे हैं")}
                  </p>
                  <p className="text-[11px] text-kc-muted mt-0.5">
                    {t(
                      "Frontend design first — backend will be connected in the next phase.",
                      "पहले फ़्रंटएंड डिज़ाइन — अगले चरण में बैकएंड जुड़ेगा।",
                    )}
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-extrabold text-amber-700">
                {t("In progress", "कार्य जारी")}
              </span>
            </div>
            <div className="mt-4 h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full w-1/4"
                style={{ background: `linear-gradient(90deg, ${plan.color}, ${plan.color}aa)` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-kc-muted">
              {t("25% · UI preview ready", "25% · UI प्रीव्यू तैयार")}
            </p>
          </section>

          {/* Planned features */}
          <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
            <h2 className="text-base sm:text-lg font-extrabold text-kc-text mb-3">
              {t("What's planned", "क्या आएगा")}
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {plan.features.map((f) => (
                <div
                  key={f.en}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50/70 border border-kc-border/60"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: plan.color }} />
                  <span className="text-xs sm:text-sm text-kc-text leading-snug">
                    {tr(f, lang)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* How it will work */}
          <section>
            <h2 className="text-base sm:text-lg font-extrabold text-kc-text mb-3">
              {t("How it will work", "यह कैसे काम करेगा")}
            </h2>
            <div className="space-y-3">
              {plan.steps.map((step, i) => (
                <div
                  key={step.title.en}
                  className="flex items-start gap-3.5 p-4 rounded-2xl border border-kc-border bg-white"
                >
                  <div
                    className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white font-extrabold text-sm shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${plan.color}, ${plan.color}bb)`,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-kc-text leading-snug">
                      {tr(step.title, lang)}
                    </h3>
                    <p className="text-xs sm:text-sm text-kc-muted mt-1 leading-relaxed">
                      {tr(step.detail, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleNotify}
              className={`h-11 px-5 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
                notified
                  ? "border border-kc-border bg-white text-kc-muted hover:text-kc-green"
                  : "bg-kc-green text-white hover:brightness-105 active:scale-[0.98]"
              }`}
            >
              {notified ? <CheckCircle2 className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              {notified
                ? t("We'll notify you", "हम सूचित करेंगे")
                : t("Notify me when ready", "तैयार होने पर सूचित करें")}
            </button>
            <Link
              to="/dashboard"
              className="h-11 px-5 rounded-xl border border-kc-border bg-white text-sm font-bold text-kc-text hover:border-kc-green/40 hover:text-kc-green transition flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              {t("Back to dashboard", "डैशबोर्ड पर जाएँ")}
            </Link>
          </div>
          {notified && (
            <p className="text-[11px] text-kc-muted flex items-start gap-1.5 -mt-3">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              {t(
                "Demo preference saved on this device. Real notifications will be enabled with the backend.",
                "डेमो पसंद इस डिवाइस पर सेव हुई। वास्तविक सूचनाएँ बैकएंड के साथ चालू होंगी।",
              )}
            </p>
          )}

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
              {t(
                "Kisan Care is a private, unaffiliated platform. This feature is planned and not yet available — no data is collected from this page.",
                "किसान केयर एक निजी, असंबद्ध प्लेटफ़ॉर्म है। यह सुविधा प्लान की गई है और अभी उपलब्ध नहीं है — इस पेज से कोई डेटा एकत्र नहीं किया जाता।",
              )}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
