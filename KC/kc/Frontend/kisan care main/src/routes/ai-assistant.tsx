import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import AIWelcomeHeader from "@/components/ai-assistant/AIWelcomeHeader";
import AIChatThread, { type ChatMessage } from "@/components/ai-assistant/AIChatThread";
import AIChatInput from "@/components/ai-assistant/AIChatInput";
import RecentConversationsCard, {
  type ConversationItem,
} from "@/components/ai-assistant/RecentConversationsCard";
import AIUsageCard from "@/components/ai-assistant/AIUsageCard";
import QuickActionsCard from "@/components/ai-assistant/QuickActionsCard";
import { del, get, post } from "@/lib/api";
import { loadSettings } from "@/lib/settings";

export const Route = createFileRoute("/ai-assistant")({
  head: () => ({
    meta: [
      { title: "AI Kisan Assistant — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Your smart farming companion. Ask anything about crops, weather, soil, diseases and more.",
      },
    ],
  }),
  component: AIAssistantPage,
});

function AIAssistantPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ used: number; limit: number }>({ used: 0, limit: 100 });

  const getCurrentTime = (iso?: string) => {
    const d = iso ? new Date(iso) : new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const loadConversations = useCallback(async () => {
    try {
      const res = await get("/api/ai/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(Array.isArray(data.conversations) ? data.conversations : []);
        if (data.usage) setUsage(data.usage);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  async function handleSelectConversation(id: string) {
    setActiveConvId(id);
    try {
      const res = await get(`/api/ai/conversations/${id}/messages`);
      if (res.ok) {
        const rows = await res.json();
        setMessages(
          (Array.isArray(rows) ? rows : []).map(
            (m: { id: string; sender: string; text: string; created_at?: string }) => ({
              id: m.id,
              sender: m.sender === "assistant" ? "assistant" : "user",
              text: m.text,
              time: getCurrentTime(m.created_at),
            }),
          ),
        );
      }
    } catch {
      /* ignore */
    }
  }

  async function handleDeleteConversation(id: string) {
    await del(`/api/ai/conversations/${id}`);
    if (activeConvId === id) {
      setActiveConvId(null);
      setMessages([]);
    }
    loadConversations();
  }

  function handleNewChat() {
    setActiveConvId(null);
    setMessages([]);
  }

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: userText,
      time: getCurrentTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsThinking(true);

    try {
      const lang = loadSettings().language;
      const res = await post("/api/gemini/chat", {
        message: userText,
        ...(activeConvId ? { conversationId: activeConvId } : {}),
        lang,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to get AI response");
      }
      if (data.conversationId && !activeConvId) {
        setActiveConvId(data.conversationId);
      }
      if (data.usage) setUsage(data.usage);

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "assistant",
          text: data?.reply || "Sorry, I could not respond.",
          time: getCurrentTime(),
        },
      ]);
      loadConversations();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "assistant",
          text: err instanceof Error ? err.message : "Network error. Please try again.",
          time: getCurrentTime(),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleReaction = (messageId: string, type: "like" | "dislike") => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId) return msg;
        if (type === "like") return { ...msg, liked: !msg.liked, disliked: false };
        return { ...msg, disliked: !msg.disliked, liked: false };
      }),
    );
  };

  return (
    <div className="flex h-dvh max-h-dvh w-full min-w-0 overflow-hidden bg-kc-bg text-kc-text antialiased">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex flex-1 min-w-0 flex-col min-h-0 h-dvh max-h-dvh overflow-hidden">
        <div className="shrink-0">
          <DashboardHeader onToggleMobileSidebar={() => setMobileMenuOpen((prev) => !prev)} />
        </div>

        <main className="flex w-full max-w-[1600px] mx-auto min-w-0 flex-1 min-h-0 overflow-hidden flex-col p-3 min-[360px]:p-4 sm:p-5 lg:p-6">
          <div className="shrink-0 mb-3 sm:mb-4 flex flex-col gap-0.5 min-w-0 w-full animate-dash-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center justify-center text-[#2f9e44] shrink-0">
                <Sparkles
                  className="w-5 h-5 sm:w-6 sm:h-6 text-[#2f9e44] fill-[#2f9e44]/20"
                  strokeWidth={2.2}
                />
              </div>
              <h1 className="text-lg min-[360px]:text-xl sm:text-2xl font-bold text-gray-900 tracking-tight truncate">
                AI Kisan Assistant
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 font-medium break-words">
              Your smart farming companion. Ask anything about crops, weather, soil, diseases and
              more.
            </p>
          </div>

          <div className="flex w-full min-w-0 flex-1 min-h-0 gap-4 sm:gap-5 lg:grid lg:grid-cols-12 lg:gap-5 lg:items-stretch overflow-hidden">
            <div className="flex w-full min-w-0 flex-1 min-h-0 flex-col lg:col-span-9 lg:h-full animate-dash-2">
              <div className="flex w-full min-w-0 flex-1 min-h-0 flex-col bg-white rounded-2xl border border-gray-200/80 shadow-xs p-3 min-[360px]:p-4 sm:p-5 overflow-hidden">
                <div className="shrink-0 pb-1.5 min-w-0">
                  <AIWelcomeHeader onSelectSuggestion={handleSendMessage} />
                </div>

                <div
                  data-lenis-prevent="true"
                  onWheel={(e) => e.stopPropagation()}
                  className="flex-1 min-h-0 w-full min-w-0 overflow-y-auto custom-scrollbar border-t border-gray-100 py-2 sm:py-3 pr-1 sm:pr-2 overscroll-contain"
                >
                  <AIChatThread
                    messages={messages}
                    isThinking={isThinking}
                    onReaction={handleReaction}
                  />
                </div>

                <div className="shrink-0 pt-3 border-t border-gray-100 w-full min-w-0">
                  <AIChatInput onSendMessage={handleSendMessage} disabled={isThinking} />
                </div>
              </div>
            </div>

            <div className="hidden lg:flex w-full min-w-0 flex-col gap-2 lg:col-span-3 lg:min-h-0 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:custom-scrollbar animate-dash-3">
              <div className="shrink-0 w-full min-w-0">
                <QuickActionsCard onSelectAction={(_l, q) => handleSendMessage(q)} />
              </div>
              <div className="shrink-0 w-full min-w-0">
                <RecentConversationsCard
                  conversations={conversations}
                  activeId={activeConvId}
                  onSelectConversation={handleSelectConversation}
                  onNewChat={handleNewChat}
                  onDeleteConversation={handleDeleteConversation}
                />
              </div>
              <div className="shrink-0 w-full min-w-0">
                <AIUsageCard used={usage.used} limit={usage.limit} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
