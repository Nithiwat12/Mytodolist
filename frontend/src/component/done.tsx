
import TaskCard, { type Task } from "./taskcard";

interface CompletedTasksProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export default function CompletedTasks({ tasks, onEdit, onDelete }: CompletedTasksProps) {
  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  );

  return (
    <section className="rounded-2xl bg-emerald-50 p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Done</h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-600">
          {completedTasks.length}
        </span>
      </div>

      <div className="space-y-3">
        {completedTasks.length > 0 ? (
          completedTasks.map((task) => (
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
