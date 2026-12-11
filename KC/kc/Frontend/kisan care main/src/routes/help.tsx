import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  LifeBuoy,
  Search,
  Bot,
  Users,
  MessageSquareText,
  RefreshCw,
  Bell,
  Languages,
  ChevronRight,
  Send,
  CheckCircle2,
  BookOpen,
  CloudSun,
  Stethoscope,
  Landmark,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { L, tr, type Lang } from "@/lib/i18n";
import { loadSettings } from "@/lib/settings";
import { FAQS, FAQ_GROUP_LABEL, HELP_TOPICS, type Faq } from "@/lib/helpData";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Find answers about weather, crops, notifications, mandi prices, schemes, privacy and profile settings. Contact Kisan Care support.",
      },
    ],
  }),
  component: HelpPage,
});

const QUICK_CARDS = [
  {
    id: "ai",
    icon: Bot,
    title: L("Ask AI Kisan", "AI किसान से पूछें"),
    desc: L("Instant answers to farming questions", "खेती के सवालों के तुरंत जवाब"),
    to: "/ai-assistant",
    tone: "#2f9e44",
  },
  {
    id: "community",
    icon: Users,
    title: L("Ask the community", "समुदाय से पूछें"),
    desc: L("Learn from nearby farmers", "आस-पास के किसानों से सीखें"),
    to: "/community",
    tone: "#7c3aed",
  },
  {
    id: "guides",
    icon: BookOpen,
    title: L("Farming guides", "खेती मार्गदर्शिकाएँ"),
    desc: L("Step-by-step field instructions", "कदम-दर-कदम खेत निर्देश"),
    to: "/guides",
    tone: "#d97706",
  },
] as const;

const TOPIC_ICON = { refresh: RefreshCw, bell: Bell, language: Languages } as const;

const QUICK_LINKS = [
  { label: L("Weather", "मौसम"), to: "/weather", icon: CloudSun },
  { label: L("Crop Doctor", "फसल डॉक्टर"), to: "/crop-doctor", icon: Stethoscope },
  { label: L("Government Schemes", "सरकारी योजनाएँ"), to: "/schemes", icon: Landmark },
  { label: L("Settings", "सेटिंग्स"), to: "/settings", icon: Settings2 },
] as const;

function HelpPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  useEffect(() => {
    setLang(loadSettings().language);
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.question.en.toLowerCase().includes(q) ||
        f.question.hi.includes(q) ||
        f.answer.en.toLowerCase().includes(q) ||
        f.answer.hi.includes(q),
    );
  }, [query]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_TOPICS;
    return HELP_TOPICS.filter(
      (topic) =>
        topic.title.en.toLowerCase().includes(q) ||
        topic.title.hi.includes(q) ||
        topic.summary.en.toLowerCase().includes(q) ||
        tr(topic.summary, lang).includes(q),
    );
  }, [query, lang]);

  const groups = Object.keys(FAQ_GROUP_LABEL) as Faq["group"][];

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-5xl w-full mx-auto pb-20 sm:pb-24 lg:pb-10 space-y-5">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-kc-text mb-2 flex items-center gap-3">
              <LifeBuoy className="w-8 h-8 text-kc-green" />
              {t("Help & Support", "मदद और सहायता")}
            </h1>
            <p className="text-sm sm:text-base text-kc-muted">
              {t(
                "Answers to common questions, quick fixes and ways to reach us.",
                "आम सवालों के जवाब, जल्दी ठीक करने के तरीके और हमसे संपर्क।",
              )}
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                "Search help (language, alerts, weather...)",
                "मदद खोजें (भाषा, चेतावनी, मौसम...)",
              )}
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-white border border-kc-border text-sm text-kc-text placeholder:text-gray-400 outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/15 transition"
            />
          </div>

          {/* Quick cards */}
          <section>
            <h2 className="text-sm font-extrabold text-kc-text mb-3">
              {t("Get help fast", "जल्दी मदद पाएँ")}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {QUICK_CARDS.map((card) => {
                const Icon = card.icon;
                const isPhone = card.to.startsWith("tel:");
                const cls =
                  "group rounded-2xl border border-kc-border bg-white p-4 shadow-sm hover:border-kc-green/40 hover:shadow-md transition flex flex-col h-full";
                const inner = (
                  <>
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        background: `color-mix(in oklab, ${card.tone} 12%, var(--color-card))`,
                        color: card.tone,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-kc-text leading-snug group-hover:text-kc-green transition">
                      {tr(card.title, lang)}
                    </h3>
                    <p className="mt-1 text-[11px] text-kc-muted leading-snug flex-1">
                      {tr(card.desc, lang)}
                    </p>
                    <span className="mt-3 flex items-center gap-1 text-[11px] font-bold text-kc-green">
                      {isPhone ? card.to : t("Open", "खोलें")}
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </>
                );
                return isPhone ? (
                  <a key={card.id} href={card.to} className={cls}>
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={card.id}
                    to={card.to as Exclude<(typeof card)["to"], `tel:${string}`>}
                    className={cls}
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Troubleshooting */}
          {filteredTopics.length > 0 && (
            <section>
              <h2 className="text-sm font-extrabold text-kc-text mb-3">
                {t("Quick fixes", "जल्दी ठीक करें")}
              </h2>
              <div className="grid md:grid-cols-3 gap-3">
                {filteredTopics.map((topic) => {
                  const Icon = TOPIC_ICON[topic.icon];
                  return (
                    <article
                      key={topic.id}
                      className="rounded-2xl border border-kc-border bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-sky-600" />
                        </div>
                        <h3 className="text-sm font-extrabold text-kc-text leading-snug">
                          {tr(topic.title, lang)}
                        </h3>
                      </div>
                      <p className="mt-2 text-[11px] text-kc-muted">{tr(topic.summary, lang)}</p>
                      <ol className="mt-3 space-y-2">
                        {topic.steps.map((step, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-[11px] text-kc-text leading-snug"
                          >
                            <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-50 text-kc-green font-extrabold text-[10px] flex items-center justify-center">
                              {i + 1}
                            </span>
                            {tr(step, lang)}
                          </li>
                        ))}
                      </ol>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* FAQ */}
          <section>
            <h2 className="text-sm font-extrabold text-kc-text mb-3">
              {t("Frequently asked questions", "अक्सर पूछे जाने वाले सवाल")}
              <span className="ml-2 text-[11px] font-bold text-kc-muted">
                ({filteredFaqs.length})
              </span>
            </h2>
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-kc-border bg-white p-8 text-center">
                <Search className="w-7 h-7 mx-auto mb-2 text-kc-muted" />
                <p className="text-sm font-bold text-kc-text">
                  {t("No matching answers", "कोई मिलता जवाब नहीं")}
                </p>
                <p className="text-xs text-kc-muted mt-1">
                  {t(
                    "Try a different word or use the form below.",
                    "दूसरा शब्द आज़माएँ या नीचे फ़ॉर्म भरें।",
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map((group) => {
                  const items = filteredFaqs.filter((f) => f.group === group);
                  if (!items.length) return null;
                  return (
                    <div
                      key={group}
                      className="rounded-2xl border border-kc-border bg-white overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 py-3 border-b border-kc-border/60 bg-gray-50/60">
                        <h3 className="text-xs font-extrabold text-kc-text">
                          {tr(FAQ_GROUP_LABEL[group], lang)}
                        </h3>
                      </div>
                      <Accordion type="single" collapsible className="px-4 sm:px-5">
                        {items.map((faq) => (
                          <AccordionItem
                            key={faq.id}
                            value={faq.id}
                            className="border-b border-kc-border/60 last:border-0"
                          >
                            <AccordionTrigger className="text-left text-sm font-bold text-kc-text hover:no-underline py-4">
                              {tr(faq.question, lang)}
                            </AccordionTrigger>
                            <AccordionContent className="text-xs sm:text-sm text-kc-muted leading-relaxed pb-4">
                              {tr(faq.answer, lang)}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Contact form */}
          <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                <MessageSquareText className="w-5 h-5 text-kc-green" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-kc-text leading-tight">
                  {t("Still need help?", "अभी भी मदद चाहिए?")}
                </h2>
                <p className="text-[11px] sm:text-xs text-kc-muted mt-0.5">
                  {t(
                    "This opens an email draft in your email app. Your message is not submitted until you send that email.",
                    "इससे आपके ईमेल ऐप में ड्राफ्ट खुलेगा। ईमेल भेजने के बाद ही संदेश हम तक पहुँचेगा।",
                  )}
                </p>
              </div>
            </div>

            {sent ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-kc-green" />
                <div>
                  <p className="text-sm font-extrabold text-kc-text">
                    {t("Email draft opened", "ईमेल ड्राफ्ट खुला")}
                  </p>
                  <p className="text-xs text-kc-muted mt-1">
                    {t(
                      "Send the draft from your email app. If it did not open, email madhuramohite36@gmail.com directly.",
                      "अपने ईमेल ऐप से ड्राफ्ट भेजें। यदि ऐप नहीं खुला, तो madhuramohite36@gmail.com पर सीधे ईमेल करें।",
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setMessage("");
                      setEmail("");
                    }}
                    className="mt-3 px-3 py-2 rounded-xl border border-kc-border bg-white text-xs font-bold text-kc-text hover:border-kc-green/40 transition"
                  >
                    {t("Write another", "दूसरा संदेश लिखें")}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (message.trim()) {
                    const body = encodeURIComponent(
                      "Reply email: " + (email.trim() || "not provided") + "\n\n" + message.trim(),
                    );
                    window.location.href =
                      "mailto:madhuramohite36@gmail.com?subject=Kisan%20Care%20support%20request&body=" +
                      body;
                    setSent(true);
                  }
                }}
                className="space-y-3"
              >
                <label className="block">
                  <span className="block text-xs font-bold text-kc-text mb-1.5">
                    {t("Email (optional)", "ईमेल (वैकल्पिक)")}
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email for a reply"
                    className="w-full h-11 px-3.5 rounded-xl border border-kc-border bg-white text-sm text-kc-text outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/15 transition"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-bold text-kc-text mb-1.5">
                    {t("How can we help?", "हम कैसे मदद कर सकते हैं?")}
                  </span>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    required
                    placeholder={t(
                      "Describe the problem or your question...",
                      "समस्या या सवाल लिखें...",
                    )}
                    className="w-full p-3.5 rounded-xl border border-kc-border bg-white text-sm text-kc-text placeholder:text-gray-400 outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/15 transition resize-y"
                  />
                </label>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 active:scale-[0.98] transition flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {t("Send message", "संदेश भेजें")}
                </button>
              </form>
            )}
          </section>

          {/* Quick links */}
          <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
            <h2 className="text-sm font-extrabold text-kc-text mb-3">
              {t("Explore more", "और देखें")}
            </h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="group flex items-center gap-3 p-3 rounded-xl border border-kc-border hover:border-kc-green/40 hover:bg-emerald-50/40 transition"
                  >
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-kc-green" />
                    </div>
                    <span className="flex-1 text-xs font-bold text-kc-text group-hover:text-kc-green transition">
                      {tr(link.label, lang)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-kc-muted" />
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Disclaimer */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
              {t(
                "Kisan Care is a private, independent platform and is not affiliated with IMD, ICAR or any government agency. Government helplines and official links are provided only for your convenience. Demo content is informational and does not replace expert advice.",
                "किसान केयर एक निजी, स्वतंत्र प्लेटफ़ॉर्म है और IMD, ICAR या किसी सरकारी एजेंसी से संबद्ध नहीं है। सरकारी हेल्पलाइन और आधिकारिक लिंक केवल आपकी सुविधा के लिए दिए गए हैं। डेमो सामग्री सूचनात्मक है और विशेषज्ञ सलाह का विकल्प नहीं है।",
              )}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
