
import { api } from '../api';
import { useEffect, useState } from "react";
import axios from "axios";

export interface TaskMember {
  id: number;
  username: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate: string;
  category: string;
  members?: TaskMember[];
  taskMembers?: {
    user: TaskMember;
  }[];
}

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const STATUSES = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

export default function TaskCard({
  task,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [members, setMembers] = useState<TaskMember[]>([]);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [currentStatus, setCurrentStatus] = useState(task.status);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const loadedMembers =
      task.taskMembers?.map((item) => item.user) ??
      task.members ??
      [];

    setMembers(loadedMembers);
    setCurrentStatus(task.status);
  }, [task]);

  const priorityColors: Record<string, string> = {
    LOW: "bg-slate-100 text-slate-600",
    MEDIUM: "bg-emerald-50 text-emerald-700",
    HIGH: "bg-red-50 text-red-600",
  };

  const categoryColors: Record<string, string> = {
    Work: "bg-violet-100 text-violet-700",
    Personal: "bg-pink-100 text-pink-700",
    Study: "bg-blue-100 text-blue-700",
    Meeting: "bg-amber-100 text-amber-700",
    Other: "bg-slate-100 text-slate-700",
  };

  const handleStatusChange = async (newStatus: string) => {
    if (updatingStatus || newStatus === currentStatus) return;

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please log in again.");
      return;
    }

    const previousStatus = currentStatus;

    try {
      setUpdatingStatus(true);
      setCurrentStatus(newStatus);

      await api.put(
        `/auth/tasks/${task.id}`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      window.location.reload();

    } catch (error) {
      setCurrentStatus(previousStatus);

      if (axios.isAxiosError(error)) {
        alert(
          error.response?.data?.message ||
          "Unable to update task status."
        );
        console.error("Update Status Error:", error.response?.data);
      } else {
        alert("An unexpected error occurred.");
        console.error(error);
      }
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRemoveMember = async (memberId: number) => {
    if (removingId !== null) return;

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please log in again.");
      return;
    }

    try {
      setRemovingId(memberId);

      await api.delete(
        `/auth/tasks/${task.id}/members/${memberId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMembers((prev) =>
        prev.filter((member) => member.id !== memberId)
      );

    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(
          error.response?.data?.message ||
          "Unable to remove member. Please try again."
        );
        console.error("Remove Member Error:", error.response?.data);
      } else {
        alert("An unexpected error occurred.");
        console.error(error);
      }
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="relative rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">

      {/* Category and Priority */}
      <div className="mb-3 flex items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            categoryColors[task.category] || categoryColors.Other
          }`}
        >
          {task.category || "Other"}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            priorityColors[task.priority] || priorityColors.MEDIUM
          }`}
        >
          {task.priority}
        </span>
      </div>

      {/* Menu */}
      <div className="absolute right-4 top-4">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          ⋮
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full z-50 mt-1 w-32 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            <button
              type="button"
              onClick={() => {
                onEdit(task);
                setIsOpen(false);
              }}
              className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => {
                onDelete(task);
                setIsOpen(false);
              }}
              className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Task Information */}
      <h3 className="font-bold text-slate-800">{task.title}</h3>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-sm text-slate-500">
          {task.description}
        </p>
      )}

      {/* Status Buttons */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-slate-500">
          Change Status
        </p>

        <div className="flex flex-wrap gap-2">
          {STATUSES.map((status) => {
            const active = currentStatus === status.value;

            return (
              <button
                key={status.value}
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange(status.value)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-wait disabled:opacity-50 ${
                  active
                    ? status.value === "TODO"
                      ? "border-slate-500 bg-slate-600 text-white"
                      : status.value === "IN_PROGRESS"
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                }`}
              >
                {status.label}
              </button>
            );
          })}
        </div>

        {updatingStatus && (
          <p className="mt-2 text-xs text-slate-400">
            Updating status...
          </p>
        )}
      </div>

      {/* Assigned Members */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-slate-500">
          Assigned Members
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {members.length > 0 ? (
            members.map((member) => (
              <span
                key={member.id}
                className="inline-flex items-center gap-2 rounded-full bg-indigo-50 py-1.5 pl-3 pr-2 text-xs font-medium text-indigo-700"
              >
                {member.username}

                <button
                  type="button"
                  onClick={() => handleRemoveMember(member.id)}
                  disabled={removingId !== null}
                  title={`Remove ${member.username}`}
                  aria-label={`Remove ${member.username}`}
                  className="flex h-4 w-4 items-center justify-center rounded-full text-indigo-500 hover:bg-indigo-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {removingId === member.id ? "…" : "×"}
                </button>
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">
              No members assigned
            </span>
          )}
        </div>
      </div>

      {/* Due Date */}
      <div className="mt-4 flex items-center border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>◷</span>
        <span className="ml-2">
          {task.dueDate
            ? new Date(task.dueDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "No due date"}
        </span>
      </div>
    </div>
  );
}
