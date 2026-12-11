import { Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSun, Sun, Wind } from "lucide-react";
import type { WeatherCondition } from "@/lib/weatherTypes";

/* Real CSS values only — never pass Tailwind class strings to style props. */

export function ConditionIcon({
  condition,
  className = "w-6 h-6",
}: {
  condition: WeatherCondition;
  className?: string;
}) {
  const props = { className, strokeWidth: 1.8 as const };
  switch (condition) {
    case "sunny":
      return <Sun {...props} />;
    case "partly-cloudy":
      return <CloudSun {...props} />;
    case "cloudy":
      return <Cloud {...props} />;
    case "light-rain":
      return <CloudDrizzle {...props} />;
    case "rain":
      return <CloudRain {...props} />;
    case "thunderstorm":
      return <CloudLightning {...props} />;
    case "hazy":
      return <Wind {...props} />;
    default:
      return <CloudSun {...props} />;
  }
}

export const CONDITION_COLOR: Record<WeatherCondition, string> = {
  sunny: "#f59e0b",
  "partly-cloudy": "#0ea5e9",
  cloudy: "#64748b",
  "light-rain": "#38bdf8",
  rain: "#2563eb",
  thunderstorm: "#6366f1",
  hazy: "#a16207",
};

export function heroGradient(condition: WeatherCondition): string {
  switch (condition) {
    case "sunny":
      return "linear-gradient(125deg, #f59e0b 0%, #ea580c 55%, #c2410c 100%)";
    case "partly-cloudy":
      return "linear-gradient(125deg, #0ea5e9 0%, #2563eb 60%, #1e3a8a 100%)";
    case "cloudy":
      return "linear-gradient(125deg, #64748b 0%, #475569 55%, #1e293b 100%)";
    case "light-rain":
      return "linear-gradient(125deg, #38bdf8 0%, #0284c7 55%, #075985 100%)";
    case "rain":
      return "linear-gradient(125deg, #2563eb 0%, #1d4ed8 55%, #0f172a 100%)";
    case "thunderstorm":
      return "linear-gradient(125deg, #4f46e5 0%, #312e81 55%, #0f172a 100%)";
    case "hazy":
      return "linear-gradient(125deg, #d97706 0%, #a16207 55%, #78350f 100%)";
    default:
      return "linear-gradient(125deg, #0ea5e9 0%, #2563eb 100%)";
  }
}
