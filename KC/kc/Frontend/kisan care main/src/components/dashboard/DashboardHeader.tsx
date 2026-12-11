import { useEffect, useState } from "react";
import { MapPin, Plus, Bell, ChevronDown, Search, LogOut, Settings, Sprout } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import kisanMark from "@/assets/kisan-mark.jpg";
import { loadSettings, locationLabel, SETTINGS_CHANGED_EVENT, type Language } from "@/lib/settings";
import { fetchUnreadCount } from "@/lib/notificationData";
import { clearUser, getUser } from "@/lib/api";

interface DashboardHeaderProps {
  onToggleMobileSidebar?: () => void;
}

const SEARCH_PAGES = [
  { label: "My Crops", keywords: "crop field sowing wheat rice onion tomato", to: "/crops" },
  {
    label: "Weather & Advisory",
    keywords: "weather rain wind forecast temperature",
    to: "/weather",
  },
  { label: "Mandi Market Prices", keywords: "mandi price market rate apmc quintal", to: "/mandi" },
  {
    label: "Crop Doctor (AI Scan)",
    keywords: "disease leaf pest doctor scan blight rust",
    to: "/crop-doctor",
  },
  { label: "Soil Health", keywords: "soil npk ph nitrogen fertilizer lab", to: "/soil" },
  { label: "AI Kisan Assistant", keywords: "ai chat assistant question", to: "/ai-assistant" },
  {
    label: "Crop Calendar & Tasks",
    keywords: "calendar tasks reminders schedule watering",
    to: "/calendar",
  },
  {
    label: "Government Schemes",
    keywords: "pm-kisan pmfby kcc kusum scheme subsidy",
    to: "/schemes",
  },
  {
    label: "Input Expense Log",
    keywords: "store expense seed fertilizer purchase cost",
    to: "/store",
  },
  { label: "Kisan Community", keywords: "community farmers forum posts", to: "/community" },
] as const;

export default function DashboardHeader({ onToggleMobileSidebar }: DashboardHeaderProps) {
  void onToggleMobileSidebar;
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [farmerName, setFarmerName] = useState("Farmer");
  const [farmerSub, setFarmerSub] = useState("Kisan Care");
  /* Defaults match SSR; the mount effect syncs the farmer's saved location. */
  const [locationId, setLocationId] = useState<string>("nashik");
  const [gpsPlace, setGpsPlace] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>("en");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const syncProfile = () => {
      const settings = loadSettings();
      const user = getUser();
      setFarmerName(user?.name || settings.profile.name || "Farmer");
      const villageState = [
        user?.village || settings.profile.village,
        user?.state || settings.profile.state,
      ]
        .filter(Boolean)
        .join(", ");
      setFarmerSub(villageState || "Kisan Care farmer");
      setLocationId(settings.location);
      setLang(settings.language);
      try {
        const gps = window.localStorage.getItem("kc-gps-location");
        if (gps) {
          const p = JSON.parse(gps);
          setGpsPlace(p.label || `${p.name}, ${p.region}`);
        } else {
          setGpsPlace(null);
        }
      } catch {
        setGpsPlace(null);
      }
    };

    syncProfile();
    let cancelled = false;
    fetchUnreadCount().then((c) => {
      if (!cancelled) setUnreadCount(c);
    });

    window.addEventListener(SETTINGS_CHANGED_EVENT, syncProfile);
    window.addEventListener("kc-auth-changed", syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      cancelled = true;
      window.removeEventListener(SETTINGS_CHANGED_EVENT, syncProfile);
      window.removeEventListener("kc-auth-changed", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  const searchMatches = query.trim()
    ? SEARCH_PAGES.filter(
        (p) =>
          p.label.toLowerCase().includes(query.toLowerCase()) ||
          p.keywords.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchMatches.length > 0) {
      navigate({ to: searchMatches[0]!.to });
      setQuery("");
      setSearchFocused(false);
    }
  }

  function handleLogout() {
    clearUser();
    setMenuOpen(false);
    navigate({ to: "/login" });
  }

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 sm:gap-4 px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 bg-white border-b border-kc-border shadow-xs">
      <div className="flex lg:hidden items-center shrink-0">
        <Link to="/dashboard" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-black/5 bg-[#0b1b14] flex items-center justify-center shrink-0 shadow-2xs">
            <img src={kisanMark} alt="Kisan Care" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-sm text-kc-text hidden min-[440px]:inline tracking-tight">
            Kisan<span className="text-kc-green">Care</span>
          </span>
        </Link>
      </div>

      {/* Centre: Search bar */}
      <form
        onSubmit={handleSearch}
        className="flex-1 flex items-center min-w-0 max-w-[450px] relative"
      >
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            id="dashboard-search"
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crops, weather, mandi, schemes..."
            className="w-full h-[42px] pl-10 pr-4 bg-white border border-gray-200 rounded-[11px] text-sm text-gray-800 placeholder:text-gray-400 outline-none transition-all duration-200 focus:border-kc-green focus:ring-2 focus:ring-kc-green/15"
          />
        </div>
        {searchFocused && searchMatches.length > 0 && (
          <div className="absolute left-0 right-0 top-[46px] bg-white border border-kc-border rounded-xl shadow-lg z-50 py-1.5 overflow-hidden">
            {searchMatches.slice(0, 5).map((item) => (
              <button
                key={item.to}
                type="button"
                onMouseDown={() => {
                  navigate({ to: item.to });
                  setQuery("");
                }}
                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-kc-text hover:bg-kc-green-light hover:text-kc-green transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Right: Location, Actions, Profile */}
      <div className="flex items-center gap-2 sm:gap-5 shrink-0 ml-auto">
        <Link
          to="/weather"
          className="hidden sm:flex items-center gap-1.5 text-kc-muted hover:text-kc-green text-sm font-medium transition"
        >
          <MapPin className="w-4 h-4 text-kc-green shrink-0" />
          <span>{gpsPlace || locationLabel(locationId, lang, true)}</span>
        </Link>

        <Link
          to="/crops"
          aria-label="Add or manage crops"
          title="My Crops"
          className="w-9 h-9 rounded-full bg-gradient-to-r from-[#44a838] to-[#2f9e44] text-white flex items-center justify-center hover:brightness-105 active:scale-95 transition shadow-xs"
        >
          <Plus className="w-5 h-5" strokeWidth={2.5} />
        </Link>

        <Link
          to="/notifications"
          aria-label="View notifications"
          className="relative w-9 h-9 rounded-full flex items-center justify-center text-kc-muted hover:bg-gray-100 hover:text-kc-text transition"
        >
          <Bell className="w-5 h-5 text-gray-500" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-kc-red text-white text-[10px] flex items-center justify-center font-bold ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-gray-50 transition border border-transparent hover:border-gray-100 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#44a838] to-[#2f9e44] flex items-center justify-center ring-1 ring-black/5 shrink-0">
              <span className="text-white text-sm font-bold leading-none select-none">
                {(farmerName.trim()[0] || "F").toUpperCase()}
              </span>
            </div>
            <div className="text-left hidden sm:block max-w-[140px]">
              <div className="text-sm font-bold text-kc-text leading-snug truncate">
                {farmerName}
              </div>
              <div className="text-[11px] text-kc-green font-medium leading-none truncate">
                {farmerSub}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-kc-muted shrink-0 hidden min-[400px]:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-kc-border shadow-xl z-50 py-1.5 overflow-hidden">
              <Link
                to="/crops"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-kc-text hover:bg-gray-50"
              >
                <Sprout className="w-4 h-4 text-kc-green" /> My Crops
              </Link>
              <Link
                to="/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-kc-text hover:bg-gray-50"
              >
                <Settings className="w-4 h-4 text-kc-muted" /> Profile & Settings
              </Link>
              <div className="h-px bg-gray-100 my-1" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
