
export interface TaskFilterValues {
  status: string;
  priority: string;
  category: string;
  dueDate: string;
}

interface TaskFilterProps {
  isOpen: boolean;
  filters: TaskFilterValues;
  onFilterChange: (filters: TaskFilterValues) => void;
}

export default function TaskFilter({
  isOpen,
  filters,
  onFilterChange,
}: TaskFilterProps) {
  if (!isOpen) return null;

  const handleChange = (
    field: keyof TaskFilterValues,
    value: string
  ) => {
    onFilterChange({
      ...filters,
      [field]: value,
    });
  };

  const clearFilters = () => {
    onFilterChange({
      status: "",
      priority: "",
      category: "",
      dueDate: "",
    });
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">
          Filter Tasks
        </h3>

        <button
          type="button"
          onClick={clearFilters}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          Clear Filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Status
          </label>

          <select
            value={filters.status}
            onChange={(e) => handleChange("status", e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-400"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Priority
          </label>

          <select
            value={filters.priority}
            onChange={(e) => handleChange("priority", e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-400"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Category
          </label>

          <select
            value={filters.category}
            onChange={(e) => handleChange("category", e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-400"
          >
            <option value="">All Categories</option>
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

          <select
            value={filters.dueDate}
            onChange={(e) => handleChange("dueDate", e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-400"
          >
            <option value="">All Dates</option>
            <option value="TODAY">Today</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>
      </div>
    </div>
  );
}
