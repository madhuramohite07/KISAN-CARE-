import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import { FlaskConical, Info, Trash2 } from "lucide-react";
import { del, get, post } from "@/lib/api";

export const Route = createFileRoute("/soil")({
  head: () => ({
    meta: [
      { title: "Soil Records — Kisan Care" },
      {
        name: "description",
        content:
          "Save your soil test values and view a rule-based summary. Kisan Care does not certify soil labs or prescribe fertilizer doses.",
      },
    ],
  }),
  component: SoilHealthPage,
});

interface SoilReport {
  id: string;
  plotName: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  moisture: number;
  healthScore: number;
  status: string;
  verdict: string;
  recommendations: { title: string; detail: string }[];
  reportDate: string;
}

const initialValues = {
  plotName: "",
  ph: "",
  nitrogen: "",
  phosphorus: "",
  potassium: "",
  moisture: "",
};

function SoilHealthPage() {
  const [values, setValues] = useState(initialValues);
  const [reports, setReports] = useState<SoilReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showLabInfo, setShowLabInfo] = useState(false);

  async function loadReports() {
    try {
      const response = await get("/api/soil/reports");
      if (!response.ok) throw new Error("Could not load soil records.");
      setReports(await response.json());
      setError("");
    } catch {
      setError("Could not load your saved soil records. Check your connection and sign-in.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReports();
  }, []);

  async function saveReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await post("/api/soil/reports", {
        plotName: values.plotName.trim() || "My field",
        ph: Number(values.ph),
        nitrogen: Number(values.nitrogen),
        phosphorus: Number(values.phosphorus),
        potassium: Number(values.potassium),
        moisture: values.moisture === "" ? undefined : Number(values.moisture),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Could not save this soil record.");
        return;
      }
      setValues(initialValues);
      setNotice("Soil values saved to your Kisan Care account.");
      await loadReports();
    } catch {
      setError("Could not connect to the server. Your soil values were not saved.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteReport(reportId: string) {
    if (!window.confirm("Delete this soil record?")) return;
    try {
      const response = await del("/api/soil/reports/" + reportId);
      if (!response.ok) {
        setError("Could not delete this soil record.");
        return;
      }
      setReports((current) => current.filter((report) => report.id !== reportId));
    } catch {
      setError("Could not connect to the server.");
    }
  }

  const fields: {
    key: keyof typeof initialValues;
    label: string;
    unit: string;
    min: number;
    max: number;
    step: string;
  }[] = [
    { key: "ph", label: "Soil pH", unit: "0–14", min: 0, max: 14, step: "0.1" },
    { key: "nitrogen", label: "Nitrogen (N)", unit: "kg/ha", min: 0, max: 1000, step: "1" },
    { key: "phosphorus", label: "Phosphorus (P)", unit: "kg/ha", min: 0, max: 1000, step: "1" },
    { key: "potassium", label: "Potassium (K)", unit: "kg/ha", min: 0, max: 1000, step: "1" },
    { key: "moisture", label: "Moisture", unit: "% (optional)", min: 0, max: 100, step: "1" },
  ];

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <DashboardHeader />
        <main className="mx-auto w-full max-w-[1100px] flex-1 space-y-5 p-4 pb-20 sm:p-6 sm:pb-24 lg:p-7">
          <header>
            <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
              <FlaskConical className="h-6 w-6 text-kc-green" /> Soil Records
            </h1>
            <p className="mt-1 text-xs text-kc-muted sm:text-sm">
              Enter values from a soil laboratory report and save them to your account.
            </p>
          </header>

          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              The summary is a broad rule-based estimate, not an AI diagnosis, official Soil Health
              Card, laboratory result or fertilizer prescription. Interpretation depends on crop,
              soil, region and test method. Confirm any treatment or dose with a qualified local
              agronomist or soil laboratory.
            </p>
          </div>

          <section className="rounded-2xl border border-kc-border bg-white p-4 shadow-xs sm:p-6">
            <h2 className="text-base font-bold">Save soil test values</h2>
            <form onSubmit={saveReport} className="mt-4 space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-kc-muted">
                  Field or plot name (optional)
                </span>
                <input
                  value={values.plotName}
                  maxLength={100}
                  onChange={(event) => setValues({ ...values, plotName: event.target.value })}
                  className="h-11 w-full rounded-xl border border-kc-border px-3 text-sm outline-none focus:border-kc-green"
                  placeholder="My field"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map((field) => (
                  <label key={field.key} className="block">
                    <span className="mb-1 block text-xs font-semibold text-kc-muted">
                      {field.label} <span className="font-normal">({field.unit})</span>
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      required={field.key !== "moisture"}
                      value={values[field.key]}
                      onChange={(event) =>
                        setValues({ ...values, [field.key]: event.target.value })
                      }
                      className="h-11 w-full rounded-xl border border-kc-border px-3 text-sm outline-none focus:border-kc-green"
                    />
                  </label>
                ))}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-kc-green px-5 py-3 text-sm font-bold text-white transition hover:bg-[#28883a] disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save soil values"}
              </button>
            </form>
            {notice && (
              <p role="status" className="mt-3 text-sm text-kc-green">
                {notice}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {error}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-kc-border bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold">Your saved soil records</h2>
                <p className="mt-1 text-xs text-kc-muted">
                  Private to your account; delete any record below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLabInfo((current) => !current)}
                className="self-start rounded-xl border border-kc-border px-3 py-2 text-xs font-semibold text-kc-green hover:bg-kc-green-light"
              >
                {showLabInfo ? "Hide lab information" : "About soil labs"}
              </button>
            </div>
            {showLabInfo && (
              <p className="mt-3 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-kc-muted">
                Kisan Care does not employ, certify, list or book soil-testing assistants. Contact a
                local government agriculture office, Krishi Vigyan Kendra or laboratory through its
                official channel and verify fees and credentials directly. Do not send Aadhaar, bank
                details, OTPs or money to anyone claiming to represent Kisan Care.
              </p>
            )}
            {loading ? (
              <p className="py-6 text-sm text-kc-muted">Loading your records…</p>
            ) : reports.length === 0 ? (
              <p className="py-6 text-sm text-kc-muted">No saved soil records yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {reports.map((report) => (
                  <article key={report.id} className="rounded-xl border border-kc-border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold">{report.plotName}</h3>
                        <p className="mt-0.5 text-xs text-kc-muted">
                          {report.reportDate} · Rule-based indicator: {report.status} (
                          {report.healthScore}/100)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteReport(report.id)}
                        className="rounded-lg p-2 text-kc-muted hover:bg-red-50 hover:text-red-700"
                        aria-label={"Delete soil record for " + report.plotName}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-3 text-sm text-kc-text">{report.verdict}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-kc-muted sm:grid-cols-5">
                      <span>pH: {report.ph}</span>
                      <span>N: {report.nitrogen} kg/ha</span>
                      <span>P: {report.phosphorus} kg/ha</span>
                      <span>K: {report.potassium} kg/ha</span>
                      <span>Moisture: {report.moisture}%</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
