import { Triangle, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { get } from "@/lib/api";

interface MandiRow {
  id?: string;
  crop: string;
  market: string;
  pricePerQuintal?: number;
  isUp?: boolean;
  change?: number;
}

export default function MarketPricesCard() {
  const [prices, setPrices] = useState<MandiRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await get("/api/mandi");
        if (!cancelled && res.ok) setPrices(await res.json());
      } catch {
        /* keep empty → show empty state */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between card-3d-hover min-h-[260px]">
        <div className="flex-1 flex flex-col justify-center items-center">
          <RefreshCw className="w-8 h-8 animate-spin mb-2 text-kc-muted" />
          <span className="text-xs text-kc-muted">Loading mandi prices…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between card-3d-hover">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-bold text-sm text-kc-text">Market Prices (Mandi)</span>
        <Link to="/mandi" className="text-xs font-semibold text-kc-green hover:underline">
          View All
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-none -mx-1 px-1">
        <table className="w-full min-w-[280px] text-left border-collapse">
          <thead>
            <tr className="text-[11px] text-kc-muted font-normal border-b border-gray-100">
              <th className="pb-2 font-medium">Crop</th>
              <th className="pb-2 font-medium">Market</th>
              <th className="pb-2 font-medium text-right">Price (₹/Quintal)</th>
              <th className="pb-2 font-medium text-right">Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {prices.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-4 text-xs text-kc-muted text-center">
                  No market data available yet.
                </td>
              </tr>
            ) : (
              prices.slice(0, 5).map((item) => {
                const isUp = item.isUp !== false;
                return (
                  <tr
                    key={item.id || `${item.crop}-${item.market}`}
                    className="hover:bg-gray-50/60 transition-colors"
                  >
                    <td className="py-2.5 text-xs font-bold text-kc-text truncate">{item.crop}</td>
                    <td className="py-2.5 text-xs text-kc-muted font-medium truncate max-w-[34px] sm:max-w-none">
                      {item.market}
                    </td>
                    <td className="py-2.5 text-xs font-bold text-kc-text text-right">
                      ₹{item.pricePerQuintal?.toLocaleString() ?? "—"}
                    </td>
                    <td
                      className={`py-2.5 text-xs font-bold text-right flex items-center justify-end gap-1 ${
                        isUp ? "text-kc-green" : "text-kc-red"
                      }`}
                    >
                      <Triangle
                        className={`w-2.5 h-2.5 fill-current ${isUp ? "" : "rotate-180"}`}
                      />
                      <span>{(item.change ?? 0).toFixed(2)}%</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
