import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PageLoader } from "@/components/PageLoader";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import GreetingBanner from "@/components/dashboard/GreetingBanner";
import StatCardsRow, { type DashboardSummary } from "@/components/dashboard/StatCardsRow";
import WeatherCard from "@/components/dashboard/WeatherCard";
import TasksCard, { type DashboardTaskItem } from "@/components/dashboard/TasksCard";
import QuickActionsCard from "@/components/dashboard/QuickActionsCard";
import CropHealthCard, { type DashboardCropItem } from "@/components/dashboard/CropHealthCard";
import MarketPricesCard from "@/components/dashboard/MarketPricesCard";
import AITipBanner from "@/components/dashboard/AITipBanner";
import { get } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Manage crops, check weather, soil health, tasks, mandi market prices and farming guidance on Kisan Care.",
      },
    ],
  }),
  component: DashboardPage,
});

interface SummaryPayload extends DashboardSummary {
  crops: DashboardCropItem[];
  tasks: DashboardTaskItem[];
}

function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<SummaryPayload | null>(null);

  const loadSummary = useCallback(async () => {
    try {
      const res = await get("/api/dashboard/summary");
      if (res.ok) {
        setSummary(await res.json());
      }
    } catch {
      /* handled gracefully by child empty states */
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 space-y-5 sm:space-y-6 max-w-[1600px] w-full mx-auto pb-20 sm:pb-24 lg:pb-7">
          {isLoading ? (
            <PageLoader message="Loading your farm dashboard..." />
          ) : (
            <>
              <div className="animate-dash-1">
                <GreetingBanner />
              </div>

              <div className="animate-dash-2">
                <StatCardsRow summary={summary} />
              </div>

              <div className="animate-dash-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                <WeatherCard />
                <TasksCard tasks={summary?.tasks || []} onToggleTask={loadSummary} />
                <div className="md:col-span-2 lg:col-span-1">
                  <QuickActionsCard />
                </div>
              </div>

              <div className="animate-dash-4 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
                <div className="lg:col-span-2">
                  <CropHealthCard crops={summary?.crops || []} />
                </div>
                <div className="lg:col-span-1">
                  <MarketPricesCard />
                </div>
              </div>

              <div className="animate-dash-5">
                <AITipBanner />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
