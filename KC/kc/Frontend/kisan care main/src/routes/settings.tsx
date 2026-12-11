import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  Settings2,
  UserRound,
  Languages,
  MapPin,
  Ruler,
  Thermometer,
  Droplets,
  Wind,
  Palette,
  Type,
  Volume2,
  BellRing,
  CloudSun,
  CloudRain,
  LineChart,
  Landmark,
  Bug,
  Users,
  Send,
  Moon,
  ShieldCheck,
  Database,
  EyeOff,
  Trash2,
  Crown,
  Phone,
  Info,
  CheckCircle2,
  Pencil,
  X,
  AlertTriangle,
  Play,
  LogOut,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import {
  SectionCard,
  SettingRow,
  Segmented,
  SliderSetting,
  ToggleControl,
} from "@/components/settings/SettingsUI";
import { L, tr } from "@/lib/i18n";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  applySettingsGlobals,
  clearAllSettings,
  type SettingsState,
  type Language,
  type Theme,
  type AreaUnit,
  type TempUnit,
  type RainUnit,
  type WindUnit,
  type NotifyChannel,
} from "@/lib/settings";
import { del, clearUser } from "@/lib/api";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Customise Kisan Care: language, location, farming units, text size, theme, weather alerts, notification thresholds, privacy and offline preferences.",
      },
    ],
  }),
  component: SettingsPage,
});

/* ═══════════════════════════════════
   SETTINGS PAGE
   Preferences persist in localStorage and
   apply immediately (language, theme, text
   size, location) without a backend.
   ═══════════════════════════════════ */

function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftProfile, setDraftProfile] = useState(DEFAULT_SETTINGS.profile);
  const [clearOpen, setClearOpen] = useState(false);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const navigate = useNavigate();
  const [premiumNote, setPremiumNote] = useState(false);

  const lang = settings.language;
  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  /* Load once on mount (SSR-safe) */
  useEffect(() => {
    const loaded = loadSettings();
    setSettings(loaded);
    setDraftProfile(loaded.profile);
    setReady(true);
  }, []);

  /* Persist + apply on every change */
  useEffect(() => {
    if (!ready) return;
    saveSettings(settings);
    applySettingsGlobals(settings);
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1500);
    return () => window.clearTimeout(timer);
  }, [settings, ready]);

  /* Follow OS theme when theme = System */
  useEffect(() => {
    if (!ready || settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applySettingsGlobals(settings);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [settings, ready]);

  const patch = (p: Partial<SettingsState>) => setSettings((s) => ({ ...s, ...p }));
  const patchNotify = (p: Partial<SettingsState["notifications"]>) =>
    setSettings((s) => ({ ...s, notifications: { ...s.notifications, ...p } }));

  function speakSample() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(
      lang === "hi"
        ? "आज बारिश की संभावना सत्तर प्रतिशत है। खेत में सिंचाई न करें और दवा छिड़काव टालें।"
        : "There is a 70 percent chance of rain today. Skip irrigation and postpone spraying.",
    );
    utterance.lang = lang === "hi" ? "hi-IN" : "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  const n = settings.notifications;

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
                <Settings2 className="w-8 h-8 text-kc-green" />
                {t("Settings", "सेटिंग्स")}
              </h1>
              <p className="text-sm sm:text-base text-kc-muted">
                {t(
                  "Make Kisan Care work the way you farm — language, units, alerts and privacy.",
                  "किसान केयर को अपने खेती के अनुसार बनाएँ — भाषा, इकाइयाँ, चेतावनी और गोपनीयता।",
                )}
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                saved
                  ? "bg-emerald-50 border-emerald-200 text-kc-green"
                  : "bg-white border-kc-border text-kc-muted"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {saved ? t("Saved", "सेव हो गया") : t("Auto-saved", "अपने आप सेव")}
            </div>
          </div>

          {/* Profile card */}
          <section className="relative overflow-hidden rounded-2xl border border-kc-border bg-white shadow-sm p-4 sm:p-5">
            <div className="pointer-events-none absolute -right-10 -top-16 w-48 h-48 rounded-full bg-emerald-50 blur-2xl" />
            <div className="relative flex flex-wrap items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#44a838] to-[#2f9e44] flex items-center justify-center text-white text-2xl font-extrabold shrink-0 shadow-sm">
                {(settings.profile.name.trim()[0] || "P").toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-kc-text truncate">
                    {settings.profile.name}
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-extrabold text-amber-700 flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    {t("Premium Farmer", "प्रीमियम किसान")}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-kc-muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>{settings.profile.phone}</span>
                  <span className="hidden sm:inline">•</span>
                  <span>
                    {settings.profile.village}, {settings.profile.state}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftProfile(settings.profile);
                  setProfileOpen(true);
                }}
                className="px-4 py-2 rounded-xl border border-kc-border bg-white text-sm font-bold text-kc-text hover:border-kc-green/50 hover:bg-emerald-50/50 transition flex items-center gap-2"
              >
                <Pencil className="w-3.5 h-3.5" />
                {t("Edit profile", "प्रोफ़ाइल संपादित करें")}
              </button>
            </div>
          </section>

          {/* Language & Location */}
          <SectionCard
            icon={Languages}
            title={L("Language & Location", "भाषा और स्थान")}
            description={L(
              "Choose how Kisan Care speaks to you and which field location to use.",
              "तय करें कि किसान केयर आपसे कैसे बात करे और किस स्थान का मौसम दिखाए।",
            )}
            tone="green"
            lang={lang}
          >
            <SettingRow
              icon={Languages}
              title={L("App language", "ऐप की भाषा")}
              description={L(
                "Applies across weather and settings. More Indian languages coming soon.",
                "मौसम और सेटिंग्स पर लागू होगा। अन्य भारतीय भाषाएँ जल्द आएँगी।",
              )}
              lang={lang}
              tone="green"
            >
              <Segmented<Language>
                label={t("App language", "ऐप की भाषा")}
                value={settings.language}
                onChange={(language) => patch({ language })}
                options={[
                  { value: "en", label: "English" },
                  { value: "hi", label: "हिंदी" },
                ]}
              />
            </SettingRow>
            <SettingRow
              icon={MapPin}
              title={L("Default farm location", "डिफ़ॉल्ट खेत स्थान")}
              description={L(
                "Used by weather and farm advisories. GPS works with live data connection.",
                "मौसम और खेती सलाह में इस्तेमाल होगा। GPS लाइव डेटा के साथ काम करेगा।",
              )}
              lang={lang}
              tone="blue"
            >
              <Segmented
                label={t("Default farm location", "डिफ़ॉल्ट खेत स्थान")}
                value={settings.location}
                onChange={(location) => patch({ location })}
                options={[
                  { value: "nashik", label: t("Nashik", "नाशिक") },
                  { value: "pune", label: t("Pune", "पुणे") },
                  { value: "lucknow", label: t("Lucknow", "लखनऊ") },
                  { value: "gps", label: "📍 GPS" },
                ]}
              />
            </SettingRow>
            {settings.location === "gps" && (
              <div className="px-4 sm:px-5 py-3 flex items-start gap-2 text-[11px] text-kc-muted bg-sky-50/60">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {t(
                  "Demo mode: GPS will detect your field location once the weather API is connected. Till then, Nashik sample data is used.",
                  "डेमो मोड: मौसम API जुड़ने पर GPS आपके खेत का पता लगाएगा। तब तक नाशिक का नमूना डेटा दिखेगा।",
                )}
              </div>
            )}
          </SectionCard>

          {/* Farm units */}
          <SectionCard
            icon={Ruler}
            title={L("Farming Units", "खेती की इकाइयाँ")}
            description={L(
              "Right units prevent wrong irrigation, spray and area calculations.",
              "सही इकाइयों से सिंचाई, छिड़काव और क्षेत्र की गलती नहीं होती।",
            )}
            tone="blue"
            lang={lang}
          >
            <SettingRow
              icon={Ruler}
              title={L("Land area", "ज़मीन का क्षेत्र")}
              lang={lang}
              tone="blue"
            >
              <Segmented<AreaUnit>
                label={t("Land area unit", "क्षेत्र की इकाई")}
                value={settings.areaUnit}
                onChange={(areaUnit) => patch({ areaUnit })}
                options={[
                  { value: "acre", label: t("Acre", "एकड़") },
                  { value: "hectare", label: t("Hectare", "हेक्टेयर") },
                ]}
              />
            </SettingRow>
            <SettingRow
              icon={Thermometer}
              title={L("Temperature", "तापमान")}
              lang={lang}
              tone="amber"
            >
              <Segmented<TempUnit>
                label={t("Temperature unit", "तापमान इकाई")}
                value={settings.tempUnit}
                onChange={(tempUnit) => patch({ tempUnit })}
                options={[
                  { value: "c", label: "°C" },
                  { value: "f", label: "°F" },
                ]}
              />
            </SettingRow>
            <SettingRow icon={Droplets} title={L("Rainfall", "बारिश")} lang={lang} tone="blue">
              <Segmented<RainUnit>
                label={t("Rainfall unit", "बारिश इकाई")}
                value={settings.rainUnit}
                onChange={(rainUnit) => patch({ rainUnit })}
                options={[
                  { value: "mm", label: "mm" },
                  { value: "inch", label: "inch" },
                ]}
              />
            </SettingRow>
            <SettingRow icon={Wind} title={L("Wind speed", "हवा की गति")} lang={lang} tone="green">
              <Segmented<WindUnit>
                label={t("Wind speed unit", "हवा की इकाई")}
                value={settings.windUnit}
                onChange={(windUnit) => patch({ windUnit })}
                options={[
                  { value: "kmh", label: "km/h" },
                  { value: "mph", label: "mph" },
                ]}
              />
            </SettingRow>
          </SectionCard>

          {/* Display & accessibility */}
          <SectionCard
            icon={Palette}
            title={L("Display & Accessibility", "डिस्प्ले और सुगम्यता")}
            description={L(
              "Readable in the field — bigger text, comfortable theme and optional voice guidance.",
              "खेत में पढ़ने में आसान — बड़ा अक्षर, आरामदायक थीम और वैकल्पिक आवाज़ सलाह।",
            )}
            tone="purple"
            lang={lang}
          >
            <SettingRow icon={Palette} title={L("Theme", "थीम")} lang={lang} tone="purple">
              <Segmented<Theme>
                label={t("Theme", "थीम")}
                value={settings.theme}
                onChange={(theme) => patch({ theme })}
                options={[
                  { value: "light", label: t("Light", "हल्की") },
                  { value: "dark", label: t("Dark", "गहरी") },
                  { value: "system", label: t("System", "सिस्टम") },
                ]}
              />
            </SettingRow>
            <SettingRow
              icon={Type}
              title={L("Text size", "अक्षर का आकार")}
              description={L(
                "Large text is easier outdoors.",
                "धूप में बड़ा अक्षर पढ़ना आसान होता है।",
              )}
              lang={lang}
              tone="purple"
            >
              <Segmented<"normal" | "large">
                label={t("Text size", "अक्षर का आकार")}
                value={settings.largeText ? "large" : "normal"}
                onChange={(v) => patch({ largeText: v === "large" })}
                options={[
                  { value: "normal", label: t("Normal", "सामान्य") },
                  { value: "large", label: t("Large", "बड़ा") },
                ]}
              />
            </SettingRow>
            <SettingRow
              icon={Volume2}
              title={L("Voice guidance", "आवाज़ सलाह")}
              description={L(
                "Listen to farm advisories instead of reading (demo sample available).",
                "पढ़ने के बजाय खेती सलाह सुनें (डेमो नमूना उपलब्ध)।",
              )}
              lang={lang}
              tone="purple"
            >
              <div className="flex items-center gap-3">
                <ToggleControl
                  checked={settings.voiceGuidance}
                  onCheckedChange={(voiceGuidance) => patch({ voiceGuidance })}
                  label={t("Voice guidance", "आवाज़ सलाह")}
                />
                <button
                  type="button"
                  onClick={speakSample}
                  className="px-2.5 py-1.5 rounded-lg border border-kc-border bg-white text-[11px] font-bold text-kc-muted hover:text-kc-green hover:border-kc-green/40 transition flex items-center gap-1.5"
                >
                  <Play className="w-3 h-3" />
                  {t("Try", "आज़माएँ")}
                </button>
              </div>
            </SettingRow>
          </SectionCard>

          {/* Notifications */}
          <SectionCard
            icon={BellRing}
            title={L("Notifications & Alerts", "सूचनाएँ और चेतावनी")}
            description={L(
              "Get timely warnings for weather, rain, prices and crop risks.",
              "मौसम, बारिश, भाव और फसल जोखिम की समय पर चेतावनी पाएँ।",
            )}
            tone="amber"
            lang={lang}
          >
            <SettingRow
              icon={BellRing}
              title={L("All notifications", "सभी सूचनाएँ")}
              description={L("Master switch for every alert.", "सभी चेतावनियों का मुख्य स्विच।")}
              lang={lang}
              tone="amber"
            >
              <ToggleControl
                checked={n.enabled}
                onCheckedChange={(enabled) => patchNotify({ enabled })}
                label={t("All notifications", "सभी सूचनाएँ")}
              />
            </SettingRow>

            {[
              {
                key: "weather" as const,
                icon: CloudSun,
                title: L("Weather alerts", "मौसम चेतावनी"),
                desc: L("Heat, wind, frost and storms", "गर्मी, हवा, पाला और तूफ़ान"),
              },
              {
                key: "rain" as const,
                icon: CloudRain,
                title: L("Rain alerts", "बारिश चेतावनी"),
                desc: L("Heavy rain and dry spells", "भारी बारिश और सूखा"),
              },
              {
                key: "market" as const,
                icon: LineChart,
                title: L("Mandi price alerts", "मंडी भाव सूचना"),
                desc: L("Price jumps for your crops", "आपकी फसल के भाव में बदलाव"),
              },
              {
                key: "schemes" as const,
                icon: Landmark,
                title: L("Scheme deadlines", "योजना की तारीखें"),
                desc: L("Application dates and benefits", "आवेदन तिथियाँ और लाभ"),
              },
              {
                key: "disease" as const,
                icon: Bug,
                title: L("Disease reminders", "रोग स्मरण"),
                desc: L("High humidity and spray windows", "ज़्यादा नमी और छिड़काव समय"),
              },
              {
                key: "community" as const,
                icon: Users,
                title: L("Community updates", "समुदाय अपडेट"),
                desc: L("Nearby farmer discussions", "आस-पास के किसानों की चर्चा"),
              },
            ].map((item) => (
              <SettingRow
                key={item.key}
                icon={item.icon}
                title={item.title}
                description={item.desc}
                lang={lang}
                disabled={!n.enabled}
                tone="amber"
              >
                <ToggleControl
                  checked={n[item.key]}
                  onCheckedChange={(v) => patchNotify({ [item.key]: v })}
                  label={tr(item.title, lang)}
                />
              </SettingRow>
            ))}

            <SettingRow
              icon={Send}
              title={L("Delivery channel", "संदेश भेजने का तरीका")}
              description={L(
                "In-app works now. SMS, WhatsApp and email need backend setup.",
                "अभी इन-ऐप काम करता है। SMS, WhatsApp और ईमेल के लिए बैकएंड चाहिए।",
              )}
              lang={lang}
              tone="blue"
            >
              <Segmented<NotifyChannel>
                label={t("Delivery channel", "संदेश भेजने का तरीका")}
                value={n.channel}
                onChange={(channel) => patchNotify({ channel })}
                options={[
                  { value: "in-app", label: t("In-app", "ऐप में") },
                  { value: "sms", label: "SMS" },
                  { value: "whatsapp", label: "WhatsApp" },
                  { value: "email", label: "Email" },
                ]}
              />
            </SettingRow>

            <SettingRow
              icon={Moon}
              title={L("Quiet hours", "शांत समय")}
              description={L(
                "Pause non-critical alerts at night.",
                "रात में गैर-ज़रूरी सूचनाएँ रोकें।",
              )}
              lang={lang}
              tone="purple"
            >
              <div className="flex flex-wrap items-center gap-2">
                <ToggleControl
                  checked={n.quietHours}
                  onCheckedChange={(quietHours) => patchNotify({ quietHours })}
                  label={t("Quiet hours", "शांत समय")}
                />
                {n.quietHours && (
                  <>
                    <input
                      type="time"
                      value={n.quietFrom}
                      onChange={(e) => patchNotify({ quietFrom: e.target.value })}
                      aria-label={t("Quiet hours start", "शांत समय शुरू")}
                      className="h-9 px-2 rounded-lg border border-kc-border bg-white text-xs font-bold text-kc-text"
                    />
                    <span className="text-kc-muted text-xs">–</span>
                    <input
                      type="time"
                      value={n.quietTo}
                      onChange={(e) => patchNotify({ quietTo: e.target.value })}
                      aria-label={t("Quiet hours end", "शांत समय अंत")}
                      className="h-9 px-2 rounded-lg border border-kc-border bg-white text-xs font-bold text-kc-text"
                    />
                  </>
                )}
              </div>
            </SettingRow>

            <div className="px-4 sm:px-5 py-4 space-y-4 bg-gray-50/50">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-kc-muted">
                {t("Alert thresholds", "चेतावनी की सीमा")}
              </p>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-bold text-kc-text mb-2 flex items-center gap-1.5">
                    <CloudRain className="w-3.5 h-3.5 text-blue-500" />
                    {t("Heavy rain", "भारी बारिश")}
                  </p>
                  <SliderSetting
                    value={n.heavyRainMm}
                    min={5}
                    max={50}
                    step={1}
                    unit={t("mm", "मिमी")}
                    ariaLabel={t("Heavy rain threshold", "भारी बारिश सीमा")}
                    onChange={(heavyRainMm) => patchNotify({ heavyRainMm })}
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-kc-text mb-2 flex items-center gap-1.5">
                    <Thermometer className="w-3.5 h-3.5 text-red-500" />
                    {t("Heat", "गर्मी")}
                  </p>
                  <SliderSetting
                    value={n.heatTempC}
                    min={32}
                    max={48}
                    step={1}
                    unit="°C"
                    ariaLabel={t("Heat threshold", "गर्मी सीमा")}
                    onChange={(heatTempC) => patchNotify({ heatTempC })}
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-kc-text mb-2 flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-teal-500" />
                    {t("Strong wind", "तेज़ हवा")}
                  </p>
                  <SliderSetting
                    value={n.windKmh}
                    min={15}
                    max={60}
                    step={1}
                    unit="km/h"
                    ariaLabel={t("Wind threshold", "हवा सीमा")}
                    onChange={(windKmh) => patchNotify({ windKmh })}
                  />
                </div>
              </div>
              <p className="text-[11px] text-kc-muted flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {t(
                  "Thresholds are saved with your preferences and will be used by alerts when live data is connected.",
                  "ये सीमाएँ आपकी पसंद के साथ सेव होती हैं और लाइव डेटा जुड़ने पर चेतावनियों में इस्तेमाल होंगी।",
                )}
              </p>
            </div>
          </SectionCard>

          {/* Privacy & data */}
          <SectionCard
            icon={ShieldCheck}
            title={L("Privacy & Data", "गोपनीयता और डेटा")}
            description={L(
              "You stay in control of what Kisan Care stores.",
              "तय करें कि किसान केयर आपका क्या डेटा रखे।",
            )}
            tone="red"
            lang={lang}
          >
            <SettingRow
              icon={Database}
              title={L("Offline forecast cache", "ऑफ़लाइन मौसम कैश")}
              description={L(
                "Keep the last forecast on your device.",
                "आख़िरी मौसम डेटा डिवाइस पर रखें।",
              )}
              lang={lang}
              tone="blue"
            >
              <ToggleControl
                checked={settings.offlineCache}
                onCheckedChange={(offlineCache) => patch({ offlineCache })}
                label={t("Offline forecast cache", "ऑफ़लाइन मौसम कैश")}
              />
            </SettingRow>
            <SettingRow
              icon={EyeOff}
              title={L("Anonymous usage data", "गुमनाम उपयोग डेटा")}
              description={L(
                "Off by default. Helps improve the app — never crop or personal data.",
                "डिफ़ॉल्ट बंद। ऐप बेहतर बनाने में मदद करता है — फसल या व्यक्तिगत डेटा कभी नहीं।",
              )}
              lang={lang}
              tone="purple"
            >
              <ToggleControl
                checked={settings.anonymousAnalytics}
                onCheckedChange={(anonymousAnalytics) => patch({ anonymousAnalytics })}
                label={t("Anonymous usage data", "गुमनाम उपयोग डेटा")}
              />
            </SettingRow>
            <SettingRow
              icon={EyeOff}
              title={L("Personalised ads", "व्यक्तिगत विज्ञापन")}
              description={L("Always off in Kisan Care.", "किसान केयर में हमेशा बंद।")}
              lang={lang}
              tone="purple"
              disabled
            >
              <ToggleControl
                checked={settings.personalizedAds}
                onCheckedChange={(personalizedAds) => patch({ personalizedAds })}
                label={t("Personalised ads", "व्यक्तिगत विज्ञापन")}
              />
            </SettingRow>
            <SettingRow
              icon={Trash2}
              title={L("Clear saved data", "सेव किया डेटा हटाएँ")}
              description={L(
                "Reset all preferences on this device.",
                "इस डिवाइस पर सभी पसंद रीसेट करें।",
              )}
              lang={lang}
              tone="red"
            >
              <button
                type="button"
                onClick={() => setClearOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition"
              >
                {t("Clear data", "डेटा हटाएँ")}
              </button>
            </SettingRow>
          </SectionCard>

          {/* Support & about */}
          <SectionCard
            icon={Phone}
            title={L("Help & Support", "मदद और सहायता")}
            description={L(
              "People you can talk to when advice is not enough.",
              "जब सलाह काफ़ी न हो, तो इनसे बात करें।",
            )}
            tone="green"
            lang={lang}
          >
            <SettingRow
              icon={Crown}
              title={L("Upgrade to Premium", "प्रीमियम पर अपग्रेड")}
              description={L(
                "Expert support and advanced farm tools.",
                "विशेषज्ञ सहायता और उन्नत खेती टूल।",
              )}
              lang={lang}
              tone="amber"
            >
              <button
                type="button"
                onClick={() => setPremiumNote(true)}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#44a838] to-[#2f9e44] text-white text-xs font-bold shadow-sm hover:brightness-105 active:scale-95 transition"
              >
                {t("Upgrade", "अपग्रेड")}
              </button>
            </SettingRow>
            {premiumNote && (
              <div className="px-4 sm:px-5 py-3 flex items-start gap-2 text-[11px] text-kc-muted bg-amber-50/60">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span className="flex-1">
                  {t(
                    "Demo: Premium plans will be available once payments and accounts are connected.",
                    "डेमो: भुगतान और खाते जुड़ने पर प्रीमियम योजनाएँ उपलब्ध होंगी।",
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setPremiumNote(false)}
                  aria-label={t("Dismiss", "बंद करें")}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </SectionCard>

          {/* Account: log out & permanent deletion */}
          <SectionCard
            icon={UserRound}
            title={L("Your Account", "आपका खाता")}
            description={L(
              "Session controls and permanent account deletion.",
              "लॉगिन सेशन और खाते को स्थायी रूप से हटाएँ।",
            )}
            tone="red"
            lang={lang}
          >
            <SettingRow
              icon={LogOut}
              title={L("Log out", "लॉग आउट")}
              description={L("End this session on this device.", "इस डिवाइस पर सेशन समाप्त करें।")}
              lang={lang}
              tone="blue"
            >
              <button
                type="button"
                onClick={() => {
                  clearUser();
                  navigate({ to: "/login" });
                }}
                className="px-3.5 py-2 rounded-xl border border-kc-border bg-white text-xs font-bold text-kc-text hover:border-kc-green/50 hover:text-kc-green transition"
              >
                {t("Log out", "लॉग आउट")}
              </button>
            </SettingRow>
            <SettingRow
              icon={Trash2}
              title={L("Delete my account", "मेरा खाता हटाएँ")}
              description={L(
                "Permanently remove your account and all crops, tasks, soil reports, expenses, alerts and AI history. This cannot be undone.",
                "आपका खाता और सभी फसलें, कार्य, मिट्टी रिपोर्ट, खर्च, अलर्ट और AI इतिहास हमेशा के लिए हट जाएँगे। इसे वापस नहीं लिया जा सकता।",
              )}
              lang={lang}
              tone="red"
            >
              <button
                type="button"
                onClick={() => setDeleteAccountOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition"
              >
                {t("Delete account", "खाता हटाएँ")}
              </button>
            </SettingRow>
          </SectionCard>

          {/* Disclaimer */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
              {t(
                "Kisan Care is a private, independent platform, not affiliated with IMD, ICAR or any government agency. Preferences stay on this device; account and farm records are stored in the connected database and can be deleted any time from Your Account.",
                "किसान केयर एक निजी, स्वतंत्र प्लेटफ़ॉर्म है, IMD, ICAR या किसी सरकारी एजेंसी से संबद्ध नहीं है। पसंद इस डिवाइस पर रहती हैं; खाता और खेती रिकॉर्ड जुड़े डेटाबेस में रहते हैं और 'आपका खाता' से कभी भी हटाए जा सकते हैं।",
              )}
            </p>
          </div>
        </main>
      </div>

      {/* Edit profile sheet */}
      <Sheet open={profileOpen} onOpenChange={setProfileOpen}>
        <SheetContent
          side="right"
          className="w-full max-w-md rounded-tl-3xl rounded-bl-3xl p-0 bg-white"
        >
          <SheetHeader className="p-5 sm:p-6 border-b border-kc-border text-left">
            <SheetTitle className="text-lg font-extrabold text-kc-text">
              {t("Edit profile", "प्रोफ़ाइल संपादित करें")}
            </SheetTitle>
            <SheetDescription className="text-xs text-kc-muted">
              {t("Saved only on this device in the demo.", "डेमो में केवल इसी डिवाइस पर सेव होगा।")}
            </SheetDescription>
          </SheetHeader>
          <div className="p-5 sm:p-6 space-y-4">
            {[
              { key: "name" as const, label: t("Farmer name", "किसान का नाम") },
              { key: "phone" as const, label: t("Phone number", "फ़ोन नंबर") },
              { key: "village" as const, label: t("Village", "गाँव") },
              { key: "state" as const, label: t("State", "राज्य") },
            ].map((field) => (
              <label key={field.key} className="block">
                <span className="block text-xs font-bold text-kc-text mb-1.5">{field.label}</span>
                <input
                  value={draftProfile[field.key]}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, [field.key]: e.target.value }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-kc-border bg-white text-sm text-kc-text outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/15 transition"
                />
              </label>
            ))}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  patch({ profile: draftProfile });
                  setProfileOpen(false);
                }}
                className="flex-1 h-11 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 active:scale-[0.98] transition"
              >
                {t("Save profile", "प्रोफ़ाइल सेव करें")}
              </button>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="px-4 h-11 rounded-xl border border-kc-border bg-white text-sm font-bold text-kc-muted hover:bg-gray-50 transition"
              >
                {t("Cancel", "रद्द करें")}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Clear data confirmation */}
      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Clear all saved data?", "सभी सेव डेटा हटाएँ?")}</AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm">
              {t(
                "This resets language, units, alerts, theme and profile to defaults on this device.",
                "इससे इस डिवाइस पर भाषा, इकाइयाँ, चेतावनी, थीम और प्रोफ़ाइल डिफ़ॉल्ट हो जाएँगे।",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Cancel", "रद्द करें")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clearAllSettings();
                setSettings(DEFAULT_SETTINGS);
                setDraftProfile(DEFAULT_SETTINGS.profile);
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              {t("Yes, clear", "हाँ, हटाएँ")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Permanent account deletion confirmation */}
      <AlertDialog
        open={deleteAccountOpen}
        onOpenChange={(v) => {
          setDeleteAccountOpen(v);
          if (!v) setDeleteError("");
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Delete your account permanently?", "आपका खाता हमेशा के लिए हटाएँ?")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm leading-relaxed">
              {t(
                "This removes your account and all farm data from our database — crops, tasks, soil reports, expenses, notifications and AI history. This action cannot be undone. You can sign up again later with a fresh account.",
                "इससे आपका खाता और डेटाबेस से सभी खेती डेटा — फसलें, कार्य, मिट्टी रिपोर्ट, खर्च, सूचनाएँ और AI इतिहास — हमेशा के लिए हट जाएँगे। इसे वापस नहीं लिया जा सकता। आप बाद में नया खाता बना सकते हैं।",
              )}
            </AlertDialogDescription>
            {deleteError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {deleteError}
              </p>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingAccount}>
              {t("Cancel", "रद्द करें")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deletingAccount}
              onClick={async (e) => {
                e.preventDefault();
                setDeletingAccount(true);
                setDeleteError("");
                try {
                  const res = await del("/api/auth/account");
                  if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || "Could not delete account");
                  }
                  clearUser();
                  clearAllSettings();
                  window.localStorage.removeItem("kc-gps-location");
                  setDeleteAccountOpen(false);
                  navigate({ to: "/login" });
                } catch (err) {
                  setDeleteError(err instanceof Error ? err.message : "Could not delete account");
                } finally {
                  setDeletingAccount(false);
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              {deletingAccount
                ? t("Deleting...", "हटाया जा रहा है...")
                : t("Yes, delete my account", "हाँ, मेरा खाता हटाएँ")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
