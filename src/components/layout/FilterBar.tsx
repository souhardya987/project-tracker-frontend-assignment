import { useFilterStore } from '../../store/filterStore';
import { MultiSelect } from '../ui/MultiSelect';
import {
  STATUSES, PRIORITIES, STATUS_LABELS, PRIORITY_LABELS,
} from '../../types';
import type { Status, Priority } from '../../types';
import { getUsers } from '../../data/seed';

const statusOptions = STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }));
const priorityOptions = PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABELS[p] }));
const assigneeOptions = getUsers().map((u) => ({ value: u.id, label: u.name }));

export function FilterBar() {
  const statuses = useFilterStore((s) => s.statuses);
  const priorities = useFilterStore((s) => s.priorities);
  const assigneeIds = useFilterStore((s) => s.assigneeIds);
  const dateRange = useFilterStore((s) => s.dateRange);
  const setStatuses = useFilterStore((s) => s.setStatuses);
  const setPriorities = useFilterStore((s) => s.setPriorities);
  const setAssigneeIds = useFilterStore((s) => s.setAssigneeIds);
  const setDateRange = useFilterStore((s) => s.setDateRange);
  const clearAll = useFilterStore((s) => s.clearAll);
  const hasActive = useFilterStore((s) => s.hasActiveFilters);

  const isActive = hasActive();

  return (
    <div className="flex flex-wrap items-center gap-3 px-6 py-3 bg-white border-b border-surface-100">
      <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider shrink-0">
        Filters
      </span>

      <MultiSelect
        label="Status"
        options={statusOptions}
        selected={statuses}
        onChange={(s) => setStatuses(s as Status[])}
      />

      <MultiSelect
        label="Priority"
        options={priorityOptions}
        selected={priorities}
        onChange={(p) => setPriorities(p as Priority[])}
      />

      <MultiSelect
        label="Assignee"
        options={assigneeOptions}
        selected={assigneeIds}
        onChange={setAssigneeIds}
      />

      {/* Date Range */}
      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="date"
          value={dateRange.start || ''}
          onChange={(e) => setDateRange(e.target.value || null, dateRange.end)}
          className="px-2 py-1.5 rounded-lg border border-surface-200 text-sm text-surface-700 
            bg-white hover:border-primary-400 transition-colors duration-200 cursor-pointer"
          placeholder="From"
        />
        <span className="text-surface-300">→</span>
        <input
          type="date"
          value={dateRange.end || ''}
          onChange={(e) => setDateRange(dateRange.start, e.target.value || null)}
          className="px-2 py-1.5 rounded-lg border border-surface-200 text-sm text-surface-700 
            bg-white hover:border-primary-400 transition-colors duration-200 cursor-pointer"
          placeholder="To"
        />
      </div>

      {isActive && (
        <button
          onClick={clearAll}
          className="shrink-0 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-sm font-medium
            hover:bg-red-100 transition-colors duration-200 cursor-pointer"
        >
          ✕ Clear all
        </button>
      )}
    </div>
  );
}
