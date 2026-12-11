import { Leaf, ClipboardCheck, FlaskConical, Wallet, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

function SproutIllustration() {
  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 sm:w-18 sm:h-18 drop-shadow-sm select-none"
      fill="none"
    >
      <ellipse cx="40" cy="66" rx="28" ry="8" fill="#3D2817" opacity="0.15" />
      <ellipse cx="40" cy="64" rx="24" ry="7" fill="#543820" />
      <path d="M20 64 C 24 58, 56 58, 60 64 C 54 68, 26 68, 20 64 Z" fill="#6E4A2B" />
      <path
        d="M40 62 C 40 45, 38 35, 39 26"
        stroke="#48A834"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M39 42 C 24 40, 16 28, 20 18 C 30 20, 37 32, 39 42 Z" fill="#4EAF3B" />
      <path d="M39 36 C 54 34, 62 22, 58 12 C 48 14, 41 26, 39 36 Z" fill="#63CE38" />
    </svg>
  );
}

function ClipboardIllustration() {
  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 sm:w-18 sm:h-18 drop-shadow-sm select-none"
      fill="none"
    >
      <rect x="22" y="16" width="38" height="52" rx="6" fill="#000000" opacity="0.08" />
      <rect
        x="20"
        y="14"
        width="38"
        height="52"
        rx="6"
        fill="#E8EDF2"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      <rect x="24" y="20" width="30" height="42" rx="3" fill="#FFFFFF" />
      <rect x="31" y="10" width="16" height="8" rx="2" fill="#94A3B8" />
      <path
        d="M28 29 L31 32 L36 26"
        stroke="#2F9E44"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="39"
        y1="29"
        x2="49"
        y2="29"
        stroke="#E2E8F0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M28 39 L31 42 L36 36"
        stroke="#2F9E44"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="39"
        y1="39"
        x2="49"
        y2="39"
        stroke="#E2E8F0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CircularProgressScore({ score = 0 }: { score?: number }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center select-none">
      <svg className="w-16 h-16 sm:w-18 sm:h-18 transform -rotate-90">
        <circle cx="36" cy="36" r={radius} stroke="#E5E7EB" strokeWidth="6" fill="transparent" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          stroke="#2F9E44"
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
    </div>
  );
}

function WalletIllustration() {
  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 sm:w-18 sm:h-18 drop-shadow-sm select-none"
      fill="none"
    >
      <ellipse cx="42" cy="62" rx="26" ry="6" fill="#000000" opacity="0.12" />
      <rect x="18" y="28" width="46" height="32" rx="6" fill="#246F33" />
      <rect x="18" y="32" width="46" height="28" rx="6" fill="#3B9B34" />
      <path d="M50 40 L62 40 C 65 40, 66 42, 66 46 C 66 50, 65 52, 62 52 L50 52 Z" fill="#1E5C2A" />
      <circle cx="58" cy="46" r="3" fill="#E2E8F0" />
    </svg>
  );
}

export interface DashboardSummary {
  activeCropsCount: number;
  pendingTasksCount: number;
  totalAreaAcres: number;
  latestSoilScore: number | null;
  latestSoilStatus: string | null;
  monthlyExpenses: number;
}

function formatRupeesCompact(amount: number): string {
  if (!amount) return "₹0";
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${amount.toLocaleString()}`;
}

export default function StatCardsRow({ summary }: { summary?: DashboardSummary | null }) {
  const cropsCount = summary?.activeCropsCount ?? 0;
  const tasksCount = summary?.pendingTasksCount ?? 0;
  const soilScore = summary?.latestSoilScore ?? null;
  const soilStatus = summary?.latestSoilStatus ?? "Not tested";
  const expenses = summary?.monthlyExpenses ?? 0;

  return (
    <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 -mx-4 px-4 pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:mx-0 sm:px-0 sm:pb-0 scrollbar-none">
      {/* Card 1: Active Crops */}
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-[#bde4c5] card-3d-hover snap-start shrink-0 w-[44vw] min-w-[152px] sm:w-auto transition-transform">
        <div>
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <div className="w-6 h-6 rounded-full bg-kc-green-light flex items-center justify-center shrink-0">
              <Leaf className="w-3.5 h-3.5 text-kc-green" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-kc-muted truncate">
              Active Crops
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl sm:text-[34px] font-bold text-kc-text leading-tight group-hover:text-kc-green transition-colors">
                {cropsCount}
              </div>
              {summary && summary.totalAreaAcres > 0 && (
                <div className="text-[11px] font-semibold text-kc-muted mt-0.5">
                  {summary.totalAreaAcres} acres
                </div>
              )}
            </div>
            <div className="absolute right-2 sm:right-3 top-3 sm:top-3 scale-80 sm:scale-100 origin-top-right animate-float-3d">
              <SproutIllustration />
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 pt-1 sm:pt-2">
          <Link
            to="/crops"
            className="text-[11px] sm:text-xs font-semibold text-kc-green flex items-center gap-1.5 hover:underline w-fit"
          >
            {cropsCount === 0 ? "Add Crop" : "View Crops"} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Card 2: Upcoming Tasks */}
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-[#bde4c5] card-3d-hover snap-start shrink-0 w-[44vw] min-w-[152px] sm:w-auto transition-transform">
        <div>
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <div className="w-6 h-6 rounded-full bg-kc-green-light flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-3.5 h-3.5 text-kc-green" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-kc-muted truncate">
              Upcoming Tasks
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-2xl sm:text-[34px] font-bold text-kc-text leading-tight group-hover:text-kc-green transition-colors">
              {tasksCount}
            </div>
            <div className="absolute right-2 sm:right-3 top-3 sm:top-3 scale-80 sm:scale-100 origin-top-right animate-float-3d-rev">
              <ClipboardIllustration />
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 pt-1 sm:pt-2">
          <Link
            to="/calendar"
            className="text-[11px] sm:text-xs font-semibold text-kc-green flex items-center gap-1.5 hover:underline w-fit"
          >
            View Tasks <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Card 3: Soil Health Score */}
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-[#bde4c5] card-3d-hover snap-start shrink-0 w-[44vw] min-w-[152px] sm:w-auto transition-transform">
        <div>
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <div className="w-6 h-6 rounded-full bg-kc-green-light flex items-center justify-center shrink-0">
              <FlaskConical className="w-3.5 h-3.5 text-kc-green" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-kc-muted truncate">
              Soil Health
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-0.5 sm:gap-1">
                <span className="text-2xl sm:text-[34px] font-bold text-kc-text leading-tight group-hover:text-kc-green transition-colors">
                  {soilScore !== null ? soilScore : "—"}
                </span>
                {soilScore !== null && (
                  <span className="text-xs sm:text-sm font-normal text-kc-muted">/100</span>
                )}
              </div>
              <div className="text-xs font-bold text-kc-green mt-0.5">{soilStatus}</div>
            </div>

            <div className="absolute right-2 sm:right-3 top-3 sm:top-3 scale-80 sm:scale-100 origin-top-right">
              <CircularProgressScore score={soilScore ?? 0} />
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 pt-1 sm:pt-2">
          <Link
            to="/soil"
            className="text-[11px] sm:text-xs font-semibold text-kc-green flex items-center gap-1.5 hover:underline w-fit"
          >
            {soilScore === null ? "Add Soil Test" : "Check Soil"}{" "}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Card 4: Expense This Month */}
      <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-[#bde4c5] card-3d-hover snap-start shrink-0 w-[44vw] min-w-[152px] sm:w-auto transition-transform">
        <div>
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <div className="w-6 h-6 rounded-full bg-kc-green-light flex items-center justify-center shrink-0">
              <Wallet className="w-3.5 h-3.5 text-kc-green" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-kc-muted truncate">
              Month Spend
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-2xl sm:text-[34px] font-bold text-kc-text leading-tight group-hover:text-kc-green transition-colors">
              {formatRupeesCompact(expenses)}
            </div>
            <div className="absolute right-2 sm:right-3 top-3 sm:top-3 scale-80 sm:scale-100 origin-top-right animate-float-3d">
              <WalletIllustration />
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 pt-1 sm:pt-2">
          <Link
            to="/store"
            className="text-[11px] sm:text-xs font-semibold text-kc-green flex items-center gap-1.5 hover:underline w-fit"
          >
            Input Expenses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
