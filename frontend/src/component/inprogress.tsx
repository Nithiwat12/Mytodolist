
import TaskCard, { type Task } from "./taskcard";

interface InProgressTasksProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export default function InProgressTasks({ tasks, onEdit, onDelete }: InProgressTasksProps) {
  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  );

  return (
    <section className="rounded-2xl bg-indigo-50 p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">In Progress</h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-indigo-600">
          {inProgressTasks.length}
        </span>
      </div>

      <div className="space-y-3">
        {inProgressTasks.length > 0 ? (
          inProgressTasks.map((task) => (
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
