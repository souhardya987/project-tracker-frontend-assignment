import type { Priority, Status } from '../../types';

interface BadgeProps {
  variant: 'priority' | 'status';
  value: Priority | Status;
  children: React.ReactNode;
  className?: string;
}

const priorityStyles: Record<Priority, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200',
};

const statusStyles: Record<Status, string> = {
  'todo': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'in-progress': 'bg-blue-100 text-blue-700 border-blue-200',
  'in-review': 'bg-amber-100 text-amber-700 border-amber-200',
  'done': 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export function Badge({ variant, value, children, className = '' }: BadgeProps) {
  const styles = variant === 'priority'
    ? priorityStyles[value as Priority]
    : statusStyles[value as Status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium 
        border transition-colors duration-200 ${styles} ${className}`}
    >
      {variant === 'priority' && (
        <span className="mr-1">
          {value === 'critical' ? '🔴' : value === 'high' ? '🟠' : value === 'medium' ? '🟡' : '🟢'}
        </span>
      )}
      {children}
    </span>
  );
}
