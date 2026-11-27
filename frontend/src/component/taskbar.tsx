
import { useState, type ReactNode } from "react";
import SearchBar from "./search";
import TaskFilter, { type TaskFilterValues } from "./filter";
import AddTaskModal from "../component/addtask";

type TabKey = "board" | "dashboard";

interface TabItem {
  key: TabKey;
  label: string;
  icon: ReactNode;
}

const TABS: TabItem[] = [
  {
    key: "board",
    label: "Board",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="8" height="18" rx="2" />
        <rect x="13" y="3" width="8" height="12" rx="2" />
      </svg>
    ),
  },
  {
    key: "dashboard",
    label: "Dashboard",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M3 9h18M10 9v12" />
      </svg>
    ),
  },
];

interface TasksTabsProps {
  value?: TabKey;
  onChange?: (tab: TabKey) => void;
  onSearch?: (query: string) => void;
  filters: TaskFilterValues;
  onFilterChange: (filters: TaskFilterValues) => void;
}

export default function TasksTabs({
  value,
  onChange,
  onSearch,
  filters,
  onFilterChange,
}: TasksTabsProps) {
  const [inner, setInner] = useState<TabKey>("board");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const active = value ?? inner;

  const select = (key: TabKey) => {
    setInner(key);
    onChange?.(key);
  };

  return (
    <>
      <section className="w-full bg-slate-50">
        <header className="px-5 pt-7 pb-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    My Tasks
                  </h1>

                  <button
                    type="button"
                    onClick={() => setIsFilterOpen((prev) => !prev)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      isFilterOpen
                        ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                    }`}
                  >
                    <span>☷</span>
                    Filter
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500"
                  >
                    + Add Task
                  </button>
                </div>
              </div>

              <TaskFilter
                isOpen={isFilterOpen}
                filters={filters}
                onFilterChange={onFilterChange}
              />
            </div>

            <div className="w-full sm:w-80">
              <SearchBar
                onSearch={onSearch}
                className="sm:w-full"
              />
            </div>
          </div>
        </header>

        <div className="border-y border-slate-200 bg-white px-5 sm:px-8">
          <nav
            role="tablist"
            aria-label="Task views"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {TABS.map((tab) => {
              const isActive = tab.key === active;

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => select(tab.key)}
                  className={`relative flex shrink-0 items-center gap-2 px-5 py-4 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "text-indigo-700"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.icon}
                  {tab.label}

                  {isActive && (
                    <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-indigo-600" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={() => {}}
      />
    </>
  );
}
