import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  Trophy,
  History,
  Map,
  CalendarCheck,
  FolderGit2,
  MessageSquare,
  BarChart3,
  Award,
  Bot,
  UserCircle,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ShieldCheck,
  Bell,
  FileBadge2,
} from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';

export const CODEARENA_NAV = [
  { to: '/codearena', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/codearena/editor', label: 'Code Editor', icon: Code2 },
  { to: '/codearena/challenges', label: 'Challenges', icon: Award },
  { to: '/codearena/submissions', label: 'Submissions', icon: History },
  { to: '/codearena/paths', label: 'Learning Paths', icon: Map },
  { to: '/codearena/daily', label: 'Daily Challenges', icon: CalendarCheck },
  { to: '/codearena/projects', label: 'My Projects', icon: FolderGit2 },
  { to: '/codearena/community', label: 'Community', icon: MessageSquare },
  { to: '/codearena/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/codearena/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/codearena/ai', label: 'AI Assistant', icon: Bot },
  { to: '/codearena/profile', label: 'Coding Profile', icon: UserCircle },
];

const EXTRA_NAV = [
  { to: '/codearena/certificates', label: 'Certificates', icon: FileBadge2 },
  { to: '/codearena/notifications', label: 'Notifications', icon: Bell },
];

export default function CodeArenaSidebar({
  expanded,
  onToggleExpand,
  mobileOpen,
  onCloseMobile,
}) {
  const { userRole, stats } = useCodeArena();
  const isModOrAdmin = ['admin', 'challenge_moderator', 'community_moderator'].includes(userRole);

  const renderLinks = (isMobile = false) => {
    const showText = isMobile || expanded;
    return (
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {CODEARENA_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => isMobile && onCloseMobile()}
            title={!showText ? label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive ? 'text-white shadow-sm' : 'hover:opacity-90'
              }`
            }
            style={({ isActive }) =>
              isActive
                ? { backgroundColor: 'var(--ds-primary)', color: '#FFFFFF' }
                : { color: 'var(--ds-sidebar-text)' }
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {showText && <span className="truncate">{label}</span>}
            {!showText && (
              <span
                className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                {label}
              </span>
            )}
          </NavLink>
        ))}

        <div className="my-2 border-t" style={{ borderColor: 'var(--ds-sidebar-border)' }} />

        {EXTRA_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => isMobile && onCloseMobile()}
            title={!showText ? label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive ? 'text-white shadow-sm' : 'hover:opacity-90'
              }`
            }
            style={({ isActive }) =>
              isActive
                ? { backgroundColor: 'var(--ds-primary)', color: '#FFFFFF' }
                : { color: 'var(--ds-sidebar-muted)' }
            }
          >
            <div className="relative shrink-0">
              <Icon className="w-4 h-4" />
              {label === 'Notifications' && stats.unreadNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-bold">
                  {stats.unreadNotifications > 9 ? '9+' : stats.unreadNotifications}
                </span>
              )}
            </div>
            {showText && <span className="truncate">{label}</span>}
            {!showText && (
              <span
                className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                {label}
              </span>
            )}
          </NavLink>
        ))}

        {isModOrAdmin && (
          <NavLink
            to="/codearena/admin"
            onClick={() => isMobile && onCloseMobile()}
            title={!showText ? 'Moderation & Admin' : undefined}
            className="group relative flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all"
            style={({ isActive }) =>
              isActive
                ? { backgroundColor: 'var(--ds-primary)', color: '#FFFFFF' }
                : { color: 'var(--ds-sidebar-muted)' }
            }
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            {showText && <span className="truncate">Moderation & Admin</span>}
          </NavLink>
        )}
      </nav>
    );
  };

  return (
    <>
      {/* Desktop Hybrid Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r transition-all duration-200 select-none ${
          expanded ? 'w-56' : 'w-14'
        }`}
        style={{
          backgroundColor: 'var(--ds-sidebar-bg)',
          borderColor: 'var(--ds-sidebar-border)',
          color: 'var(--ds-sidebar-text)',
        }}
      >
        <div
          className="h-12 flex items-center justify-between px-3 border-b"
          style={{ borderColor: 'var(--ds-sidebar-border)' }}
        >
          {expanded && (
            <span className="text-xs font-bold tracking-wide uppercase opacity-80">
              CodeArena
            </span>
          )}
          <button
            onClick={onToggleExpand}
            className="p-1.5 rounded-lg hover:opacity-80 transition cursor-pointer mx-auto"
            title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {expanded ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderLinks(false)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside
            className="relative z-10 w-64 max-w-[80vw] h-full flex flex-col border-r shadow-2xl"
            style={{
              backgroundColor: 'var(--ds-sidebar-bg)',
              borderColor: 'var(--ds-sidebar-border)',
              color: 'var(--ds-sidebar-text)',
            }}
          >
            <div
              className="h-14 flex items-center justify-between px-4 border-b"
              style={{ borderColor: 'var(--ds-sidebar-border)' }}
            >
              <span className="text-sm font-bold">CodeArena</span>
              <button
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                aria-label="Close navigation drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderLinks(true)}
          </aside>
        </div>
      )}
    </>
  );
}
