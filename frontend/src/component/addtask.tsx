
import { api } from "../api";
import { useEffect, useState } from "react";
import axios from "axios";

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  dueDate: string;
  category: string;
}

interface User {
  id: number;
  username: string;
}

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: {
    title: string;
    description: string;
    priority: string;
    status: string;
    dueDate: string;
    category: string;
  }) => void;
  taskToEdit?: Task | null;
}

export default function AddTaskModal({
  isOpen,
  onClose,
  onSubmit,
  taskToEdit,
}: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [status, setStatus] = useState("TODO");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");

  const [users, setUsers] = useState<User[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<User[]>([]);
  const [searchUser, setSearchUser] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // Reset form when opening or switching task
  useEffect(() => {
    if (!isOpen) return;

    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || "");
      setPriority(taskToEdit.priority);
      setStatus(taskToEdit.status);
      setDueDate(taskToEdit.dueDate?.slice(0, 10) || "");
      setCategory(taskToEdit.category || "");
    } else {
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setStatus("TODO");
      setDueDate("");
      setCategory("");
      setSelectedMembers([]);
      setSearchUser("");
    }
  }, [taskToEdit, isOpen]);

  // Load users
  useEffect(() => {
    if (!isOpen || taskToEdit) return;

    let cancelled = false;

    const loadUsers = async () => {
      try {
        setLoadingUsers(true);

        const response = await api.get("/auth/users", {
          headers: getHeaders(),
        });

        if (!cancelled) {
          setUsers(response.data);
        }
      } catch (error) {
        console.error("Error loading users:", error);

        if (!cancelled) {
          setUsers([]);

          if (axios.isAxiosError(error)) {
            console.error(
              "Users API status:",
              error.response?.status
            );
            console.error(
              "Users API response:",
              error.response?.data
            );
          }

          alert("ไม่สามารถโหลดรายชื่อผู้ใช้ได้");
        }
      } finally {
        if (!cancelled) {
          setLoadingUsers(false);
        }
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [isOpen, taskToEdit]);

  if (!isOpen) return null;

  const availableUsers = users.filter(
    (user) =>
      !selectedMembers.some((member) => member.id === user.id) &&
      user.username.toLowerCase().includes(searchUser.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) return;

    if (!category) {
      alert("กรุณาเลือก Category");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("ไม่พบ Token กรุณา Login ใหม่");
      return;
    }

    try {
      setSubmitting(true);

      // Create Task
      const response = await api.post(
        "/auth/newtask",
        {
          title,
          description,
          priority,
          status,
          dueDate,
          category,
        },
        {
          headers: getHeaders(),
        }
      );

      // Backend returns tasks.id
      const taskId = response.data.tasks?.id;

      if (!taskId) {
        throw new Error(
          "Backend ไม่ได้ส่ง Task ID กลับมา กรุณาตรวจสอบ API /newtask"
        );
      }

      // Assign selected members
      const memberResults = await Promise.allSettled(
        selectedMembers.map((user) =>
          api.post(
            `/auth/tasks/${taskId}/members`,
            { userId: user.id },
            { headers: getHeaders() }
          )
        )
      );

      const failedMembers = memberResults.filter(
        (result) => result.status === "rejected"
      );

      // Notify parent
      onSubmit({
        title,
        description,
        priority,
        status,
        dueDate,
        category,
      });

      onClose();

      if (failedMembers.length > 0) {
        alert(
          `สร้าง Task สำเร็จ แต่เพิ่มสมาชิกไม่สำเร็จ ${failedMembers.length} คน`
        );
      }

      // Keep existing refresh behavior
      window.location.reload();

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Backend response:", error.response?.data);
      }

      console.error("Error creating task:", error);

      alert(
        "สร้าง Task หรือเพิ่มสมาชิกไม่สำเร็จ กรุณาตรวจสอบ Backend"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Create New Task
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">

          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Task Title *
            </label>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your task..."
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          {/* Priority and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Priority
              </label>

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Status
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          {/* Category and Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="">Select Category</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Study">Study</option>
                <option value="Meeting">Meeting</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Due Date
              </label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Assign Members */}
          <div className="border-t border-slate-100 pt-4">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Assign Members
            </label>

            <div className="mb-3">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Selected Members
              </p>

              <div className="flex flex-wrap gap-2">
                {selectedMembers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-sm text-indigo-700"
                  >
                    <span>{user.username}</span>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedMembers((prev) =>
                          prev.filter((member) => member.id !== user.id)
                        )
                      }
                      className="font-bold text-indigo-500 hover:text-red-600"
                      title="Remove member"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {selectedMembers.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No members selected yet.
                  </p>
                )}
              </div>
            </div>

            <input
              type="text"
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              placeholder="Search username..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />

            <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {loadingUsers ? (
                <p className="p-3 text-center text-sm text-slate-400">
                  Loading users...
                </p>
              ) : availableUsers.length > 0 ? (
                availableUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      setSelectedMembers((prev) => [...prev, user]);
                      setSearchUser("");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-indigo-50"
                  >
                    <span className="font-medium text-slate-700">
                      {user.username}
                    </span>

                    <span className="font-semibold text-indigo-600">
                      + Add
                    </span>
                  </button>
                ))
              ) : (
                <p className="p-3 text-center text-sm text-slate-400">
                  {searchUser
                    ? "No users found."
                    : "No available users."}
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
