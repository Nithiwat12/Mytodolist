
import TodoTasks from "../component/todo";
import InProgressTasks from "../component/inprogress";
import CompletedTasks from "../component/done";
import EditTask from "../component/edit";
import { type Task } from "../component/taskcard";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import TasksTabs from "../component/taskbar";
import Dashboard from "../component/dashboard";
import type { TaskFilterValues } from "../component/filter";
import { api } from "../api";

function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [activeTab, setActiveTab] = useState<"board" | "dashboard">("board");

  // Search and Filter
  const [searchQuery, setSearchQuery] = useState("");

  const [filters, setFilters] = useState<TaskFilterValues>({
    status: "",
    priority: "",
    category: "",
    dueDate: "",
  });

  // Filter Tasks
  const filteredTasks = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query);

      const matchesStatus =
        !filters.status || task.status === filters.status;

      const matchesPriority =
        !filters.priority || task.priority === filters.priority;

      const matchesCategory =
        !filters.category || task.category === filters.category;

      let matchesDueDate = true;

      if (filters.dueDate) {
        if (!task.dueDate) {
          matchesDueDate = false;
        } else {
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          if (filters.dueDate === "TODAY") {
            matchesDueDate = dueDate.getTime() === today.getTime();
          }

          if (filters.dueDate === "UPCOMING") {
            matchesDueDate = dueDate.getTime() > today.getTime();
          }

          if (filters.dueDate === "OVERDUE") {
            matchesDueDate =
              dueDate.getTime() < today.getTime() &&
              task.status !== "COMPLETED";
          }
        }
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesDueDate
      );
    });
  }, [tasks, searchQuery, filters]);

  // Edit Task
  const editTask = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  // Close Edit Modal
  const closeEditModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  // Update Task
  const handleUpdateTask = async (updatedTask: Task) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Session หมดอายุ กรุณา Login ใหม่");
        return;
      }

      const response = await api.put(
        `/auth/tasks/${updatedTask.id}`,
        updatedTask,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Update Success:", response.data);

      setTasks((prev) =>
        prev.map((task) =>
          task.id === updatedTask.id ? updatedTask : task
        )
      );

      closeEditModal();
      window.location.reload()
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Update Error:", error.response?.data);
        alert(
          error.response?.data?.message || "ไม่สามารถแก้ไข Task ได้"
        );
      } else {
        console.error("Update Error:", error);
        alert("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ");
      }
    }
  };

  // Delete Task
  const handleDeleteTask = async (task: Task) => {
    const confirmed = window.confirm(
      `คุณต้องการลบ "${task.title}" ใช่หรือไม่?`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Session หมดอายุ กรุณา Login ใหม่");
        return;
      }

      await api.delete(`/auth/tasks/${task.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks((prev) =>
        prev.filter((item) => item.id !== task.id)
      );

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Delete Task Error:", error.response?.data);
      } else {
        console.error("Delete Task Error:", error);
      }

      alert("ไม่สามารถลบ Task ได้");
    }
  };

  // Fetch Tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          console.error("ไม่พบ Token กรุณา Login ใหม่");
          return;
        }

        const response = await api.get("/auth/tasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = response.data;

        setTasks(
          Array.isArray(data) ? data : data.tasks || []
        );

      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.error(
            "Fetch Tasks Error:",
            error.response?.status,
            error.response?.data
          );
        } else {
          console.error("Fetch Tasks Error:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  if (loading) {
    return <p className="p-5 text-slate-500">Loading tasks...</p>;
  }

  return (
    <>
      <TasksTabs
        value={activeTab}
        onChange={setActiveTab}
        onSearch={setSearchQuery}
        filters={filters}
        onFilterChange={setFilters}
      />

      {activeTab === "board" && (
        <div className="p-5">
          <div className="my-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {filteredTasks.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800">
                {tasks.length}
              </span>{" "}
              tasks
            </p>

            {(searchQuery || Object.values(filters).some(Boolean)) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setFilters({
                    status: "",
                    priority: "",
                    category: "",
                    dueDate: "",
                  });
                }}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
            <TodoTasks
              tasks={filteredTasks}
              onEdit={editTask}
              onDelete={handleDeleteTask}
            />

            <InProgressTasks
              tasks={filteredTasks}
              onEdit={editTask}
              onDelete={handleDeleteTask}
            />

            <CompletedTasks
              tasks={filteredTasks}
              onEdit={editTask}
              onDelete={handleDeleteTask}
            />
          </div>

          {filteredTasks.length === 0 && (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 py-12 text-center">
              <p className="font-medium text-slate-600">No tasks found</p>
              <p className="mt-1 text-sm text-slate-400">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "dashboard" && (
        <div className="p-5">
          <Dashboard tasks={tasks} />
        </div>
      )}

      <EditTask
        isOpen={isModalOpen}
        task={taskToEdit}
        onClose={closeEditModal}
        onSubmit={handleUpdateTask}
      />
    </>
  );
}

export default Home;
