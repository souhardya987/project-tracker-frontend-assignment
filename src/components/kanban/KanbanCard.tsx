import { PRIORITY_LABELS } from '../../types';
import type { Task } from '../../types';
import { Avatar, AvatarGroup } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useCollaborationStore } from '../../store/collaborationStore';

interface KanbanCardProps {
  task: Task;
}

export function KanbanCard({ task }: KanbanCardProps) {
  const users = useCollaborationStore((s) => s.users);
  const collabUsers = users.filter((u) => u.activeTaskId === task.id);

  const todayDate = new Date();
  const today = todayDate.toISOString().split('T')[0];
  const dueDateObj = new Date(task.dueDate + 'T00:00:00');
  const isOverdue = task.dueDate < today && task.status !== 'done';
  const isDueToday = task.dueDate === today;
  const daysOverdue = isOverdue ? Math.floor((todayDate.getTime() - dueDateObj.getTime()) / (1000 * 60 * 60 * 24)) : 0;

  const formattedDueDate = dueDateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      data-task-id={task.id}
      data-task-status={task.status}
      className="bg-white rounded-xl p-3 border border-surface-200 cursor-grab
        hover:shadow-md hover:border-surface-300 hover:-translate-y-0.5
        active:cursor-grabbing active:shadow-lg
        transition-all duration-200 select-none group"
    >
      {/* Top row: Priority badge + collaboration avatars */}
      <div className="flex items-center justify-between mb-2">
        <Badge variant="priority" value={task.priority}>
          {PRIORITY_LABELS[task.priority]}
        </Badge>
        {collabUsers.length > 0 && (
          <AvatarGroup users={collabUsers} max={2} size="sm" />
        )}
      </div>

      {/* Title */}
      <h4 className="text-sm font-medium text-surface-800 mb-2 line-clamp-2 leading-snug">
        {task.title}
      </h4>

      {/* Bottom row: Assignee + due date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Avatar user={task.assignee} size="sm" />
          <span className="text-xs text-surface-500 truncate max-w-[80px]">
            {task.assignee.name.split(' ')[0]}
          </span>
        </div>

        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full
            ${isOverdue
              ? 'bg-red-100 text-red-600'
              : isDueToday
                ? 'bg-amber-100 text-amber-600'
                : 'text-surface-400'
            }`}
        >
          {isOverdue && daysOverdue > 7 ? `${daysOverdue} days overdue` : isOverdue ? '⚠ ' + formattedDueDate : isDueToday ? 'Due today' : formattedDueDate}
        </span>
      </div>
    </div>
  );
}
