
import TaskCard, { type Task } from "./taskcard";

interface TodoTasksProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export default function TodoTasks({ tasks, onEdit, onDelete }: TodoTasksProps) {
  const todoTasks = tasks.filter((task) => task.status === "TODO");

  return (
    <section className="rounded-2xl bg-slate-100 p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">To Do</h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
          {todoTasks.length}
        </span>
      </div>

      <div className="space-y-3">
        {todoTasks.length > 0 ? (
          todoTasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete}/>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">
            No tasks yet
          </p>
        )}
      </div>
    </section>
  );
}
