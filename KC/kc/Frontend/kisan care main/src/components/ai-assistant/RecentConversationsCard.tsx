import { MessageSquare, Plus, Trash2, ChevronRight } from "lucide-react";

export interface ConversationItem {
  id: string;
  title: string;
  updated_at: string;
}

interface RecentConversationsCardProps {
  conversations: ConversationItem[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function RecentConversationsCard({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
}: RecentConversationsCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-[15px] text-gray-900 tracking-tight">Recent Chats</h3>
        <button
          type="button"
          onClick={onNewChat}
          className="text-[11px] font-semibold text-[#2f9e44] hover:text-[#258237] flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New Chat
        </button>
      </div>

      {conversations.length === 0 ? (
        <p className="text-xs text-gray-400 py-3 text-center">
          No saved chats yet. Ask your first question!
        </p>
      ) : (
        <ul className="flex flex-col">
          {conversations.slice(0, 6).map((item, idx) => {
            const isLast = idx === Math.min(conversations.length, 6) - 1;
            const isActive = item.id === activeId;
            return (
              <li key={item.id} className={!isLast ? "border-b border-gray-100/80" : ""}>
                <div
                  className={`flex items-center justify-between py-2 px-2 -mx-2 rounded-xl group transition-all ${
                    isActive ? "bg-[#eaf7ec]" : "hover:bg-[#f7fcf8]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectConversation(item.id)}
                    className="flex items-center gap-2 min-w-0 flex-1 pr-2 text-left cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-xl bg-[#eaf7ec] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-3.5 h-3.5 text-[#2f9e44]" />
                    </div>
                    <span className="text-[12px] font-medium text-gray-700 truncate group-hover:text-gray-900">
                      {item.title}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-medium text-gray-400">
                      {formatShortDate(item.updated_at)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteConversation(item.id)}
                      aria-label="Delete chat"
                      className="p-1 text-gray-300 hover:text-red-500 transition cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
