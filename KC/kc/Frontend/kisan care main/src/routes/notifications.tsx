import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  Bell,
  BellRing,
  BellOff,
  CloudSun,
  Sprout,
  TrendingUp,
  Landmark,
  Users,
  Info,
  CheckCheck,
  Check,
  Trash2,
  Search,
  Settings2,
  ChevronRight,
  Moon,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { L, tr, type Lang, type LocalizedText } from "@/lib/i18n";
import { loadSettings, type SettingsState } from "@/lib/settings";
import {
  MOCK_NOTIFICATIONS,
  loadNotificationState,
  saveNotificationState,
  type AppNotification,
  type NotificationCategory,
  type NotificationGroup,
  type NotificationSeverity,
  type NotificationState,
} from "@/lib/notificationData";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Weather warnings, mandi price alerts, scheme deadlines, crop reminders and community updates — all in one place.",
      },
    ],
  }),
  component: NotificationsPage,
});

/* ═══════════════════════════════════
   NOTIFICATION CENTRE
   Read / cleared state persists locally.
   Content shape matches a future push API.
   ═══════════════════════════════════ */

const SEVERITY: Record<
  NotificationSeverity,
  { color: string; bg: string; border: string; label: LocalizedText }
> = {
  critical: {
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    label: L("Urgent", "ज़रूरी"),
  },
  warning: {
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    label: L("Attention", "ध्यान दें"),
  },
  success: {
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    label: L("Done", "पूरा"),
  },
  info: {
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    label: L("Info", "जानकारी"),
  },
};

const CATEGORY_ICON: Record<NotificationCategory, React.ElementType> = {
  weather: CloudSun,
  crop: Sprout,
  mandi: TrendingUp,
  schemes: Landmark,
  community: Users,
  system: Info,
};

const CATEGORY_LABEL: Record<NotificationCategory, LocalizedText> = {
  weather: L("Weather", "मौसम"),
  crop: L("Crop", "फसल"),
  mandi: L("Mandi", "मंडी"),
  schemes: L("Schemes", "योजनाएँ"),
  community: L("Community", "समुदाय"),
  system: L("System", "सिस्टम"),
};

const CATEGORY_COLOR: Record<NotificationCategory, string> = {
  weather: "#0284c7",
  crop: "#16a34a",
  mandi: "#d97706",
  schemes: "#7c3aed",
  community: "#db2777",
  system: "#64748b",
};

const GROUP_LABEL: Record<NotificationGroup, LocalizedText> = {
  today: L("Today", "आज"),
  yesterday: L("Yesterday", "कल"),
  earlier: L("Earlier this week", "इस सप्ताह पहले"),
};

type Filter = "all" | "unread" | NotificationCategory;

function NotificationCard({
  item,
  unread,
  lang,
  onMarkRead,
  onMarkUnread,
}: {
  item: AppNotification;
  unread: boolean;
  lang: Lang;
  onMarkRead: (id: string) => void;
  onMarkUnread: (id: string) => void;
}) {
  const sev = SEVERITY[item.severity];
  const Icon = CATEGORY_ICON[item.category];
  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  return (
    <article
      className={`group relative rounded-2xl border p-4 sm:p-5 transition-all ${
        unread ? "shadow-sm cursor-pointer" : "bg-white/60"
      }`}
      style={{
        backgroundColor: `color-mix(in oklab, ${sev.bg} var(${unread ? "--kc-notif-unread-tint" : "--kc-notif-read-tint"}), var(--color-card))`,
        borderTopColor: unread ? sev.border : "var(--color-kc-border)",
        borderRightColor: unread ? sev.border : "var(--color-kc-border)",
        borderBottomColor: unread ? sev.border : "var(--color-kc-border)",
        borderLeftWidth: "4px",
        borderLeftStyle: "solid",
        borderLeftColor: sev.color,
      }}
      onClick={() => unread && onMarkRead(item.id)}
    >
      <div className="flex items-start gap-3.5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: `color-mix(in oklab, ${sev.bg} var(--kc-notif-icon-tint), var(--color-card))`,
            color: sev.color,
          }}
        >
          <Icon className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-kc-text leading-snug">
              {tr(item.title, lang)}
            </h3>
            <span
              className="px-2 py-0.5 rounded-full text-[9px] font-extrabold border"
              style={{
                color: sev.color,
                backgroundColor: `color-mix(in oklab, ${sev.bg} var(--kc-notif-badge-tint), var(--color-card))`,
                borderColor: sev.border,
              }}
            >
              {tr(sev.label, lang)}
            </span>
            {unread && (
              <span
                className="w-2 h-2 rounded-full bg-kc-green shrink-0"
                aria-label={t("Unread", "अपठित")}
              />
            )}
          </div>

          <p className="text-xs sm:text-sm text-kc-muted leading-relaxed mt-1.5">
            {tr(item.body, lang)}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className="text-[11px] font-semibold text-kc-muted">
              {tr(item.time, lang)} · {tr(CATEGORY_LABEL[item.category], lang)}
            </span>
            {item.action && (
              <Link
                to={item.action.to}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-kc-green bg-white/70 border border-kc-green/20 hover:bg-emerald-50 transition"
              >
                {tr(item.action.label, lang)}
                <ChevronRight className="w-3 h-3" />
              </Link>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (unread) onMarkRead(item.id);
                else onMarkUnread(item.id);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-kc-muted hover:text-kc-green hover:bg-white/70 transition"
            >
              {unread ? (
                <>
                  <Check className="w-3 h-3" />
                  {t("Mark read", "पढ़ा हुआ करें")}
                </>
              ) : (
                <>
                  <RotateCcw className="w-3 h-3" />
                  {t("Mark unread", "अपठित करें")}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function NotificationsPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [state, setState] = useState<NotificationState>({ read: [], removed: [] });
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [clearOpen, setClearOpen] = useState(false);

  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  useEffect(() => {
    const saved = loadSettings();
    setLang(saved.language);
    setSettings(saved);
    setState(loadNotificationState());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveNotificationState(state);
  }, [state, loaded]);

  const visible = useMemo(
    () =>
      MOCK_NOTIFICATIONS.filter((n) => !state.removed.includes(n.id)).filter((n) => {
        if (filter === "unread") return !state.read.includes(n.id);
        if (filter !== "all" && n.category !== filter) return false;
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          n.title.en.toLowerCase().includes(q) ||
          n.title.hi.includes(q) ||
          n.body.en.toLowerCase().includes(q) ||
          n.body.hi.includes(q)
        );
      }),
    [state, filter, query],
  );

  const unreadCount = MOCK_NOTIFICATIONS.filter(
    (n) => !state.removed.includes(n.id) && !state.read.includes(n.id),
  ).length;

  const groups: NotificationGroup[] = ["today", "yesterday", "earlier"];

  function markRead(id: string) {
    setState((s) => ({ ...s, read: s.read.includes(id) ? s.read : [...s.read, id] }));
  }
  function markUnread(id: string) {
    setState((s) => ({ ...s, read: s.read.filter((x) => x !== id) }));
  }
  function markAllRead() {
    setState((s) => ({
      ...s,
      read: [...new Set([...s.read, ...MOCK_NOTIFICATIONS.map((n) => n.id)])],
    }));
  }
  function clearRead() {
    setState((s) => ({ ...s, removed: [...new Set([...s.removed, ...s.read])] }));
    setClearOpen(false);
  }

  const filters: { id: Filter; label: LocalizedText; icon?: React.ElementType; count: number }[] = [
    { id: "all", label: L("All", "सभी"), count: MOCK_NOTIFICATIONS.length - state.removed.length },
    { id: "unread", label: L("Unread", "अपठित"), icon: BellRing, count: unreadCount },
    { id: "weather", label: L("Weather", "मौसम"), icon: CloudSun, count: 0 },
    { id: "crop", label: L("Crop", "फसल"), icon: Sprout, count: 0 },
    { id: "mandi", label: L("Mandi", "मंडी"), icon: TrendingUp, count: 0 },
    { id: "schemes", label: L("Schemes", "योजनाएँ"), icon: Landmark, count: 0 },
    { id: "community", label: L("Community", "समुदाय"), icon: Users, count: 0 },
  ];

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-5xl w-full mx-auto pb-20 sm:pb-24 lg:pb-10 space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-kc-text mb-2 flex items-center gap-3">
                <Bell className="w-8 h-8 text-kc-green" />
                {t("Notifications", "सूचनाएँ")}
              </h1>
              <p className="text-sm sm:text-base text-kc-muted">
                {t(
                  "Weather warnings, mandi prices, scheme deadlines and crop reminders — all in one place.",
                  "मौसम चेतावनी, मंडी भाव, योजना तिथियाँ और फसल स्मरण — सब एक जगह।",
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 border border-red-100 text-xs font-extrabold text-red-700">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {unreadCount} {t("unread", "अपठित")}
              </span>
              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-kc-border bg-white text-xs font-bold text-kc-text hover:border-kc-green/50 hover:text-kc-green transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCheck className="w-4 h-4" />
                {t("Mark all read", "सभी पढ़ें")}
              </button>
              <button
                type="button"
                onClick={() => setClearOpen(true)}
                disabled={state.read.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-kc-border bg-white text-xs font-bold text-kc-muted hover:border-red-200 hover:text-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                {t("Clear read", "पढ़ी हटाएँ")}
              </button>
            </div>
          </div>

          {/* Preferences banner */}
          <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5 flex flex-wrap items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
              <Settings2 className="w-5 h-5 text-kc-green" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-extrabold text-kc-text">
                {t("Alert preferences", "चेतावनी पसंद")}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-kc-muted">
                <span className="flex items-center gap-1">
                  <BellRing className="w-3.5 h-3.5" />
                  {settings?.notifications.enabled
                    ? t("Alerts on", "चेतावनी चालू")
                    : t("Alerts paused", "चेतावनी बंद")}
                </span>
                <span className="flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5" />
                  {settings?.notifications.quietHours
                    ? `${t("Quiet", "शांत")} ${settings.notifications.quietFrom}–${settings.notifications.quietTo}`
                    : t("No quiet hours", "शांत समय नहीं")}
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t("Heavy rain", "भारी बारिश")} {settings?.notifications.heavyRainMm ?? 20}mm ·{" "}
                  {t("Heat", "गर्मी")} {settings?.notifications.heatTempC ?? 40}°C
                </span>
              </div>
            </div>
            <Link
              to="/settings"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-kc-green text-white text-xs font-bold hover:brightness-105 active:scale-95 transition"
            >
              {t("Manage", "प्रबंधित करें")}
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </section>

          {/* Filters + search */}
          <div className="space-y-3">
            <div className="flex overflow-x-auto custom-scrollbar gap-2 pb-1">
              {filters.map((f) => {
                const Icon = f.icon;
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      active
                        ? "bg-kc-green text-white border-kc-green shadow-sm"
                        : "bg-white text-kc-muted border-kc-border hover:border-kc-green/40 hover:text-kc-text"
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {tr(f.label, lang)}
                    {f.count > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                          active ? "bg-white/25" : "bg-gray-100 text-kc-muted"
                        }`}
                      >
                        {f.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Search notifications...", "सूचनाएँ खोजें...")}
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-white border border-kc-border text-sm text-kc-text placeholder:text-gray-400 outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/15 transition"
              />
            </div>
          </div>

          {/* Grouped list */}
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-kc-border bg-white p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <BellOff className="w-7 h-7 text-kc-muted" />
              </div>
              <h3 className="text-base font-extrabold text-kc-text">
                {t("Nothing here", "यहाँ कुछ नहीं है")}
              </h3>
              <p className="text-xs sm:text-sm text-kc-muted mt-1.5">
                {t("Try another filter or clear your search.", "दूसरा फ़िल्टर चुनें या खोज हटाएँ।")}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {groups.map((group) => {
                const items = visible.filter((n) => n.group === group);
                if (!items.length) return null;
                return (
                  <section key={group} className="space-y-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-kc-muted flex items-center gap-2">
                      {tr(GROUP_LABEL[group], lang)}
                      <span className="h-px flex-1 bg-kc-border" />
                      <span className="normal-case tracking-normal">{items.length}</span>
                    </h2>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <NotificationCard
                          key={item.id}
                          item={item}
                          unread={!state.read.includes(item.id)}
                          lang={lang}
                          onMarkRead={markRead}
                          onMarkUnread={markUnread}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* Disclaimer */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
              {t(
                "Kisan Care is a private, unaffiliated platform. These sample notifications demonstrate how alerts appear; when live data is connected, they will reflect real weather, mandi and scheme updates.",
                "किसान केयर एक निजी, असंबद्ध प्लेटफ़ॉर्म है। ये नमूना सूचनाएँ दिखाती हैं कि चेतावनी कैसी दिखेगी; लाइव डेटा जुड़ने पर वास्तविक मौसम, मंडी और योजना अपडेट दिखेंगे।",
              )}
            </p>
          </div>
        </main>
      </div>

      {/* Clear read confirmation */}
      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Clear read notifications?", "पढ़ी हुई सूचनाएँ हटाएँ?")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm">
              {t(
                "Only notifications you have already read will be removed. Unread alerts stay in your inbox.",
                "सिर्फ़ आपकी पढ़ी हुई सूचनाएँ हटेंगी। अपठित चेतावनी इनबॉक्स में रहेंगी।",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Cancel", "रद्द करें")}</AlertDialogCancel>
            <AlertDialogAction onClick={clearRead} className="bg-red-600 hover:bg-red-700">
              {t("Clear", "हटाएँ")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
