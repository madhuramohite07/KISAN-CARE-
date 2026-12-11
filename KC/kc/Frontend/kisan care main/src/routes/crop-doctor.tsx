import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  Stethoscope,
  ImageUp,
  ScanLine,
  Camera,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FlaskConical,
  Leaf,
  ShieldCheck,
  Clock,
  Phone,
  Bot,
  History,
  Copy,
  RotateCcw,
  ChevronRight,
  Info,
  Trash2,
  X,
} from "lucide-react";
import { L, tr, type Lang, type LocalizedText } from "@/lib/i18n";
import { loadSettings } from "@/lib/settings";
import { del, get, post } from "@/lib/api";

export const Route = createFileRoute("/crop-doctor")({
  head: () => ({
    meta: [
      { title: "Crop Doctor — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Upload a crop leaf photo for real AI-powered disease diagnosis, treatment steps, and safe dosage guidance.",
      },
    ],
  }),
  component: CropDoctorPage,
});

interface DiagnosisStep {
  title: LocalizedText;
  detail: LocalizedText;
  tip?: LocalizedText;
  warning?: LocalizedText;
}

interface DiagnosisResult {
  id: string;
  crop: LocalizedText;
  disease: LocalizedText;
  scientific: string;
  confidence: number;
  severity: "low" | "medium" | "high";
  severityLabel: LocalizedText;
  symptoms: LocalizedText[];
  steps: DiagnosisStep[];
  chemical: { name: string; dose: LocalizedText; timing: LocalizedText };
  organic: LocalizedText;
  donts: LocalizedText[];
  followUp: LocalizedText;
  createdAt?: string;
}

interface ScanHistoryEntry {
  id: string;
  crop: string;
  disease: LocalizedText;
  scientific: string;
  severity: string;
  confidence: number;
  createdAt: string;
  diagnosis: DiagnosisResult | null;
}

const SEVERITY_STYLE = {
  low: { color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
  medium: { color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  high: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
} as const;

/** Resize image on client so mobile camera photos upload fast over rural 4G. */
async function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format"));
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ base64: String(reader.result), mimeType: file.type || "image/jpeg" });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        resolve({ base64: dataUrl, mimeType: "image/jpeg" });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function CropDoctorPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [cropHint, setCropHint] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(
    null,
  );
  const [fileName, setFileName] = useState<string>("");
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  async function loadHistory() {
    try {
      const res = await get("/api/crop-doctor/history");
      if (res.ok) {
        const rows = await res.json();
        setHistory(Array.isArray(rows) ? rows : []);
      }
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    setLang(loadSettings().language);
    loadHistory();
  }, []);

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(
        t(
          "Please select a valid image file (JPG, PNG, WEBP).",
          "कृपया सही फ़ोटो चुनें (JPG, PNG, WEBP)।",
        ),
      );
      return;
    }
    setError(null);
    setCopied(false);
    setFileName(file.name);
    try {
      const compressed = await compressImageToBase64(file);
      setPreview(compressed.base64);
      setImagePayload(compressed);
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load photo");
    }
  }

  async function analyse() {
    if (scanning || !imagePayload) return;
    setScanning(true);
    setError(null);
    try {
      const res = await post("/api/crop-doctor/diagnose", {
        crop: cropHint.trim() || undefined,
        imageBase64: imagePayload.base64,
        mimeType: imagePayload.mimeType,
        lang,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Diagnosis failed");
      }
      setResult(data);
      loadHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to analyse image");
    } finally {
      setScanning(false);
    }
  }

  async function handleDeleteHistory(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    await del(`/api/crop-doctor/history/${id}`);
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }

  async function copyAdvice() {
    if (!result) return;
    const text = [
      `${tr(result.disease, lang)} (${result.scientific})`,
      `${t("Confidence", "विश्वसनीयता")}: ${result.confidence}%`,
      ...result.steps.map((s, i) => `${i + 1}. ${tr(s.title, lang)} — ${tr(s.detail, lang)}`),
      `${t("Chemical", "दवा")}: ${result.chemical.name} — ${tr(result.chemical.dose, lang)}`,
      tr(result.followUp, lang),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const sev = result
    ? SEVERITY_STYLE[result.severity] || SEVERITY_STYLE.medium
    : SEVERITY_STYLE.medium;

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
                <Stethoscope className="w-8 h-8 text-kc-green" />
                {t("Crop Doctor", "फसल डॉक्टर")}
              </h1>
              <p className="text-sm sm:text-base text-kc-muted">
                {t(
                  "Upload a leaf photo for real Gemini Vision disease identification and treatment steps.",
                  "असली AI विज़न जांच और इलाज के कदम जानने के लिए पत्ती की फ़ोटो अपलोड करें।",
                )}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100 text-xs font-bold text-kc-green">
              <Sparkles className="w-4 h-4" />
              {t("Live Gemini Vision AI", "लाइव Gemini विज़न AI")}
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-5 items-start">
            {/* Upload panel */}
            <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <ImageUp className="w-5 h-5 text-kc-green" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-kc-text leading-tight">
                    {t("Scan a leaf", "पत्ती स्कैन करें")}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-kc-muted">
                    {t(
                      "Take a clear close-up photo of the affected leaf.",
                      "संक्रमित पत्ती की साफ़ क्लोज़-अप फ़ोटो लें।",
                    )}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t(
                    "Crop name (optional, improves accuracy)",
                    "फसल का नाम (वैकल्पिक, बेहतर जांच के लिए)",
                  )}
                </label>
                <input
                  type="text"
                  value={cropHint}
                  onChange={(e) => setCropHint(e.target.value)}
                  placeholder={t(
                    "e.g. Tomato, Wheat, Onion, Rice",
                    "जैसे: टमाटर, गेहूँ, प्याज़, धान",
                  )}
                  className="w-full h-10 px-3 rounded-xl border border-kc-border text-sm focus:outline-none focus:border-kc-green"
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files[0]);
                }}
                onClick={() => fileRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
                className={`relative rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer transition min-h-[220px] flex items-center justify-center ${
                  dragging
                    ? "border-kc-green bg-emerald-50/60"
                    : "border-kc-green/30 bg-gray-50/60 hover:border-kc-green/60"
                }`}
              >
                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt={t("Uploaded crop leaf", "अपलोड की गई फसल की पत्ती")}
                      className="w-full h-56 sm:h-64 object-cover"
                    />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="max-w-[70%] truncate px-2.5 py-1.5 rounded-lg bg-white/90 text-[11px] font-bold text-kc-text backdrop-blur-sm">
                        {fileName}
                      </span>
                      {!scanning && (
                        <span className="px-2.5 py-1.5 rounded-lg bg-white/90 text-[11px] font-bold text-kc-green backdrop-blur-sm flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5" />
                          {t("Change", "बदलें")}
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-kc-green-light text-kc-green flex items-center justify-center mx-auto mb-3">
                      <Camera className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-bold text-kc-text">
                      {t(
                        "Tap to upload or capture leaf photo",
                        "फ़ोटो अपलोड करने या खींचने के लिए टैप करें",
                      )}
                    </p>
                    <p className="text-xs text-kc-muted mt-1">
                      {t(
                        "JPG, PNG or WEBP · drag & drop supported",
                        "JPG, PNG या WEBP · ड्रैग एंड ड्रॉप",
                      )}
                    </p>
                  </div>
                )}

                {scanning && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-full border-4 border-white/25 border-t-[#9BE33F] animate-spin" />
                    <p className="text-white text-sm font-bold flex items-center gap-2">
                      <ScanLine className="w-4 h-4" />
                      {t(
                        "Analysing leaf with Gemini Vision...",
                        "Gemini Vision से पत्ती का विश्लेषण हो रहा है...",
                      )}
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />

              <button
                type="button"
                onClick={analyse}
                disabled={scanning || !imagePayload}
                className="w-full h-11 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 active:scale-[0.98] transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ScanLine className="w-4 h-4" />
                {scanning
                  ? t("Scanning...", "स्कैन हो रहा...")
                  : t("Analyse Photo", "फ़ोटो का विश्लेषण करें")}
              </button>

              <div className="flex items-start gap-2 rounded-xl bg-sky-50 border border-sky-100 p-3">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-700" />
                <p className="text-[11px] text-sky-900 leading-relaxed">
                  {t(
                    "Tip: photograph one affected leaf in daylight, close-up, with spots clearly visible.",
                    "सुझाव: दिन की रोशनी में एक संक्रमित पत्ती का साफ़ क्लोज़-अप लें।",
                  )}
                </p>
              </div>
            </section>

            {/* Diagnosis result */}
            <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5 shadow-sm">
              {!result && !scanning ? (
                <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
                    <ScanLine className="w-7 h-7 text-kc-green" />
                  </div>
                  <h2 className="text-base font-extrabold text-kc-text">
                    {t("Ready for real leaf analysis", "असली पत्ती जांच के लिए तैयार")}
                  </h2>
                  <p className="text-xs sm:text-sm text-kc-muted max-w-xs">
                    {t(
                      "Upload a crop photo and tap ‘Analyse Photo’ — or select one of your past scans below.",
                      "फ़ोटो अपलोड करें और ‘फ़ोटो का विश्लेषण करें’ दबाएँ — या नीचे अपने पिछले स्कैन देखें।",
                    )}
                  </p>
                </div>
              ) : scanning ? (
                <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-kc-green animate-pulse" />
                  </div>
                  <p className="text-sm font-bold text-kc-text">
                    {t(
                      "Identifying symptoms & treatment...",
                      "लक्षण और इलाज की पहचान हो रही है...",
                    )}
                  </p>
                </div>
              ) : (
                result && (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold border"
                            style={{
                              color: sev.color,
                              backgroundColor: sev.bg,
                              borderColor: sev.border,
                            }}
                          >
                            {tr(result.severityLabel, lang)}
                          </span>
                          <span className="text-[11px] font-bold text-kc-muted">
                            {tr(result.crop, lang)}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-kc-text mt-2 leading-tight">
                          {tr(result.disease, lang)}
                        </h2>
                        {result.scientific && (
                          <p className="text-[11px] italic text-kc-muted mt-0.5">
                            {result.scientific}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={copyAdvice}
                        className="px-3 py-2 rounded-xl border border-kc-border bg-white text-xs font-bold text-kc-muted hover:text-kc-green hover:border-kc-green/40 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        {copied ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-kc-green" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copied ? t("Copied", "कॉपी हुआ") : t("Copy advice", "सलाह कॉपी करें")}
                      </button>
                    </div>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-kc-muted">
                          {t("AI confidence", "AI विश्वसनीयता")}
                        </span>
                        <span className="text-kc-green">{result.confidence}%</span>
                      </div>
                      <div className="mt-2 h-3 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${result.confidence}%`,
                            background: "linear-gradient(90deg,#44a838,#2f9e44)",
                          }}
                        />
                      </div>
                    </div>

                    {result.symptoms.length > 0 && (
                      <div className="mt-5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-kc-muted mb-2">
                          {t("Observed symptoms", "देखे गए लक्षण")}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {result.symptoms.map((s) => (
                            <span
                              key={s.en}
                              className="px-2.5 py-1.5 rounded-lg bg-gray-50 border border-kc-border/60 text-[11px] font-semibold text-kc-text flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-kc-green shrink-0" />
                              {tr(s, lang)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.steps.length > 0 && (
                      <div className="mt-5 space-y-3">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-kc-muted">
                          {t("Step-by-step action plan", "कदम-दर-कदम कार्रवाई")}
                        </p>
                        {result.steps.map((step, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 sm:p-4 rounded-2xl border border-kc-border bg-white flex items-start gap-3"
                          >
                            <div
                              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white font-extrabold text-sm shadow-sm"
                              style={{ background: "linear-gradient(135deg,#44a838,#2f9e44)" }}
                            >
                              {idx + 1}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <h3 className="text-sm font-extrabold text-kc-text leading-snug">
                                {tr(step.title, lang)}
                              </h3>
                              <p className="text-xs sm:text-sm text-kc-muted leading-relaxed">
                                {tr(step.detail, lang)}
                              </p>
                              {step.tip?.en && (
                                <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  {tr(step.tip, lang)}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )
              )}
            </section>
          </div>

          {result && !scanning && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
                      <FlaskConical className="w-4 h-4 text-blue-600" />
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-kc-text">
                      {t("Chemical option", "रासायनिक उपाय")}
                    </h2>
                  </div>
                  <p className="text-sm font-bold text-blue-800">{result.chemical.name}</p>
                  <div className="mt-2 space-y-1.5 text-xs text-kc-text">
                    <p className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-600" />
                      <span>
                        <b>{t("Dose", "मात्रा")}:</b> {tr(result.chemical.dose, lang)}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-600" />
                      <span>
                        <b>{t("When", "कब")}:</b> {tr(result.chemical.timing, lang)}
                      </span>
                    </p>
                  </div>
                  <p className="mt-3 text-[11px] text-blue-900/80 flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    {t(
                      "Wear gloves & mask. Read and follow the product label.",
                      "दस्ताने और मास्क पहनें। उत्पाद का लेबल पढ़ें।",
                    )}
                  </p>
                </section>

                <section className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
                      <Leaf className="w-4 h-4 text-kc-green" />
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-kc-text">
                      {t("Organic option", "जैविक उपाय")}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-kc-text leading-relaxed">
                    {tr(result.organic, lang)}
                  </p>
                  {result.donts.length > 0 && (
                    <div className="mt-4 rounded-xl bg-white/70 border border-emerald-100 p-3">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-red-700 mb-1.5">
                        {t("Avoid this", "यह न करें")}
                      </p>
                      <ul className="space-y-1.5">
                        {result.donts.map((d) => (
                          <li
                            key={d.en}
                            className="text-[11px] text-kc-text flex items-start gap-1.5"
                          >
                            <X className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />
                            {tr(d, lang)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <section className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 sm:p-5 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0">
                    <RotateCcw className="w-5 h-5 text-amber-700" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-kc-text">
                      {t("Follow-up check", "फ़ॉलो-अप जाँच")}
                    </h2>
                    <p className="text-xs sm:text-sm text-kc-text leading-relaxed mt-1">
                      {tr(result.followUp, lang)}
                    </p>
                  </div>
                </section>

                <section className="rounded-2xl border border-kc-border bg-white p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-kc-green" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-extrabold text-kc-text">
                        {t("Confirm with an agronomist", "कृषि विशेषज्ञ से पुष्टि करें")}
                      </h2>
                      <p className="text-[11px] text-kc-muted mt-0.5">
                        {t(
                          "Kisan Call Centre (toll-free) or ask AI Kisan.",
                          "किसान कॉल सेंटर (टोल-फ्री) या AI किसान से पूछें।",
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <a
                          href="tel:18001801551"
                          className="px-3 py-2 rounded-xl bg-kc-green text-white text-[11px] font-bold hover:brightness-105 transition"
                        >
                          1800-180-1551
                        </a>
                        <Link
                          to="/ai-assistant"
                          className="px-3 py-2 rounded-xl border border-kc-border text-[11px] font-bold text-kc-text hover:border-kc-green/40 hover:text-kc-green transition flex items-center gap-1.5"
                        >
                          <Bot className="w-3.5 h-3.5" />
                          {t("Ask AI Kisan", "AI किसान से पूछें")}
                        </Link>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}

          {/* Real saved scan history from Neon */}
          <section>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                <History className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-kc-text leading-tight">
                  {t("Your Scan History", "आपका स्कैन इतिहास")}
                </h2>
                <p className="text-[11px] sm:text-xs text-kc-muted">
                  {t("Saved automatically to your account.", "आपके खाते में अपने आप सेव।")}
                </p>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="rounded-2xl border border-kc-border bg-white p-6 text-center text-xs text-kc-muted">
                {t(
                  "No leaf scans saved yet. Upload a photo above to run your first AI diagnosis.",
                  "अभी तक कोई स्कैन नहीं। पहला AI निदान करने के लिए ऊपर फ़ोटो अपलोड करें।",
                )}
              </div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-3">
                {history.map((h) => (
                  <div
                    key={h.id}
                    onClick={() => h.diagnosis && setResult(h.diagnosis)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && h.diagnosis && setResult(h.diagnosis)}
                    className="group flex items-center gap-3 p-3.5 rounded-2xl border border-kc-border bg-white hover:border-kc-green/40 hover:bg-emerald-50/30 transition text-left cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-kc-green-light text-kc-green flex items-center justify-center shrink-0">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-kc-text truncate group-hover:text-kc-green transition">
                        {tr(h.disease, lang)}
                      </p>
                      <p className="text-[10px] text-kc-muted mt-0.5">
                        {h.crop} · {h.confidence}% · {new Date(h.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteHistory(h.id, e)}
                      aria-label="Delete scan"
                      className="p-1.5 text-gray-300 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-kc-muted shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
              {t(
                "AI diagnosis is decision-support — always confirm with your Krishi Vigyan Kendra or a qualified agronomist before spraying chemicals, and follow the product label.",
                "AI निदान सहायता के लिए है — दवा छिड़काव से पहले हमेशा अपने कृषि विज्ञान केंद्र या कृषि विशेषज्ञ से पुष्टि करें और पैकेट लेबल पढ़ें।",
              )}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
