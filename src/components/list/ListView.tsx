import { useMemo, useState, useRef, useCallback } from 'react';
import { useTaskStore } from '../../store/taskStore';
import { useFilterStore } from '../../store/filterStore';
import { useViewStore } from '../../store/viewStore';
import { STATUS_LABELS, PRIORITY_LABELS, STATUSES } from '../../types';
import type { SortField, Status } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

const ROW_HEIGHT = 52;
const BUFFER = 8;

const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export function ListView() {
  const tasks = useTaskStore((s) => s.tasks);
  const updateTaskStatus = useTaskStore((s) => s.updateTaskStatus);
  const statuses = useFilterStore((s) => s.statuses);
  const priorities = useFilterStore((s) => s.priorities);
  const assigneeIds = useFilterStore((s) => s.assigneeIds);
  const dateRange = useFilterStore((s) => s.dateRange);
  const sortConfig = useViewStore((s) => s.sortConfig);
  const toggleSort = useViewStore((s) => s.toggleSort);

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const filteredAndSorted = useMemo(() => {
    let result = tasks.filter((task) => {
      if (statuses.length > 0 && !statuses.includes(task.status)) return false;
      if (priorities.length > 0 && !priorities.includes(task.priority)) return false;
      if (assigneeIds.length > 0 && !assigneeIds.includes(task.assignee.id)) return false;
      if (dateRange.start && task.dueDate < dateRange.start) return false;
      if (dateRange.end && task.dueDate > dateRange.end) return false;
      return true;
    });

    result.sort((a, b) => {
      const { field, direction } = sortConfig;
      let cmp = 0;

      switch (field) {
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'priority':
          cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          break;
        case 'dueDate':
          cmp = a.dueDate.localeCompare(b.dueDate);
          break;
        case 'createdAt':
          cmp = a.createdAt.localeCompare(b.createdAt);
          break;
      }
      return direction === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [tasks, statuses, priorities, assigneeIds, dateRange, sortConfig]);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  }, []);

  const containerHeight = containerRef.current?.clientHeight || 600;
  const totalHeight = filteredAndSorted.length * ROW_HEIGHT;
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIdx = Math.min(
    filteredAndSorted.length,
    Math.ceil((scrollTop + containerHeight) / ROW_HEIGHT) + BUFFER
  );
  const visibleTasks = filteredAndSorted.slice(startIdx, endIdx);

  const SortHeader = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider 
        text-surface-500 hover:text-surface-700 transition-colors cursor-pointer select-none"
    >
      {label}
      {sortConfig.field === field && (
        <span className="text-primary-500">
          {sortConfig.direction === 'asc' ? '↑' : '↓'}
        </span>
      )}
    </button>
  );

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="flex-1 flex flex-col p-6" id="list-view">
      {/* Table Header */}
      <div className="grid grid-cols-[1fr_120px_100px_120px_100px_110px] gap-4 px-4 py-3 
        bg-surface-50 rounded-t-xl border border-surface-200 shrink-0">
        <SortHeader field="title" label="Task" />
        <span className="text-xs font-semibold uppercase tracking-wider text-surface-500">Assignee</span>
        <SortHeader field="priority" label="Priority" />
        <span className="text-xs font-semibold uppercase tracking-wider text-surface-500">Status</span>
        <SortHeader field="dueDate" label="Due Date" />
        <SortHeader field="createdAt" label="Created" />
      </div>

      {/* Virtual Scrolling Container */}
      {filteredAndSorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white border border-t-0 border-surface-200 rounded-b-xl flex-1">
          <span className="text-4xl mb-4">🔍</span>
          <h3 className="text-lg font-semibold text-surface-900 mb-2">No tasks found</h3>
          <p className="text-surface-500 mb-6 text-center max-w-sm">
            We couldn't find any tasks matching your filters. Try adjusting your search criteria.
          </p>
          <button
            onClick={() => useFilterStore.getState().clearAll()}
            className="px-4 py-2 bg-primary-50 text-primary-600 font-medium rounded-lg hover:bg-primary-100 transition-colors cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto border-x border-b border-surface-200 rounded-b-xl 
            bg-white scrollbar-thin"
          style={{ maxHeight: 'calc(100vh - 220px)' }}
        >
          <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
            {visibleTasks.map((task, i) => {
              const idx = startIdx + i;
              const dueDateObj = new Date(task.dueDate + 'T00:00:00');
              const isOverdue = task.dueDate < today && task.status !== 'done';
              const isDueToday = task.dueDate === today;
              const daysOverdue = isOverdue ? Math.floor((new Date().getTime() - dueDateObj.getTime()) / (1000 * 60 * 60 * 24)) : 0;

              return (
                <div
                  key={task.id}
                  className="grid grid-cols-[1fr_120px_100px_120px_100px_110px] gap-4 items-center 
                    px-4 border-b border-surface-100 hover:bg-surface-50 transition-colors duration-150"
                  style={{
                    position: 'absolute',
                    top: `${idx * ROW_HEIGHT}px`,
                    height: `${ROW_HEIGHT}px`,
                    width: '100%',
                  }}
                >
                  {/* Title */}
                  <span className="text-sm text-surface-800 font-medium truncate">{task.title}</span>

                  {/* Assignee */}
                  <div className="flex items-center gap-1.5">
                    <Avatar user={task.assignee} size="sm" />
                    <span className="text-xs text-surface-500 truncate">
                      {task.assignee.name.split(' ')[0]}
                    </span>
                  </div>

                  {/* Priority */}
                  <Badge variant="priority" value={task.priority}>
                    {PRIORITY_LABELS[task.priority]}
                  </Badge>

                  {/* Status dropdown */}
                  <select
                    value={task.status}
                    onChange={(e) => updateTaskStatus(task.id, e.target.value as Status)}
                    className="text-xs px-2 py-1 rounded-lg border border-surface-200 
                      bg-white text-surface-700 cursor-pointer hover:border-primary-300
                      transition-colors duration-200 outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>

                  {/* Due Date */}
                  <span className={`text-xs font-medium ${isOverdue ? 'text-red-600' : isDueToday ? 'text-amber-600' : 'text-surface-500'}`}>
                    {isOverdue && daysOverdue > 7 ? `${daysOverdue} days overdue` : isOverdue ? '⚠ ' + dueDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : isDueToday ? 'Due today' : dueDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>

                  {/* Created */}
                  <span className="text-xs text-surface-400">
                    {new Date(task.createdAt + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="text-xs text-surface-400 mt-2 px-1">
        Showing {filteredAndSorted.length} tasks {filteredAndSorted.length > 0 && `· Virtual scroll rendering ${visibleTasks.length} rows`}
      </div>
    </div>
  );
}
