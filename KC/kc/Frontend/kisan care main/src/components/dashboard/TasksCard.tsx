import { Droplet, Sprout, SprayCan, Leaf, Check, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { patch } from "@/lib/api";

export interface DashboardTaskItem {
  id: string;
  crop_name: string;
  title: string;
  task_type: string;
  due_date: string;
  priority: string;
  done: number;
}

export default function TasksCard({
  tasks = [],
  onToggleTask,
}: {
  tasks?: DashboardTaskItem[];
  onToggleTask?: () => void;
}) {
  async function handleToggle(task: DashboardTaskItem) {
    const res = await patch(`/api/tasks/${task.id}`, { done: !task.done });
    if (res.ok && onToggleTask) onToggleTask();
  }

  return (
    <div className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs flex flex-col justify-between card-3d-hover">
      <div className="flex items-center justify-between mb-3">
        <span className="font-bold text-sm text-kc-text">Upcoming Tasks</span>
        <Link to="/calendar" className="text-xs font-semibold text-kc-green hover:underline">
          View All
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
          <p className="text-xs text-kc-muted mb-3">No farm tasks scheduled yet.</p>
          <Link
            to="/calendar"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-kc-green-light text-kc-green text-xs font-bold hover:bg-emerald-100 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Task
          </Link>
        </div>
      ) : (
        <div className="space-y-3 flex-1 flex flex-col justify-center">
          {tasks.slice(0, 4).map((task) => {
            const Icon =
              task.task_type === "Watering"
                ? Droplet
                : task.task_type === "Fertilizer"
                  ? Sprout
                  : task.task_type === "Pesticide"
                    ? SprayCan
                    : Leaf;
            const badgeColor =
              task.priority === "High"
                ? "bg-red-50 text-red-700"
                : task.priority === "Low"
                  ? "bg-[#EAF7EC] text-[#2F9E44]"
                  : "bg-[#FEF3C7] text-[#D97706]";

            return (
              <div key={task.id} className="flex items-center justify-between gap-2.5 group">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(task)}
                    aria-label={`Mark ${task.title}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                      task.done
                        ? "bg-kc-green text-white"
                        : "bg-kc-green-light text-kc-green hover:bg-emerald-100"
                    }`}
                  >
                    {task.done ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </button>
                  <div className="min-w-0">
                    <div
                      className={`text-xs sm:text-sm font-bold truncate leading-tight ${
                        task.done ? "line-through text-kc-muted" : "text-kc-text"
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-[11px] text-kc-muted mt-0.5 font-medium">
                      {task.crop_name} · {task.due_date}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${badgeColor}`}
                >
                  {task.priority}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
