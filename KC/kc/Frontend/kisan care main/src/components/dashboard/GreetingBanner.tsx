import { useEffect, useState } from "react";
import heroImg from "@/assets/dashboard/dashboard-hero.jpg";
import { getUser } from "@/lib/api";
import { loadSettings, SETTINGS_CHANGED_EVENT } from "@/lib/settings";

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good Morning";
  if (hr < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function GreetingBanner() {
  const [name, setName] = useState("Farmer");

  useEffect(() => {
    const readName = () => {
      const u = getUser();
      const s = loadSettings();
      setName((u?.name || s.profile.name || "Farmer").split(" ")[0] ?? "Farmer");
    };
    readName();
    window.addEventListener(SETTINGS_CHANGED_EVENT, readName);
    window.addEventListener("kc-auth-changed", readName);
    return () => {
      window.removeEventListener(SETTINGS_CHANGED_EVENT, readName);
      window.removeEventListener("kc-auth-changed", readName);
    };
  }, []);

  return (
    <div className="relative rounded-2xl overflow-hidden bg-white border border-kc-border shadow-xs min-h-[105px] sm:min-h-[140px] flex items-center card-3d-hover group">
      <div
        className="absolute inset-0 z-0 bg-cover bg-right sm:bg-center transition-transform duration-700 ease-out group-hover:scale-105"
        style={{ backgroundImage: `url('${heroImg}')` }}
      />
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(90deg, #ffffff 0%, #ffffff 45%, rgba(255, 255, 255, 0.9) 60%, rgba(255, 255, 255, 0.4) 80%, rgba(255, 255, 255, 0) 100%)",
        }}
      />
      <div className="relative z-20 p-4 sm:p-6 lg:p-8 max-w-xl">
        <h1 className="text-lg sm:text-2xl lg:text-[26px] font-bold text-kc-text tracking-tight flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <span>{getGreeting()},</span>
          <span className="text-kc-green font-bold">{name}!</span>
          <span className="text-xl sm:text-2xl">👋</span>
        </h1>
        <p className="text-kc-muted text-xs sm:text-sm lg:text-[15px] mt-1 font-normal">
          Here&apos;s your live farm overview for today.
        </p>
        <p className="text-kc-muted text-xs sm:text-sm lg:text-[12px] mt-1.5 opacity-70">
          Founder: Madhura Mohite · madhuramohite36@gmail.com
        </p>
      </div>
    </div>
  );
}
