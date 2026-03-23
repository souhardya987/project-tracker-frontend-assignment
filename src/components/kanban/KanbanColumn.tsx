import { STATUS_LABELS } from '../../types';
import type { Task, Status } from '../../types';
import { KanbanCard } from './KanbanCard';

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
}

const statusColorMap: Record<Status, string> = {
  'todo': 'bg-indigo-500',
  'in-progress': 'bg-blue-500',
  'in-review': 'bg-amber-500',
  'done': 'bg-emerald-500',
};

export function KanbanColumn({ status, tasks }: KanbanColumnProps) {
  return (
    <div
      data-column-status={status}
      className="flex flex-col min-w-[280px] w-[280px] bg-surface-50 rounded-2xl 
        border border-surface-200 transition-all duration-200 shrink-0"
    >
      {/* Column Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-surface-200">
        <div className={`w-2.5 h-2.5 rounded-full ${statusColorMap[status]}`} />
        <h3 className="text-sm font-semibold text-surface-700">{STATUS_LABELS[status]}</h3>
        <span className="ml-auto text-xs font-medium text-surface-400 bg-surface-200 
          px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Cards Container */}
      <div className="flex-1 p-2 overflow-y-auto scrollbar-thin max-h-[calc(100vh-220px)] space-y-2">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-surface-400">
            <span className="text-3xl mb-2">📋</span>
            <p className="text-sm">No tasks</p>
          </div>
        ) : (
          tasks.map((task) => (
            <KanbanCard key={task.id} task={task} />
          ))
        )}
      </div>
    </div>
  );
}
