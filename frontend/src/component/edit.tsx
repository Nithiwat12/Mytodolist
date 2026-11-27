
import { api } from '../api';
import { useEffect, useState } from "react";

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate: string;
  category: string | { id: number; name: string };
}

interface User {
  id: number;
  username: string;
}

interface EditTaskProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onSubmit: (task: Omit<Task, "category"> & { category: string }) => void;
}

export default function EditTask({
  isOpen,
  task,
  onClose,
  onSubmit,
}: EditTaskProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [status, setStatus] = useState("TODO");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");

  // Member states
  const [users, setUsers] = useState<User[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [searchUser, setSearchUser] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);

  // Get authentication headers
  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // Load task information
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setPriority(task.priority);
      setStatus(task.status);
      setDueDate(task.dueDate?.slice(0, 10) || "");

      const categoryName =
        typeof task.category === "object"
          ? task.category?.name
          : task.category;

      setCategory(categoryName || "");
    }
  }, [task]);

  // Load users and assigned members
  useEffect(() => {
    if (!isOpen || !task) return;

    const loadMembers = async () => {
      try {
        setMemberLoading(true);

        const [usersResponse, membersResponse] = await Promise.all([
          api.get('/users', {
            headers: getHeaders(),
          }),
          api.get(`/tasks/${task.id}/members`, {
            headers: getHeaders(),
          }),
        ]);

        setUsers(usersResponse.data);
        setMembers(membersResponse.data);
      } catch (error) {
        console.error("Error loading members:", error);
        alert("ไม่สามารถโหลดรายชื่อผู้ใช้ได้");
      } finally {
        setMemberLoading(false);
      }
    };

    loadMembers();
  }, [isOpen, task?.id]);

  // Add member
  const handleAddMember = async (user: User) => {
    if (!task) return;

    try {
      await api.post(
        `/tasks/${task.id}/members`,
        { userId: user.id },
        { headers: getHeaders() }
      );

      setMembers((prev) => [...prev, user]);
      setSearchUser("");
    } catch (error) {
      console.error("Error adding member:", error);
      alert("ไม่สามารถเพิ่มสมาชิกได้");
    }
  };

  // Remove member
  const handleRemoveMember = async (userId: number) => {
    if (!task) return;

    try {
      await api.delete(
        `/tasks/${task.id}/members/${userId}`,
        { headers: getHeaders() }
      );

      setMembers((prev) =>
        prev.filter((member) => member.id !== userId)
      );
    } catch (error) {
      console.error("Error removing member:", error);
      alert("ไม่สามารถนำสมาชิกออกได้");
    }
  };

  // Filter users
  const availableUsers = users.filter(
    (user) =>
      !members.some((member) => member.id === user.id) &&
      user.username.toLowerCase().includes(searchUser.toLowerCase())
  );

  if (!isOpen || !task) return null;

  // Submit edited task
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!category) {
      alert("กรุณาเลือก Category");
      return;
    }

    onSubmit({
      id: task.id,
      title,
      description,
      priority,
      status,
      dueDate,
      category,
    });
  };


}


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <h2 className="text-xl font-bold text-slate-900">
            Edit Task
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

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
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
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
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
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
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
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
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
              />
            </div>
          </div>

          {/* Assign Members */}
          <div className="border-t border-slate-100 pt-4">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Assign Members
            </label>

            {/* Selected members */}
            <div className="mb-3">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Assigned Members
              </p>

              <div className="flex flex-wrap gap-2">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-sm text-indigo-700"
                  >
                    <span>{member.username}</span>

                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.id)}
                      className="font-bold text-indigo-500 hover:text-red-600"
                      title="Remove member"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {members.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No members assigned yet.
                  </p>
                )}
              </div>
            </div>

            {/* Search users */}
            <label className="mb-2 block text-xs font-medium text-slate-500">
              Add people
            </label>

            <input
              type="text"
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              placeholder="Search username..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />

            {/* User list */}
            <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {memberLoading ? (
                <p className="p-3 text-center text-sm text-slate-400">
                  Loading users...
                </p>
              ) : availableUsers.length > 0 ? (
                availableUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleAddMember(user)}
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
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
