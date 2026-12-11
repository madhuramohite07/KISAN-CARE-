import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  FlaskConical,
  Calendar,
  Users,
  ShoppingCart,
  Landmark,
  Cloud,
  Stethoscope,
  Sprout,
  BookOpen,
  Bell,
  Settings,
  LifeBuoy,
} from "lucide-react";
import { fetchUnreadCount } from "@/lib/notificationData";

interface MoreSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const moreNavItems = [
  { label: "My Crops", icon: Sprout, to: "/crops" },
  { label: "Soil Health", icon: FlaskConical, to: "/soil" },
  { label: "Crop Calendar", icon: Calendar, to: "/calendar" },
  { label: "Community", icon: Users, to: "/community" },
  { label: "Input Expenses", icon: ShoppingCart, to: "/store" },
  { label: "Government Schemes", icon: Landmark, to: "/schemes" },
  { label: "Weather", icon: Cloud, to: "/weather" },
  { label: "Crop Doctor", icon: Stethoscope, to: "/crop-doctor" },
  { label: "Farming Guides", icon: BookOpen, to: "/guides" },
  { label: "Notifications", icon: Bell, to: "/notifications", isNotif: true },
  { label: "Settings", icon: Settings, to: "/settings" },
  { label: "Help & Support", icon: LifeBuoy, to: "/help" },
] as const;

export default function MoreSheet({ open, onOpenChange }: MoreSheetProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  useEffect(() => {
    let cancelled = false;
    fetchUnreadCount().then((c) => {
      if (!cancelled) setUnreadCount(c);
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl max-h-[85vh] overflow-y-auto px-5 pt-3 pb-8 bg-white border-t border-kc-border shadow-2xl"
      >
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4 shrink-0" />

        <SheetHeader className="text-left mb-4">
          <SheetTitle className="text-lg font-bold text-kc-text">More Features & Tools</SheetTitle>
          <p className="text-xs text-kc-muted">Explore all agricultural services and resources</p>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-3">
          {moreNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => onOpenChange(false)}
                className="flex items-center gap-3 p-3.5 rounded-2xl border border-kc-border bg-white hover:bg-kc-green-light/40 active:scale-95 transition-all shadow-xs group"
              >
                <div className="w-10 h-10 rounded-xl bg-kc-green-light flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5 text-kc-green" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-kc-text truncate leading-tight group-hover:text-kc-green transition-colors">
                    {item.label}
                  </div>
                  {"isNotif" in item && item.isNotif && unreadCount > 0 && (
                    <span className="inline-block text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-md mt-1">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
