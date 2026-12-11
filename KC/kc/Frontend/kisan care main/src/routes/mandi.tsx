import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Clock,
  MapPin,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Plus,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { get, getToken, post } from "@/lib/api";

export const Route = createFileRoute("/mandi")({
  head: () => ({
    meta: [
      { title: "Mandi Bhav — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Live market prices from APMC mandis. Compare crop rates, track 7-day price trends, and find best selling markets.",
      },
    ],
  }),
  component: MandiPage,
});

interface MandiPriceItem {
  id: string;
  crop: string;
  category: string;
  market: string;
  state: string;
  pricePerQuintal: number;
  change: number;
  lastUpdated: string;
  bestMandi: string;
  bestPrice: number;
  history7Days: number[];
  source?: string;
}

const categories = ["All", "Vegetables", "Grains", "Pulses", "Cash Crops"] as const;

function Sparkline({ data, isPositive }: { data: number[]; isPositive: boolean }) {
  const safeData = data.length >= 2 ? data : [data[0] || 0, data[0] || 0];
  const min = Math.min(...safeData);
  const max = Math.max(...safeData);
  const range = max - min || 1;
  const width = 120;
  const height = 36;

  const points = safeData
    .map((val, idx) => {
      const x = (idx / (safeData.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");

  const color = isPositive ? "#2F9E44" : "#EF4444";

  return (
    <svg width={width} height={height} className="overflow-visible select-none">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

function MandiPage() {
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<MandiPriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All Mandis");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"price-desc" | "price-asc" | "change-desc">("price-desc");
  const [selectedCrop, setSelectedCrop] = useState<MandiPriceItem | null>(null);

  // Report local mandi price sheet
  const [reportOpen, setReportOpen] = useState(false);
  const [repCrop, setRepCrop] = useState("");
  const [repCategory, setRepCategory] = useState("Vegetables");
  const [repMarket, setRepMarket] = useState("");
  const [repPrice, setRepPrice] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadMandi() {
    setLoading(true);
    try {
      const res = await get("/api/mandi");
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setMounted(true);
    loadMandi();
  }, []);

  const districts = useMemo(() => {
    const base = new Set(["All Mandis", "Pune", "Nashik", "Latur", "Solapur", "Kolhapur"]);
    items.forEach((i) => {
      const first = i.market.split(",")[0]?.trim();
      if (first) base.add(first);
    });
    return Array.from(base).slice(0, 12);
  }, [items]);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
        const matchesDistrict =
          selectedDistrict === "All Mandis" ||
          item.market.toLowerCase().includes(selectedDistrict.toLowerCase());
        const matchesSearch =
          item.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.market.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesDistrict && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-desc") return b.pricePerQuintal - a.pricePerQuintal;
        if (sortBy === "price-asc") return a.pricePerQuintal - b.pricePerQuintal;
        if (sortBy === "change-desc") return b.change - a.change;
        return 0;
      });
  }, [items, selectedCategory, selectedDistrict, searchQuery, sortBy]);

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!repCrop.trim() || !repMarket.trim() || !repPrice) return;
    setSaving(true);
    try {
      const res = await post("/api/mandi/report", {
        crop: repCrop.trim(),
        category: repCategory,
        market: repMarket.trim(),
        pricePerQuintal: Number(repPrice),
      });
      if (res.ok) {
        setReportOpen(false);
        setRepCrop("");
        setRepMarket("");
        setRepPrice("");
        await loadMandi();
      }
    } finally {
      setSaving(false);
    }
  }

  const latestSyncLabel = items[0]?.lastUpdated
    ? `Synced ${new Date(items[0].lastUpdated).toLocaleDateString()}`
    : "Database live";

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 space-y-5 max-w-[1400px] w-full mx-auto pb-20 sm:pb-24 lg:pb-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-kc-text tracking-tight">
                  Mandi Bhav
                </h1>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-kc-green bg-kc-green-light px-2.5 py-0.5 rounded-full">
                  <Clock className="w-3 h-3" /> {latestSyncLabel}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
                APMC mandi rates stored in backend database & community price reports
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <MapPin className="w-4 h-4 text-kc-green shrink-0" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-white border border-kc-border rounded-xl px-3 py-1.5 text-xs font-semibold text-kc-text focus:outline-none focus:border-kc-green"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {mounted && getToken() && (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-kc-green text-white text-xs font-bold flex items-center gap-1 hover:brightness-105 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Report Rate
                </button>
              )}
              <button
                type="button"
                onClick={loadMandi}
                aria-label="Refresh prices"
                className="p-2 rounded-xl border border-kc-border bg-white text-kc-muted hover:text-kc-green transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="flex overflow-x-auto gap-2 -mx-4 px-4 pb-1 scrollbar-none sm:mx-0 sm:px-0">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-kc-green text-white shadow-xs"
                      : "bg-white border border-kc-border text-kc-muted hover:text-kc-text hover:bg-gray-50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search crops or mandis (e.g. Onion, Latur)..."
                className="w-full h-11 pl-10 pr-4 bg-white border border-kc-border rounded-xl text-xs sm:text-sm text-kc-text placeholder:text-gray-400 focus:outline-none focus:border-kc-green"
              />
            </div>

            <div className="shrink-0">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "price-desc" | "price-asc" | "change-desc")
                }
                className="h-11 px-3 bg-white border border-kc-border rounded-xl text-xs font-semibold text-kc-text focus:outline-none focus:border-kc-green"
              >
                <option value="price-desc">Price: High to Low</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="change-desc">% Change: Highest</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            {loading ? (
              <div className="bg-white rounded-2xl border border-kc-border p-10 text-center text-kc-muted text-sm">
                Loading mandi prices...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-kc-border p-8 text-center text-kc-muted text-sm">
                No mandi prices matching &quot;{searchQuery}&quot;. Try another category or mandi.
              </div>
            ) : (
              filteredItems.map((item) => {
                const isPositive = item.change >= 0;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedCrop(item)}
                    className="bg-white rounded-2xl border border-kc-border p-3.5 sm:p-4 shadow-xs flex items-center justify-between gap-3 hover:border-[#bde4c5] transition-all cursor-pointer min-h-[64px] group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm sm:text-base text-kc-text truncate group-hover:text-kc-green transition-colors">
                          {item.crop}
                        </span>
                        <span className="text-[10px] font-semibold text-kc-muted bg-gray-100 px-2 py-0.5 rounded-full hidden min-[480px]:inline">
                          {item.category}
                        </span>
                        {item.source && (
                          <span className="text-[10px] font-medium text-kc-green bg-emerald-50 px-2 py-0.5 rounded-full hidden sm:inline">
                            {item.source}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-kc-muted flex items-center gap-1.5 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-kc-green shrink-0" />
                        <span className="truncate">{item.market}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-bold text-sm sm:text-base text-kc-text">
                        ₹{item.pricePerQuintal.toLocaleString()}
                        <span className="text-[11px] font-normal text-kc-muted">/Q</span>
                      </div>
                      <div
                        className={`text-xs font-bold flex items-center justify-end gap-1 mt-0.5 ${isPositive ? "text-kc-green" : "text-kc-red"}`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-3.5 h-3.5" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isPositive ? "+" : ""}
                          {item.change}%
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-kc-green shrink-0" />
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>

      <Sheet open={!!selectedCrop} onOpenChange={(open) => !open && setSelectedCrop(null)}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[80vh] overflow-y-auto p-5 sm:p-6 bg-white border-t border-kc-border shadow-2xl"
        >
          <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4 shrink-0" />
          {selectedCrop && (
            <div className="space-y-4">
              <SheetHeader className="text-left pb-2 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <SheetTitle className="text-lg font-bold text-kc-text">
                    {selectedCrop.crop}
                  </SheetTitle>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-kc-green-light text-kc-green">
                    {selectedCrop.category}
                  </span>
                </div>
                <p className="text-xs text-kc-muted">Current rate at {selectedCrop.market}</p>
              </SheetHeader>

              <div className="bg-[#f4fbf5] border border-[#d6efdb] rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-kc-muted font-medium">Latest APMC Price</div>
                  <div className="text-2xl font-bold text-kc-text mt-0.5">
                    ₹{selectedCrop.pricePerQuintal.toLocaleString()}{" "}
                    <span className="text-xs font-normal text-kc-muted">/ Quintal</span>
                  </div>
                </div>
                <div
                  className={`text-sm font-bold flex items-center gap-1 px-3 py-1.5 rounded-xl ${selectedCrop.change >= 0 ? "bg-kc-green-light text-kc-green" : "bg-red-50 text-kc-red"}`}
                >
                  {selectedCrop.change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>
                    {selectedCrop.change >= 0 ? "+" : ""}
                    {selectedCrop.change}%
                  </span>
                </div>
              </div>

              {selectedCrop.history7Days.length > 0 && (
                <div className="bg-white rounded-2xl border border-kc-border p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-kc-text">7-Day Price Trend</span>
                    <span className="text-[11px] text-kc-muted">
                      Min: ₹{Math.min(...selectedCrop.history7Days)} · Max: ₹
                      {Math.max(...selectedCrop.history7Days)}
                    </span>
                  </div>
                  <div className="h-14 flex items-center justify-center bg-gray-50/70 rounded-xl p-2">
                    <Sparkline
                      data={selectedCrop.history7Days}
                      isPositive={selectedCrop.change >= 0}
                    />
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-[#2f9e44] to-[#258539] rounded-2xl p-4 text-white shadow-xs flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-bold text-sm mb-0.5">Best Mandi Comparison</div>
                  Top nearby rate: <strong>{selectedCrop.bestMandi}</strong> at{" "}
                  <strong>₹{selectedCrop.bestPrice.toLocaleString()}/Q</strong>. Always confirm
                  today&apos;s auction rate at your local APMC before dispatch.
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={reportOpen} onOpenChange={setReportOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl max-w-lg mx-auto p-5 bg-white">
          <SheetHeader className="text-left pb-2 border-b border-gray-100">
            <SheetTitle className="text-base font-extrabold">
              Report Today&apos;s Local Mandi Rate
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSubmitReport} className="space-y-3 pt-3">
            <input
              required
              value={repCrop}
              onChange={(e) => setRepCrop(e.target.value)}
              placeholder="Crop & Variety (e.g. Onion Red)"
              className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={repCategory}
                onChange={(e) => setRepCategory(e.target.value)}
                className="h-11 px-3 rounded-xl border border-kc-border bg-white text-sm font-semibold"
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Grains">Grains</option>
                <option value="Pulses">Pulses</option>
                <option value="Cash Crops">Cash Crops</option>
              </select>
              <input
                required
                type="number"
                value={repPrice}
                onChange={(e) => setRepPrice(e.target.value)}
                placeholder="₹ per Quintal"
                className="h-11 px-3 rounded-xl border border-kc-border text-sm"
              />
            </div>
            <input
              required
              value={repMarket}
              onChange={(e) => setRepMarket(e.target.value)}
              placeholder="Mandi / APMC Name (e.g. Pimpalgaon APMC)"
              className="w-full h-11 px-3 rounded-xl border border-kc-border text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-kc-green text-white text-sm font-bold cursor-pointer"
            >
              {saving ? "Publishing..." : "Submit Mandi Price"}
            </button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
