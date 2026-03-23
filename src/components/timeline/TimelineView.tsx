import { useMemo, useRef } from 'react';
import { useTaskStore } from '../../store/taskStore';
import { useFilterStore } from '../../store/filterStore';
import type { Task, Priority } from '../../types';
import { Avatar } from '../ui/Avatar';

const DAY_WIDTH = 36;
const ROW_HEIGHT = 40;
const HEADER_HEIGHT = 60;

const priorityColorMap: Record<Priority, { bar: string; border: string }> = {
  critical: { bar: '#ef4444', border: '#dc2626' },
  high: { bar: '#f97316', border: '#ea580c' },
  medium: { bar: '#eab308', border: '#ca8a04' },
  low: { bar: '#22c55e', border: '#16a34a' },
};

export function TimelineView() {
  const tasks = useTaskStore((s) => s.tasks);
  const statuses = useFilterStore((s) => s.statuses);
  const priorities = useFilterStore((s) => s.priorities);
  const assigneeIds = useFilterStore((s) => s.assigneeIds);
  const dateRange = useFilterStore((s) => s.dateRange);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (statuses.length > 0 && !statuses.includes(task.status)) return false;
      if (priorities.length > 0 && !priorities.includes(task.priority)) return false;
      if (assigneeIds.length > 0 && !assigneeIds.includes(task.assignee.id)) return false;
      if (dateRange.start && task.dueDate < dateRange.start) return false;
      if (dateRange.end && task.dueDate > dateRange.end) return false;
      return true;
    }).slice(0, 100); // Limit to 100 tasks for timeline performance
  }, [tasks, statuses, priorities, assigneeIds, dateRange]);

  // Calculate date range: current month ± 2 weeks
  const today = new Date();
  const timelineStart = new Date(today);
  timelineStart.setDate(timelineStart.getDate() - 14);
  const timelineEnd = new Date(today);
  timelineEnd.setDate(timelineEnd.getDate() + 45);

  const days: Date[] = [];
  const current = new Date(timelineStart);
  while (current <= timelineEnd) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  const totalWidth = days.length * DAY_WIDTH;
  const todayOffset = Math.floor(
    (today.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24)
  ) * DAY_WIDTH;

  const getBarPosition = (task: Task) => {
    const start = task.startDate
      ? new Date(task.startDate + 'T00:00:00')
      : new Date(task.dueDate + 'T00:00:00');
    const end = new Date(task.dueDate + 'T00:00:00');

    const startOffset = Math.floor(
      (start.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24)
    );
    const duration = Math.max(1, Math.floor(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1);

    return {
      left: startOffset * DAY_WIDTH,
      width: duration * DAY_WIDTH,
      isSingleDay: !task.startDate || task.startDate === task.dueDate,
    };
  };

  const formatMonth = (date: Date) =>
    date.toLocaleDateString('en-US', { month: 'short' });

  return (
    <div className="flex-1 flex flex-col p-6" id="timeline-view">
      <div className="flex rounded-xl border border-surface-200 bg-white overflow-hidden">
        {/* Task labels (left panel) */}
        <div className="w-[220px] shrink-0 border-r border-surface-200 bg-surface-50">
          <div className="h-[60px] flex items-end px-3 pb-2 border-b border-surface-200">
            <span className="text-xs font-semibold text-surface-500 uppercase tracking-wider">
              Task
            </span>
          </div>
          <div className="overflow-y-auto scrollbar-thin" style={{ maxHeight: 'calc(100vh - 280px)' }}>
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-2 px-3 border-b border-surface-100 
                  hover:bg-surface-100 transition-colors"
                style={{ height: `${ROW_HEIGHT}px` }}
              >
                <Avatar user={task.assignee} size="sm" />
                <span className="text-xs text-surface-700 truncate flex-1">{task.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline (right panel) */}
        <div
          ref={containerRef}
          className="flex-1 overflow-x-auto overflow-y-auto scrollbar-thin"
          style={{ maxHeight: 'calc(100vh - 220px)' }}
        >
          <div style={{ width: `${totalWidth}px`, position: 'relative' }}>
            {/* Date headers */}
            <div className="flex border-b border-surface-200 sticky top-0 bg-white z-10"
              style={{ height: `${HEADER_HEIGHT}px` }}>
              {days.map((day, i) => {
                const isFirstOfMonth = day.getDate() === 1;
                const isToday =
                  day.toISOString().split('T')[0] === today.toISOString().split('T')[0];
                const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                return (
                  <div
                    key={i}
                    className={`flex flex-col items-center justify-end pb-1 border-r border-surface-100
                      ${isWeekend ? 'bg-surface-50' : ''} ${isToday ? 'bg-primary-50' : ''}`}
                    style={{ width: `${DAY_WIDTH}px`, minWidth: `${DAY_WIDTH}px` }}
                  >
                    {isFirstOfMonth && (
                      <span className="text-[10px] font-bold text-surface-600 uppercase">
                        {formatMonth(day)}
                      </span>
                    )}
                    <span className={`text-[10px] font-medium 
                      ${isToday ? 'text-primary-600 font-bold' : 'text-surface-400'}`}>
                      {day.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Today marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-400 z-20 pointer-events-none"
              style={{ left: `${todayOffset + DAY_WIDTH / 2}px` }}
            >
              <div className="absolute -top-1 -left-1.5 w-3.5 h-3.5 rounded-full bg-red-400 
                border-2 border-white" />
            </div>

            {/* Task bars */}
            {filteredTasks.map((task, rowIdx) => {
              const { left, width, isSingleDay } = getBarPosition(task);
              const colors = priorityColorMap[task.priority];

              return (
                <div
                  key={task.id}
                  className="absolute flex items-center"
                  style={{
                    top: `${HEADER_HEIGHT + rowIdx * ROW_HEIGHT + 6}px`,
                    left: `${left}px`,
                    height: `${ROW_HEIGHT - 12}px`,
                  }}
                >
                  {isSingleDay ? (
                    <div
                      className="w-5 h-5 rounded-full border-2 shadow-sm"
                      style={{ backgroundColor: colors.bar, borderColor: colors.border }}
                      title={task.title}
                    />
                  ) : (
                    <div
                      className="h-full rounded-md shadow-sm hover:shadow-md 
                        transition-shadow duration-200 cursor-pointer"
                      style={{
                        width: `${Math.max(width, 8)}px`,
                        backgroundColor: colors.bar,
                        borderLeft: `3px solid ${colors.border}`,
                        opacity: 0.85,
                      }}
                      title={task.title}
                    />
                  )}
                </div>
              );
            })}

            {/* Row grid lines */}
            {filteredTasks.map((_, i) => (
              <div
                key={`grid-${i}`}
                className="absolute left-0 right-0 border-b border-surface-50"
                style={{ top: `${HEADER_HEIGHT + i * ROW_HEIGHT}px` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="text-xs text-surface-400 mt-2 px-1">
        Showing {filteredTasks.length} tasks · Timeline: {timelineStart.toLocaleDateString()} — {timelineEnd.toLocaleDateString()}
      </div>
    </div>
  );
}
