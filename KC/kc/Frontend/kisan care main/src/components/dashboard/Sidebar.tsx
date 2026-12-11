import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutGrid,
  Bot,
  Calendar,
  Stethoscope,
  Cloud,
  LineChart,
  Landmark,
  ShoppingCart,
  FlaskConical,
  Sprout,
  Users,
  BookOpen,
  Bell,
  Settings,
  LifeBuoy,
  LogOut,
  X,
} from "lucide-react";
import kisanMark from "@/assets/kisan-mark.jpg";
import { useEffect, useState } from "react";
import { fetchUnreadCount } from "@/lib/notificationData";
import { clearUser } from "@/lib/api";

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const navItems = [
  { label: "Dashboard", icon: LayoutGrid, to: "/dashboard" },
  { label: "My Crops", icon: Sprout, to: "/crops" },
  { label: "AI Kisan Assistant", icon: Bot, to: "/ai-assistant" },
  { label: "Crop Doctor", icon: Stethoscope, to: "/crop-doctor" },
  { label: "Weather", icon: Cloud, to: "/weather" },
  { label: "Market Prices", icon: LineChart, to: "/mandi" },
  { label: "Crop Calendar", icon: Calendar, to: "/calendar" },
  { label: "Soil Health", icon: FlaskConical, to: "/soil" },
  { label: "Input Expenses", icon: ShoppingCart, to: "/store" },
  { label: "Government Schemes", icon: Landmark, to: "/schemes" },
  { label: "Community", icon: Users, to: "/community" },
  { label: "Farming Guides", icon: BookOpen, to: "/guides" },
  { label: "Notifications", icon: Bell, to: "/notifications", hasUnreadBadge: true },
  { label: "Settings", icon: Settings, to: "/settings" },
  { label: "Help & Support", icon: LifeBuoy, to: "/help" },
] as const;

export default function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  void mobileOpen;
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchUnreadCount().then((c) => {
      if (!cancelled) setUnreadCount(c);
    });
    return () => {
      cancelled = true;
    };
  }, [currentPath]);

  function handleLogout() {
    clearUser();
    navigate({ to: "/login" });
  }

  const sidebarContent = (
    <div
      data-lenis-prevent="true"
      onWheel={(e) => e.stopPropagation()}
      className="flex flex-col h-full bg-white border-r border-kc-border overscroll-contain select-none"
    >
      <div className="flex items-center justify-between px-6 py-5 border-b border-kc-border shrink-0">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm shrink-0 border border-black/5 bg-[#0b1b14] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <img
              src={kisanMark}
              alt="Kisan Care"
              className="w-full h-full object-cover select-none"
            />
          </div>
          <div className="flex flex-col">
            <div className="font-bold text-[18px] text-kc-text leading-tight tracking-tight">
              Kisan<span className="text-kc-green font-bold">Care</span>
            </div>
            <div className="text-[9px] font-semibold tracking-[0.18em] text-kc-muted uppercase mt-0.5">
              FARM BETTER, LIVE BETTER
            </div>
          </div>
        </Link>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-kc-muted hover:bg-gray-100 hover:text-kc-text"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav
        data-lenis-prevent="true"
        onWheel={(e) => e.stopPropagation()}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1 custom-scrollbar overscroll-contain"
      >
        {navItems.map((item) => {
          const isActive = currentPath === item.to;
          const IconComponent = item.icon;

          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-kc-green-light text-kc-green font-semibold shadow-xs translate-x-0.5"
                  : "text-kc-muted hover:text-kc-text hover:bg-gray-50/90 hover:translate-x-1"
              }`}
            >
              <span className="flex items-center gap-3">
                <IconComponent
                  className={`w-[19px] h-[19px] shrink-0 transition-all duration-200 group-hover:scale-110 ${
                    isActive ? "text-kc-green" : "text-gray-400 group-hover:text-kc-text"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {"hasUnreadBadge" in item && item.hasUnreadBadge && unreadCount > 0 && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-600 shrink-0">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="p-4 border-t border-kc-border/60 shrink-0 space-y-2">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-kc-border text-xs font-semibold text-kc-muted hover:text-red-600 hover:border-red-200 hover:bg-red-50/40 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <aside
      data-lenis-prevent="true"
      onWheel={(e) => e.stopPropagation()}
      className="hidden lg:flex w-64 shrink-0 h-dvh sticky top-0 z-30 overscroll-contain"
    >
      {sidebarContent}
    </aside>
  );
}
