import { Sprout, Plus, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import wheatImg from "@/assets/dashboard/crops/wheat.jpg";
import sugarcaneImg from "@/assets/dashboard/crops/sugarcane.jpg";
import onionImg from "@/assets/dashboard/crops/onion.jpg";
import tomatoImg from "@/assets/dashboard/crops/tomato.jpg";
import featureCropsImg from "@/assets/feature-crops.jpg";

export interface DashboardCropItem {
  id: string;
  name: string;
  stage: string;
  status: string;
  health_score: number;
}

function getCropImage(name: string): string {
  const n = (name || "").toLowerCase();
  if (n.includes("wheat")) return wheatImg;
  if (n.includes("sugar")) return sugarcaneImg;
  if (n.includes("onion")) return onionImg;
  if (n.includes("tomato")) return tomatoImg;
  return featureCropsImg;
}

export default function CropHealthCard({ crops = [] }: { crops?: DashboardCropItem[] }) {
  return (
    <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs h-full flex flex-col justify-between card-3d-hover">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <span className="font-bold text-sm text-kc-text">Crop Health Overview</span>
        <Link to="/crops" className="text-xs font-semibold text-kc-green hover:underline">
          {crops.length > 0 ? "Manage Crops" : "Add Crops"}
        </Link>
      </div>

      {crops.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-kc-green-light text-kc-green flex items-center justify-center mb-3">
            <Sprout className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-kc-text">No crops tracked yet</p>
          <p className="text-xs text-kc-muted mt-1 max-w-xs">
            Add your active field crops to monitor growth stage and health scores here.
          </p>
          <Link
            to="/crops"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-kc-green text-white text-xs font-bold hover:brightness-105 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Your First Crop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {crops.slice(0, 4).map((crop) => {
            const pct = Number(crop.health_score || 0);
            const statusColor =
              crop.status === "Critical"
                ? "text-red-600"
                : crop.status === "Needs Attention"
                  ? "text-[#E67E22]"
                  : "text-kc-green";
            const barColor = pct >= 75 ? "bg-kc-green" : pct >= 50 ? "bg-[#E67E22]" : "bg-red-500";

            return (
              <Link
                key={crop.id}
                to="/crops"
                className="flex flex-col rounded-xl p-1 group hover:bg-gray-50/70 transition-all"
              >
                <div className="rounded-xl overflow-hidden h-24 sm:h-30 w-full mb-2 bg-gray-100 shadow-2xs">
                  <img
                    src={getCropImage(crop.name)}
                    alt={crop.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold text-kc-text leading-tight truncate">
                    {crop.name}
                  </span>
                  <ArrowRight className="w-3 h-3 text-gray-300 group-hover:text-kc-green shrink-0" />
                </div>
                <div className={`text-xs font-bold mt-0.5 mb-2 ${statusColor}`}>{crop.status}</div>
                <div className="flex items-center gap-2 mt-auto">
                  <span className="text-[11px] font-bold text-kc-text shrink-0">{pct}%</span>
                  <div className="h-1.5 flex-1 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
