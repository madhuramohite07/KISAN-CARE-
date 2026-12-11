import { useEffect, useState } from "react";
import { Sprout, ShieldAlert, CloudSun, BarChart3 } from "lucide-react";
import KisanAIAvatar from "./KisanAIAvatar";
import { getUser } from "@/lib/api";
import { loadSettings, locationLabel } from "@/lib/settings";

interface AIWelcomeHeaderProps {
  onSelectSuggestion?: (question: string) => void;
}

export default function AIWelcomeHeader({ onSelectSuggestion }: AIWelcomeHeaderProps) {
  const [name, setName] = useState("Farmer");
  const [locName, setLocName] = useState("India");

  useEffect(() => {
    const u = getUser();
    const s = loadSettings();
    setName((u?.name || s.profile.name || "Farmer").split(" ")[0] ?? "Farmer");
    setLocName(locationLabel(s.location, s.language, false));
  }, []);

  const suggestions = [
    {
      id: "fertilizer",
      title: "Best fertilizer\nfor wheat",
      question: "What is the best fertilizer schedule for wheat crop at tillering stage?",
      icon: Sprout,
      iconColor: "text-[#2f9e44]",
    },
    {
      id: "yellow-rust",
      title: "How to control\nyellow rust?",
      question: "How to prevent and control yellow rust disease in wheat crop?",
      icon: ShieldAlert,
      iconColor: "text-[#2f9e44]",
    },
    {
      id: "weather",
      title: "Weather farming\nadvisory",
      question: `What farming precautions should I take this week based on weather in ${locName}?`,
      icon: CloudSun,
      iconColor: "text-[#3b82f6]",
    },
    {
      id: "market-price",
      title: "Mandi selling\nstrategy",
      question: "How should I decide the right time and mandi to sell onion or tomato produce?",
      icon: BarChart3,
      iconColor: "text-[#2f9e44]",
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center gap-2.5">
        <KisanAIAvatar size="sm" showSproutAnimation />
        <div className="min-w-0">
          <h2 className="text-[14px] sm:text-[15px] font-bold text-gray-900 tracking-tight flex items-center gap-1 truncate">
            Hello {name}! <span className="inline-block animate-wave origin-bottom-right">👋</span>
          </h2>
          <p className="text-[11px] sm:text-xs text-gray-500 font-medium leading-none mt-0.5 truncate">
            Powered by Gemini AI — tailored to your farm and crops
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 mt-2.5">
        {suggestions.map((item) => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSuggestion?.(item.question)}
              className="group flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl bg-white border border-gray-200/80 hover:border-[#2f9e44]/60 hover:bg-[#fbfdfb] hover:shadow-xs transition-all duration-200 text-center cursor-pointer active:scale-[0.98]"
            >
              <div className="mb-1 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <IconComponent
                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${item.iconColor}`}
                  strokeWidth={1.9}
                />
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium text-gray-700 leading-tight whitespace-pre-line group-hover:text-gray-900">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
