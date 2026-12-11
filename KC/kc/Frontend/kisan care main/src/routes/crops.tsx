import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  Sprout,
  Plus,
  CalendarDays,
  Droplets,
  MapPin,
  HeartPulse,
  Trash2,
  Pencil,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Stethoscope,
  Sparkles,
  Check,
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
import { get, post, patch, del } from "@/lib/api";
import { loadSettings, SETTINGS_CHANGED_EVENT, type Language } from "@/lib/settings";
import { L, tr } from "@/lib/i18n";
import wheatImg from "@/assets/dashboard/crops/wheat.jpg";
import sugarcaneImg from "@/assets/dashboard/crops/sugarcane.jpg";
import onionImg from "@/assets/dashboard/crops/onion.jpg";
import tomatoImg from "@/assets/dashboard/crops/tomato.jpg";
import featureCropsImg from "@/assets/feature-crops.jpg";

export const Route = createFileRoute("/crops")({
  head: () => ({
    meta: [
      { title: "My Crops — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Manage your active crops, track growth stages, update crop health, and schedule field tasks.",
      },
    ],
  }),
  component: MyCropsPage,
});

interface CropRecord {
  id: string;
  name: string;
  variety: string;
  field_name: string;
  area: number;
  area_unit: string;
  sowing_date: string;
  expected_harvest_date: string | null;
  irrigation_type: string;
  stage: string;
  health_score: number;
  status: string;
  notes: string;
}

interface TaskRecord {
  id: string;
  crop_id: string | null;
  crop_name: string;
  title: string;
  task_type: string;
  due_date: string;
  priority: string;
  done: number;
}

const CROP_PRESETS = [
  "Wheat",
  "Rice",
  "Onion",
  "Tomato",
  "Sugarcane",
  "Soybean",
  "Cotton",
  "Potato",
  "Chilli",
  "Maize",
  "Groundnut",
  "Mustard",
];

const STAGES = [
  "Seedling",
  "Vegetative",
  "Flowering",
  "Maturity / Grain Filling",
  "Harvest Ready",
  "Harvested",
];

const IRRIGATIONS = ["Drip", "Sprinkler", "Canal / Flood", "Rainfed"];
const STATUSES = ["Healthy", "Needs Attention", "Critical"];

function cropImage(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("wheat")) return wheatImg;
  if (n.includes("sugar")) return sugarcaneImg;
  if (n.includes("onion")) return onionImg;
  if (n.includes("tomato")) return tomatoImg;
  return featureCropsImg;
}

function daysSince(dateStr: string): number {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
}

function MyCropsPage() {
  const [lang, setLang] = useState<Language>("en");
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add crop sheet
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cropName, setCropName] = useState("Wheat");
  const [customName, setCustomName] = useState("");
  const [variety, setVariety] = useState("");
  const [fieldName, setFieldName] = useState("Main Field");
  const [area, setArea] = useState("2");
  const [areaUnit, setAreaUnit] = useState("acre");
  const [sowingDate, setSowingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [irrigationType, setIrrigationType] = useState("Drip");
  const [notes, setNotes] = useState("");
  const [autoTasks, setAutoTasks] = useState(true);

  // Edit crop sheet
  const [editing, setEditing] = useState<CropRecord | null>(null);
  const [editStage, setEditStage] = useState("Vegetative");
  const [editHealth, setEditHealth] = useState(85);
  const [editStatus, setEditStatus] = useState("Healthy");
  const [editNotes, setEditNotes] = useState("");
  const [editArea, setEditArea] = useState("1");

  // Delete dialog
  const [deleting, setDeleting] = useState<CropRecord | null>(null);

  // Quick add task sheet
  const [taskCrop, setTaskCrop] = useState<CropRecord | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskType, setTaskType] = useState("Watering");
  const [taskDue, setTaskDue] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [taskPriority, setTaskPriority] = useState("Medium");

  const t = (en: string, hi: string) => tr(L(en, hi), lang);

  useEffect(() => {
    const s = loadSettings();
    setLang(s.language);
    setAreaUnit(s.areaUnit);
    const handler = () => {
      const next = loadSettings();
      setLang(next.language);
      setAreaUnit(next.areaUnit);
    };
    window.addEventListener(SETTINGS_CHANGED_EVENT, handler);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, handler);
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [cropsRes, tasksRes] = await Promise.all([get("/api/crops"), get("/api/tasks")]);
      if (!cropsRes.ok) throw new Error("Failed to load your crops");
      const cropsJson = await cropsRes.json();
      setCrops(Array.isArray(cropsJson) ? cropsJson : []);
      if (tasksRes.ok) {
        const tasksJson = await tasksRes.json();
        setTasks(Array.isArray(tasksJson) ? tasksJson : []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load crops");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddCrop(e: React.FormEvent) {
    e.preventDefault();
    const finalName = cropName === "__custom__" ? customName.trim() : cropName;
    if (!finalName || !sowingDate) return;
    setSaving(true);
    try {
      const res = await post("/api/crops", {
        name: finalName,
        variety,
        fieldName,
        area: Number(area || 1),
        areaUnit,
        sowingDate,
        irrigationType,
        notes,
        autoTasks,
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to add crop");
      }
      setAddOpen(false);
      setVariety("");
      setNotes("");
      setCustomName("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding crop");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(c: CropRecord) {
    setEditing(c);
    setEditStage(c.stage);
    setEditHealth(Number(c.health_score));
    setEditStatus(c.status);
    setEditNotes(c.notes || "");
    setEditArea(String(c.area));
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await patch(`/api/crops/${editing.id}`, {
        stage: editStage,
        healthScore: editHealth,
        status: editStatus,
        notes: editNotes,
        area: Number(editArea || editing.area),
      });
      if (!res.ok) throw new Error("Failed to update crop");
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleting) return;
    try {
      await del(`/api/crops/${deleting.id}`);
      setDeleting(null);
      await loadData();
    } catch {
      setDeleting(null);
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskCrop) return;
    setSaving(true);
    try {
      const res = await post("/api/tasks", {
        cropId: taskCrop.id,
        cropName: taskCrop.name,
        title: taskTitle.trim() || `${taskType} for ${taskCrop.name}`,
        taskType,
        dueDate: taskDue,
        priority: taskPriority,
      });
      if (res.ok) {
        setTaskCrop(null);
        setTaskTitle("");
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleTask(task: TaskRecord) {
    const res = await patch(`/api/tasks/${task.id}`, { done: !task.done });
    if (res.ok) {
      setTasks((prev) =>
        prev.map((tk) => (tk.id === task.id ? { ...tk, done: tk.done ? 0 : 1 } : tk)),
      );
    }
  }

  const totalArea = useMemo(
    () =>
      Math.round(
        crops.reduce((sum, c) => {
          const val = Number(c.area || 0);
          if (c.area_unit === areaUnit) return sum + val;
          return sum + (areaUnit === "hectare" ? val * 0.4047 : val * 2.471);
        }, 0) * 10,
      ) / 10,
    [crops, areaUnit],
  );

  const avgHealth = useMemo(() => {
    if (!crops.length) return 0;
    return Math.round(crops.reduce((s, c) => s + Number(c.health_score || 0), 0) / crops.length);
  }, [crops]);

  const pendingTaskCount = tasks.filter((tk) => !tk.done).length;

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
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-kc-text mb-1.5 flex items-center gap-3">
                <Sprout className="w-8 h-8 text-kc-green" />
                {t("My Crops", "मेरी फसलें")}
              </h1>
              <p className="text-sm sm:text-base text-kc-muted">
                {t(
                  "Track every field, growth stage, crop health and upcoming care tasks.",
                  "हर खेत, वृद्धि अवस्था, फसल स्वास्थ्य और आगामी काम को ट्रैक करें।",
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadData}
                className="p-2.5 rounded-xl border border-kc-border bg-white text-kc-muted hover:text-kc-green transition"
                aria-label={t("Refresh", "रिफ़्रेश")}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="h-11 px-4 sm:px-5 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 active:scale-[0.98] transition flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t("Add Crop", "फसल जोड़ें")}
              </button>
            </div>
          </div>

          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-kc-border p-4 shadow-2xs">
              <div className="text-xs font-medium text-kc-muted">
                {t("Active Crops", "सक्रिय फसलें")}
              </div>
              <div className="text-2xl font-extrabold text-kc-text mt-1">{crops.length}</div>
            </div>
            <div className="bg-white rounded-2xl border border-kc-border p-4 shadow-2xs">
              <div className="text-xs font-medium text-kc-muted">
                {t("Total Area", "कुल क्षेत्र")}
              </div>
              <div className="text-2xl font-extrabold text-kc-text mt-1">
                {totalArea}{" "}
                <span className="text-xs font-semibold text-kc-muted">
                  {areaUnit === "hectare" ? t("ha", "हेक्टेयर") : t("acres", "एकड़")}
                </span>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-kc-border p-4 shadow-2xs">
              <div className="text-xs font-medium text-kc-muted">
                {t("Average Health", "औसत स्वास्थ्य")}
              </div>
              <div className="text-2xl font-extrabold text-kc-green mt-1">
                {crops.length ? `${avgHealth}%` : "—"}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-kc-border p-4 shadow-2xs">
              <div className="text-xs font-medium text-kc-muted">
                {t("Pending Tasks", "बाकी काम")}
              </div>
              <div className="text-2xl font-extrabold text-kc-text mt-1">{pendingTaskCount}</div>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-72 rounded-2xl bg-gray-200/70" />
              ))}
            </div>
          ) : crops.length === 0 ? (
            <div className="rounded-3xl border border-kc-border bg-white p-8 sm:p-12 text-center shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-kc-green-light text-kc-green flex items-center justify-center mx-auto mb-4">
                <Sprout className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-kc-text">
                {t("No crops added yet", "अभी कोई फसल नहीं जोड़ी गई")}
              </h2>
              <p className="text-sm text-kc-muted max-w-md mx-auto mt-2 leading-relaxed">
                {t(
                  "Add the crops currently growing on your farm to track their stage, expected harvest date, health score, and watering reminders.",
                  "अपनी खेती में उगी फसलें जोड़ें ताकि उनकी अवस्था, कटाई तिथि, स्वास्थ्य स्कोर और सिंचाई याद रख सकें।",
                )}
              </p>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="mt-5 h-11 px-6 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t("Add Your First Crop", "पहली फसल जोड़ें")}
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {crops.map((crop) => {
                const days = daysSince(crop.sowing_date);
                const cropTasks = tasks.filter((tk) => tk.crop_id === crop.id && !tk.done);
                const statusBadge =
                  crop.status === "Critical"
                    ? "bg-red-50 text-red-700 border-red-200"
                    : crop.status === "Needs Attention"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-emerald-50 text-kc-green border-emerald-200";
                const barColor =
                  crop.health_score >= 75
                    ? "bg-kc-green"
                    : crop.health_score >= 50
                      ? "bg-amber-500"
                      : "bg-red-500";

                return (
                  <article
                    key={crop.id}
                    className="bg-white rounded-2xl border border-kc-border overflow-hidden shadow-xs hover:border-kc-green/50 transition flex flex-col"
                  >
                    <div className="relative h-36 bg-gray-100">
                      <img
                        src={cropImage(crop.name)}
                        alt={crop.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(crop)}
                          aria-label={`Edit ${crop.name}`}
                          className="w-8 h-8 rounded-lg bg-white/90 text-kc-text hover:text-kc-green flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(crop)}
                          aria-label={`Delete ${crop.name}`}
                          className="w-8 h-8 rounded-lg bg-white/90 text-red-600 hover:bg-red-50 flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-lg font-extrabold leading-tight truncate">
                            {crop.name}
                            {crop.variety ? ` · ${crop.variety}` : ""}
                          </h2>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs shrink-0">
                            {crop.area} {crop.area_unit}
                          </span>
                        </div>
                        <p className="text-[11px] text-white/85 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {crop.field_name}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge}`}
                        >
                          {crop.status}
                        </span>
                        <span className="text-xs font-bold text-kc-muted">{crop.stage}</span>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className="text-kc-muted flex items-center gap-1">
                            <HeartPulse className="w-3.5 h-3.5 text-kc-green" />
                            {t("Crop Health", "फसल स्वास्थ्य")}
                          </span>
                          <span className="text-kc-text">{crop.health_score}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor} transition-all`}
                            style={{ width: `${crop.health_score}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] bg-gray-50 rounded-xl p-2.5 text-kc-muted">
                        <div className="flex items-center gap-1.5">
                          <CalendarDays className="w-3.5 h-3.5 text-kc-green shrink-0" />
                          <span>
                            {t("Day", "दिन")} {days}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Droplets className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span className="truncate">{crop.irrigation_type}</span>
                        </div>
                        {crop.expected_harvest_date && (
                          <div className="col-span-2 text-[11px] text-kc-text font-medium">
                            {t("Est. Harvest:", "अनुमानित कटाई:")} {crop.expected_harvest_date}
                          </div>
                        )}
                      </div>

                      {crop.notes && (
                        <p className="text-xs text-kc-muted line-clamp-2">{crop.notes}</p>
                      )}

                      {cropTasks.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-gray-100">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-kc-muted">
                            {t("Upcoming Tasks", "आगामी काम")} ({cropTasks.length})
                          </p>
                          {cropTasks.slice(0, 2).map((tk) => (
                            <button
                              key={tk.id}
                              type="button"
                              onClick={() => handleToggleTask(tk)}
                              className="w-full flex items-center justify-between gap-2 text-left text-xs p-2 rounded-lg bg-emerald-50/50 hover:bg-emerald-50 transition cursor-pointer"
                            >
                              <span className="truncate font-medium text-kc-text">{tk.title}</span>
                              <span className="w-5 h-5 rounded-md border border-kc-green/40 bg-white flex items-center justify-center shrink-0 text-kc-green">
                                <Check className="w-3 h-3" />
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 mt-auto border-t border-gray-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTaskCrop(crop);
                            setTaskTitle("");
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-kc-green-light text-kc-green text-xs font-bold hover:bg-emerald-100 transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {t("Add Task", "काम जोड़ें")}
                        </button>
                        <Link
                          to="/crop-doctor"
                          className="py-2 px-3 rounded-xl border border-kc-border text-xs font-bold text-kc-text hover:border-kc-green/40 hover:text-kc-green transition flex items-center gap-1"
                        >
                          <Stethoscope className="w-3.5 h-3.5" />
                          {t("Scan", "स्कैन")}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Add Crop Sheet */}
      <Sheet open={addOpen} onOpenChange={setAddOpen}>
        <SheetContent
          side="right"
          className="w-full max-w-md rounded-tl-3xl rounded-bl-3xl p-0 bg-white overflow-y-auto"
        >
          <SheetHeader className="p-5 border-b border-kc-border text-left">
            <SheetTitle className="text-lg font-extrabold text-kc-text">
              {t("Add New Crop", "नई फसल जोड़ें")}
            </SheetTitle>
            <SheetDescription className="text-xs text-kc-muted">
              {t(
                "Saved directly to your Kisan Care account.",
                "सीधे आपके किसान केयर खाते में सेव होगा।",
              )}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleAddCrop} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Crop *", "फसल *")}
              </label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-kc-border bg-white text-sm font-semibold text-kc-text"
              >
                {CROP_PRESETS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="__custom__">{t("Other (custom crop)", "अन्य (कस्टम फसल)")}</option>
              </select>
            </div>

            {cropName === "__custom__" && (
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Crop Name *", "फसल का नाम *")}
                </label>
                <input
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Pomegranate, Banana"
                  className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Variety", "किस्म")}
                </label>
                <input
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  placeholder="e.g. Lokwan"
                  className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Field / Plot", "खेत / प्लॉट")}
                </label>
                <input
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  placeholder="Main Field"
                  className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Area", "क्षेत्रफल")}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Unit", "इकाई")}
                </label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-kc-border bg-white text-sm font-semibold"
                >
                  <option value="acre">{t("Acre", "एकड़")}</option>
                  <option value="hectare">{t("Hectare", "हेक्टेयर")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Sowing Date *", "बुवाई तिथि *")}
                </label>
                <input
                  type="date"
                  required
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-kc-text mb-1.5">
                  {t("Irrigation", "सिंचाई")}
                </label>
                <select
                  value={irrigationType}
                  onChange={(e) => setIrrigationType(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-kc-border bg-white text-sm font-semibold"
                >
                  {IRRIGATIONS.map((irr) => (
                    <option key={irr} value={irr}>
                      {irr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Notes (optional)", "नोट्स (वैकल्पिक)")}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t(
                  "Basal fertilizer applied, seed source, etc.",
                  "खाद, बीज की जानकारी आदि...",
                )}
                className="w-full p-3 rounded-xl border border-kc-border text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-kc-muted cursor-pointer">
              <input
                type="checkbox"
                checked={autoTasks}
                onChange={(e) => setAutoTasks(e.target.checked)}
                className="accent-kc-green"
              />
              {t(
                "Create an initial irrigation reminder automatically",
                "अपने आप शुरुआती सिंचाई रिमाइंडर बनाएँ",
              )}
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
            >
              {saving ? t("Saving...", "सेव हो रहा...") : t("Save Crop", "फसल सेव करें")}
            </button>
          </form>
        </SheetContent>
      </Sheet>

      {/* Edit Crop Sheet */}
      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent
          side="right"
          className="w-full max-w-md rounded-tl-3xl rounded-bl-3xl p-0 bg-white overflow-y-auto"
        >
          <SheetHeader className="p-5 border-b border-kc-border text-left">
            <SheetTitle className="text-lg font-extrabold text-kc-text">
              {t("Update Crop", "फसल अपडेट करें")} — {editing?.name}
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Growth Stage", "वृद्धि अवस्था")}
              </label>
              <select
                value={editStage}
                onChange={(e) => setEditStage(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-kc-border bg-white text-sm font-semibold"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Status", "स्थिति")}
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-kc-border bg-white text-sm font-semibold"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Health Score", "स्वास्थ्य स्कोर")}: {editHealth}%
              </label>
              <input
                type="range"
                min={10}
                max={100}
                value={editHealth}
                onChange={(e) => setEditHealth(Number(e.target.value))}
                className="w-full accent-kc-green"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Area", "क्षेत्रफल")}
              </label>
              <input
                type="number"
                step="0.1"
                value={editArea}
                onChange={(e) => setEditArea(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-kc-text mb-1.5">
                {t("Notes", "नोट्स")}
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-kc-border text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-kc-green text-white text-sm font-bold hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
            >
              {saving ? t("Updating...", "अपडेट हो रहा...") : t("Save Changes", "बदलाव सेव करें")}
            </button>
          </form>
        </SheetContent>
      </Sheet>

      {/* Quick Add Task Sheet */}
      <Sheet open={!!taskCrop} onOpenChange={(o) => !o && setTaskCrop(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl max-w-lg mx-auto p-5 bg-white">
          <SheetHeader className="text-left pb-2 border-b border-gray-100">
            <SheetTitle className="text-base font-extrabold">
              {t("Add Task for", "काम जोड़ें:")} {taskCrop?.name}
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={handleAddTask} className="space-y-3 pt-3">
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder={`${taskType} for ${taskCrop?.name || ""}`}
              className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={taskType}
                onChange={(e) => setTaskType(e.target.value)}
                className="h-11 px-2.5 rounded-xl border border-kc-border bg-white text-xs font-semibold"
              >
                <option value="Watering">Watering</option>
                <option value="Fertilizer">Fertilizer</option>
                <option value="Pesticide">Spray</option>
                <option value="Weeding">Weeding</option>
                <option value="Harvest">Harvest</option>
              </select>
              <input
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="h-11 px-2.5 rounded-xl border border-kc-border text-xs"
              />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value)}
                className="h-11 px-2.5 rounded-xl border border-kc-border bg-white text-xs font-semibold"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-kc-green text-white text-sm font-bold cursor-pointer"
            >
              {t("Save Task", "काम सेव करें")}
            </button>
          </form>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Remove crop?", "फसल हटाएँ?")} ({deleting?.name})
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "This will permanently delete this crop and its linked tasks from your farm log.",
                "यह फसल और उससे जुड़े काम स्थायी रूप से हटा दिए जाएँगे।",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Cancel", "रद्द करें")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              {t("Delete", "हटाएँ")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
