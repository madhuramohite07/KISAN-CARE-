import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  BookOpen,
  Search,
  Clock,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  X,
  ListChecks,
  Package,
  Lightbulb,
  AlertTriangle,
  Info,
  Check,
  Trophy,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { L, tr, type Lang } from "@/lib/i18n";
import { loadSettings } from "@/lib/settings";
import {
  GUIDES,
  CATEGORY_LABEL,
  LEVEL_LABEL,
  getGuide,
  type Guide,
  type GuideCategory,
} from "@/lib/guideData";

export const Route = createFileRoute("/guides")({
  head: () => ({
    meta: [
      { title: "Farming Guides — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Step-by-step farming guides on sowing, soil health, irrigation, pest management, tomato growing and government scheme applications.",
      },
    ],
  }),
  component: GuidesPage,
});

const READ_KEY = "kc-guides-read";

function loadRead(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(READ_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function GuidesPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<GuideCategory | "all">("all");
  const [selected, setSelected] = useState<Guide | null>(null);
  const [readIds, setReadIds] = useState<string[]>([]);

  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  useEffect(() => {
    setLang(loadSettings().language);
    setReadIds(loadRead());
  }, []);

  function toggleRead(id: string) {
    setReadIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(READ_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter((g) => {
      if (category !== "all" && g.category !== category) return false;
      if (!q) return true;
      return (
        g.title.en.toLowerCase().includes(q) ||
        g.title.hi.includes(q) ||
        g.description.en.toLowerCase().includes(q) ||
        g.description.hi.includes(q) ||
        tr(CATEGORY_LABEL[g.category], lang).toLowerCase().includes(q)
      );
    });
  }, [query, category, lang]);

  const progress = Math.round((readIds.length / GUIDES.length) * 100);

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-6xl w-full mx-auto pb-20 sm:pb-24 lg:pb-10 space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-kc-text mb-2 flex items-center gap-3">
                <BookOpen className="w-8 h-8 text-kc-green" />
                {t("Farming Guides", "खेती मार्गदर्शिकाएँ")}
              </h1>
              <p className="text-sm sm:text-base text-kc-muted">
                {t(
                  "Simple, step-by-step guides written for real field decisions.",
                  "वास्तविक खेत निर्णयों के लिए सरल, कदम-दर-कदम मार्गदर्शिकाएँ।",
                )}
              </p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-100 text-xs font-bold text-kc-green flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              {readIds.length}/{GUIDES.length} {t("guides read", "गाइड पढ़े")}
            </div>
          </div>

          {/* Progress */}
          <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-kc-muted flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-kc-green" />
                {t("Your learning progress", "आपकी सीख की प्रगति")}
              </span>
              <span className="text-kc-green">{progress}%</span>
            </div>
            <div className="mt-2.5 h-2.5 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(90deg,#44a838,#2f9e44)",
                }}
              />
            </div>
          </section>

          {/* Search + categories */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(
                  "Search guides (sowing, soil, irrigation...)",
                  "गाइड खोजें (बुवाई, मिट्टी, सिंचाई...)",
                )}
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-white border border-kc-border text-sm text-kc-text placeholder:text-gray-400 outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/15 transition"
              />
            </div>
            <div className="flex overflow-x-auto custom-scrollbar gap-2 pb-1">
              {(["all", ...Object.keys(CATEGORY_LABEL)] as (GuideCategory | "all")[]).map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      active
                        ? "bg-kc-green text-white border-kc-green shadow-sm"
                        : "bg-white text-kc-muted border-kc-border hover:border-kc-green/40 hover:text-kc-text"
                    }`}
                  >
                    {cat === "all" ? t("All guides", "सभी गाइड") : tr(CATEGORY_LABEL[cat], lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results */}
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-kc-border bg-white p-10 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-3 text-kc-muted" />
              <h3 className="text-base font-extrabold text-kc-text">
                {t("No guides found", "कोई गाइड नहीं मिला")}
              </h3>
              <p className="text-xs text-kc-muted mt-1">
                {t("Try another search or category.", "दूसरी खोज या श्रेणी आज़माएँ।")}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((guide) => (
                <article
                  key={guide.id}
                  onClick={() => setSelected(guide)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(guide)}
                  role="button"
                  tabIndex={0}
                  className="group relative flex flex-col rounded-2xl border border-kc-border bg-white p-4 sm:p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden"
                >
                  <div
                    className="pointer-events-none absolute -right-8 -top-10 w-28 h-28 rounded-full blur-2xl opacity-30 group-hover:opacity-50 transition"
                    style={{ backgroundColor: guide.color }}
                  />
                  <div className="flex items-start justify-between gap-2 relative">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                      style={{
                        backgroundColor: `color-mix(in oklab, ${guide.color} 15%, var(--color-card))`,
                      }}
                    >
                      {guide.emoji}
                    </div>
                    {readIds.includes(guide.id) && (
                      <span className="px-2 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-extrabold text-kc-green flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {t("Read", "पढ़ा")}
                      </span>
                    )}
                  </div>

                  <span
                    className="mt-3 inline-flex w-fit px-2.5 py-1 rounded-full text-[10px] font-bold border"
                    style={{ color: guide.color, borderColor: guide.color + "40" }}
                  >
                    {tr(CATEGORY_LABEL[guide.category], lang)}
                  </span>

                  <h2 className="mt-2.5 text-base font-extrabold text-kc-text leading-snug group-hover:text-kc-green transition">
                    {tr(guide.title, lang)}
                  </h2>
                  <p className="mt-1.5 text-xs text-kc-muted leading-relaxed flex-1">
                    {tr(guide.description, lang)}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-kc-border/60">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-kc-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {guide.readTime} {t("min", "मिनट")}
                      </span>
                      <span className="flex items-center gap-1">
                        <ListChecks className="w-3.5 h-3.5" />
                        {guide.steps.length}
                      </span>
                      <span>{tr(LEVEL_LABEL[guide.level], lang)}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-kc-green shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
              {t(
                "These guides are general information for Indian farming conditions. Always follow your state agriculture department's advice, product labels and local expert guidance. Kisan Care is a private, unaffiliated platform.",
                "ये मार्गदर्शिकाएँ भारतीय खेती के लिए सामान्य जानकारी हैं। हमेशा अपने राज्य कृषि विभाग की सलाह, उत्पाद लेबल और स्थानीय विशेषज्ञ की राय मानें। किसान केयर एक निजी, असंबद्ध प्लेटफ़ॉर्म है।",
              )}
            </p>
          </div>
        </main>
      </div>

      {/* Guide detail sheet */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent
          side="right"
          className="w-full max-w-2xl rounded-tl-3xl rounded-bl-3xl p-0 bg-white flex flex-col"
        >
          {selected && (
            <>
              <div className="sticky top-0 z-10 bg-white border-b border-kc-border p-5 sm:p-6 shrink-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                      style={{
                        backgroundColor: `color-mix(in oklab, ${selected.color} 15%, var(--color-card))`,
                      }}
                    >
                      {selected.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                          style={{ color: selected.color, borderColor: selected.color + "40" }}
                        >
                          {tr(CATEGORY_LABEL[selected.category], lang)}
                        </span>
                        <span className="text-[10px] font-bold text-kc-muted flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {selected.readTime} {t("min read", "मिनट पढ़ना")}
                        </span>
                      </div>
                      <SheetTitle className="text-lg sm:text-xl font-extrabold text-kc-text mt-1 leading-tight">
                        {tr(selected.title, lang)}
                      </SheetTitle>
                      <SheetDescription className="text-xs text-kc-muted mt-0.5">
                        {tr(LEVEL_LABEL[selected.level], lang)}
                      </SheetDescription>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label={t("Close guide", "गाइड बंद करें")}
                    className="shrink-0 p-2 rounded-xl text-kc-muted hover:bg-gray-100 hover:text-kc-text transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
                <p className="text-sm text-kc-muted leading-relaxed">
                  {tr(selected.description, lang)}
                </p>

                {/* What you need */}
                <section className="rounded-2xl border border-kc-border bg-gray-50/60 p-4">
                  <h3 className="text-sm font-extrabold text-kc-text flex items-center gap-2 mb-2.5">
                    <Package className="w-4 h-4 text-kc-green" />
                    {t("What you'll need", "आपको क्या चाहिए")}
                  </h3>
                  <ul className="space-y-1.5">
                    {selected.needs.map((need) => (
                      <li key={need.en} className="text-xs text-kc-text flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-kc-green" />
                        {tr(need, lang)}
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Steps — inside flex flow, no overlap */}
                <section>
                  <h3 className="text-sm font-extrabold text-kc-text mb-3 flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-kc-green" />
                    {t("Step-by-step", "कदम-दर-कदम")}
                  </h3>
                  <div className="space-y-3">
                    {selected.steps.map((step, i) => (
                      <div
                        key={step.title.en}
                        className="p-4 rounded-2xl border border-kc-border bg-white flex items-start gap-3"
                      >
                        <div
                          className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white font-extrabold text-sm shadow-sm"
                          style={{
                            background: `linear-gradient(135deg, ${selected.color}, ${selected.color}bb)`,
                          }}
                        >
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <h4 className="text-sm font-extrabold text-kc-text leading-snug">
                            {tr(step.title, lang)}
                          </h4>
                          <p className="text-xs sm:text-sm text-kc-muted leading-relaxed">
                            {tr(step.detail, lang)}
                          </p>
                          {step.tip && (
                            <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                              <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              {tr(step.tip, lang)}
                            </p>
                          )}
                          {step.warning && (
                            <p className="text-[11px] text-red-800 bg-red-50 border border-red-100 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              {tr(step.warning, lang)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Takeaway */}
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 shrink-0 mt-0.5 text-kc-green" />
                  <div>
                    <p className="text-xs font-extrabold text-kc-green mb-1">
                      {t("Key takeaway", "मुख्य बात")}
                    </p>
                    <p className="text-sm text-kc-text leading-relaxed">
                      {tr(selected.takeaway, lang)}
                    </p>
                  </div>
                </section>

                {/* Related */}
                {selected.related && selected.related.length > 0 && (
                  <section>
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-kc-muted mb-2">
                      {t("Related tools", "संबंधित टूल")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selected.related.map((r) => (
                        <Link
                          key={r.to}
                          to={r.to}
                          onClick={() => setSelected(null)}
                          className="px-3 py-2 rounded-xl border border-kc-border bg-white text-xs font-bold text-kc-text hover:border-kc-green/40 hover:text-kc-green transition flex items-center gap-1.5"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                          {tr(r.label, lang)}
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                <button
                  type="button"
                  onClick={() => toggleRead(selected.id)}
                  className={`w-full h-11 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${
                    readIds.includes(selected.id)
                      ? "border border-kc-border bg-white text-kc-muted hover:text-kc-green"
                      : "bg-kc-green text-white hover:brightness-105"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {readIds.includes(selected.id)
                    ? t("Mark as unread", "अपढ़ा करें")
                    : t("Mark as read", "पढ़ा हुआ करें")}
                </button>

                <p className="text-[11px] text-kc-muted leading-relaxed">
                  {t(
                    "Demo guide — verify the advice against your state agriculture department's recommendations before field use.",
                    "डेमो मार्गदर्शिका — खेत में इस्तेमाल से पहले अपने राज्य कृषि विभाग की सिफारिशों से मिलान करें।",
                  )}
                </p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
