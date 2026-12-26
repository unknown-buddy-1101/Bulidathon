import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Menu, Zap, Flame, Bell, Play } from 'lucide-react';
import { CodeArenaProvider, useCodeArena } from '../../context/CodeArenaContext';
import CodeArenaSidebar from '../../components/codearena/CodeArenaSidebar';

function CodeArenaShellInner() {
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, stats, loading } = useCodeArena();
  const navigate = useNavigate();

  return (
    <div
      className="flex rounded-2xl border overflow-hidden min-h-[calc(100vh-7.5rem)] shadow-sm"
      style={{
        backgroundColor: 'var(--ds-bg)',
        borderColor: 'var(--ds-border)',
        color: 'var(--ds-text)',
      }}
    >
      <CodeArenaSidebar
        expanded={expanded}
        onToggleExpand={() => setExpanded((e) => !e)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* CodeArena Sub-header */}
        <div
          className="h-12 px-4 flex items-center justify-between border-b shrink-0"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--ds-border)' }}
              aria-label="Open CodeArena menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold tracking-tight">CodeArena</span>
            <span
              className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full border"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
                color: 'var(--ds-text-muted)',
              }}
            >
              Lvl {stats.levelInfo.level} · {stats.levelInfo.title}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
              }}
              title="Coding XP (Independent of DevSphere XP)"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>{profile.codingXp || 0} CXP</span>
            </div>

            <div
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
              }}
              title="Coding Streak"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>{profile.codingStreak || 0}d</span>
            </div>

            <Link
              to="/codearena/notifications"
              className="relative p-1.5 rounded-lg border hover:opacity-80 transition"
              style={{ borderColor: 'var(--ds-border)' }}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {stats.unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {stats.unreadNotifications > 9 ? '9+' : stats.unreadNotifications}
                </span>
              )}
            </Link>

            <button
              onClick={() => navigate('/codearena/editor?quick=1')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer transition hover:opacity-90"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Start Coding</span>
            </button>
          </div>
        </div>

        {/* Main CodeArena Content */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {loading ? (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--ds-text-muted)' }}>
              Loading CodeArena workspace...
            </div>
          ) : (
            <Outlet />
          )}
        </div>
      </div>
    </div>
  );
}

export default function CodeArenaShell() {
  return (
    <CodeArenaProvider>
      <CodeArenaShellInner />
    </CodeArenaProvider>
  );
}
