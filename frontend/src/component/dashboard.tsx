
import { type Task } from "./taskcard";

interface DashboardProps {
  tasks: Task[];
}

export default function Dashboard({ tasks }: DashboardProps) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const normalizeStatus = (status: string) =>
    status.toLowerCase().replace(/[\s_-]/g, "");

  const isCompleted = (task: Task) =>
    ["completed", "done", "complete"].includes(
      normalizeStatus(task.status)
    );

  const isInProgress = (task: Task) =>
    ["inprogress", "inprocess"].includes(
      normalizeStatus(task.status)
    );

  const isPending = (task: Task) =>
    ["todo", "pending", "notstarted"].includes(
      normalizeStatus(task.status)
    );

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(isCompleted);
  const inProgressTasks = tasks.filter(isInProgress);
  const pendingTasks = tasks.filter(isPending);

  const completionRate =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks.length / totalTasks) * 100);

  const getDueDate = (task: Task) => {
    if (!task.dueDate) return null;

    const date = new Date(task.dueDate);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const overdueTasks = tasks.filter((task) => {
    const dueDate = getDueDate(task);
    return dueDate && dueDate < today && !isCompleted(task);
  });

  const upcomingTasks = tasks
    .filter((task) => {
      const dueDate = getDueDate(task);
      return dueDate && dueDate >= today && !isCompleted(task);
    })
    .sort(
      (a, b) =>
        getDueDate(a)!.getTime() - getDueDate(b)!.getTime()
    )
    .slice(0, 5);

  const categoryCounts = tasks.reduce<Record<string, number>>(
    (acc, task) => {
      const category = task.category || "Other";
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    },
    {}
  );

  const statusData = [
    {
      label: "Completed",
      count: completedTasks.length,
      color: "bg-emerald-500",
      text: "text-emerald-600",
    },
    {
      label: "In Progress",
      count: inProgressTasks.length,
      color: "bg-amber-500",
      text: "text-amber-600",
    },
    {
      label: "Pending",
      count: pendingTasks.length,
      color: "bg-slate-400",
      text: "text-slate-500",
    },
  ];

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const cards = [
    {
      label: "Total Tasks",
      count: totalTasks,
      icon: "📋",
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "In Progress",
      count: inProgressTasks.length,
      icon: "⏳",
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Completed",
      count: completedTasks.length,
      icon: "✓",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending",
      count: pendingTasks.length,
      icon: "○",
      color: "bg-slate-100 text-slate-600",
    },
  ];

  return (
    <section className="w-full space-y-6 p-5 sm:p-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Dashboard Overview
        </h2>
        
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {card.label}
              </p>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${card.color}`}
              >
                {card.icon}
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">
              {card.count}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Tasks
            </p>
          </div>
        ))}
      </div>

      {/* Progress and Status */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Task Completion
              </h3>
              
            </div>
            <span className="text-2xl font-bold text-indigo-600">
              {completionRate}%
            </span>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-500">
            {completedTasks.length} of {totalTasks} tasks completed
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">
            Task Overview
          </h3>
          

          <div className="mt-5 space-y-4">
            {statusData.map((item) => {
              const percentage =
                totalTasks === 0
                  ? 0
                  : (item.count / totalTasks) * 100;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-slate-600">
                      {item.label}
                    </span>
                    <span className={`font-semibold ${item.text}`}>
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upcoming and Overdue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Upcoming Tasks
              </h3>
              
            </div>
            <span className="rounded-lg bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-600">
              {upcomingTasks.length}
            </span>
          </div>

          {upcomingTasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No upcoming tasks
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {task.category || "Other"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-slate-500">
                    {formatDate(getDueDate(task)!)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Overdue Tasks
              </h3>
              
            </div>
            <span className="rounded-lg bg-red-50 px-3 py-1 text-sm font-semibold text-red-600">
              {overdueTasks.length}
            </span>
          </div>

          {overdueTasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No overdue tasks
            </p>
          ) : (
            <div className="space-y-3">
              {overdueTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-red-500">
                      {task.category || "Other"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-red-500">
                    {formatDate(getDueDate(task)!)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">
          Category Overview
        </h3>
        

        {Object.keys(categoryCounts).length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            No categories available
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div
                key={category}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-4"
              >
                <span className="text-sm font-medium text-slate-700">
                  {category}
                </span>
                <span className="rounded-lg bg-white px-3 py-1 text-sm font-bold text-indigo-600 shadow-sm">
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
