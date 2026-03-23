import { useViewStore } from '../../store/viewStore';
import { useCollaborationStore } from '../../store/collaborationStore';
import { Avatar } from '../ui/Avatar';
import type { ViewType } from '../../types';

const views: { key: ViewType; label: string; icon: string }[] = [
  { key: 'kanban', label: 'Kanban', icon: '▦' },
  { key: 'list', label: 'List', icon: '☰' },
  { key: 'timeline', label: 'Timeline', icon: '⟻' },
];

export function AppHeader() {
  const currentView = useViewStore((s) => s.currentView);
  const setView = useViewStore((s) => s.setView);
  const collabUsers = useCollaborationStore((s) => s.users);

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-surface-200">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 
            flex items-center justify-center text-white font-bold text-lg shadow-md shadow-primary-200">
            P
          </div>
          <div>
            <h1 className="text-lg font-bold text-surface-900 leading-tight">Project Tracker</h1>
            <p className="text-xs text-surface-400">Multi-View Dashboard</p>
          </div>
        </div>

        {/* View Switcher */}
        <nav className="flex items-center bg-surface-100 rounded-xl p-1 gap-0.5">
          {views.map((view) => (
            <button
              key={view.key}
              id={`view-${view.key}`}
              onClick={() => setView(view.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium 
                transition-all duration-200 cursor-pointer select-none
                ${currentView === view.key
                  ? 'bg-white text-primary-600 shadow-sm shadow-surface-200'
                  : 'text-surface-500 hover:text-surface-700 hover:bg-surface-50'
                }`}
            >
              <span className="text-base">{view.icon}</span>
              <span className="hidden sm:inline">{view.label}</span>
            </button>
          ))}
        </nav>

        {/* Collaboration Presence */}
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {collabUsers.map((user) => (
              <div key={user.id} className="relative">
                <Avatar user={user} size="sm" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 
                  bg-green-400 rounded-full border-2 border-white animate-pulse" />
              </div>
            ))}
          </div>
          <span className="text-xs text-surface-400 hidden md:inline">
            {collabUsers.length} online
          </span>
        </div>
      </div>
    </header>
  );
}
