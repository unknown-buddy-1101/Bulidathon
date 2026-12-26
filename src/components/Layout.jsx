import { useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Code2,
  Sparkles,
  FolderKanban,
  Trophy,
  User,
  Settings,
  Menu,
  X,
  Flame,
  Star,
  LogIn,
  LogOut,
  Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import Chatbot from './Chatbot';
import LandingPage from '../pages/LandingPage';
import Logo from './Logo';
import BrightnessMenu from './BrightnessMenu';

const DEMO_ALLOWED_PATHS = ['/', '/study', '/codearena', '/settings'];

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/study', label: 'StudySphere', icon: BookOpen },
  { to: '/skillbridge', label: 'SkillBridge', icon: Users },
  { to: '/codearena', label: 'CodeArena', icon: Code2 },
  { to: '/growth', label: 'AI Growth Engine', icon: Sparkles },
  { to: '/projects', label: 'ProjectHub', icon: FolderKanban },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const { state, toggleDemoSession } = useApp();
  const { user, role, loading, demoMode, logout } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const location = useLocation();
  const visibleItems = NAV_ITEMS.filter(
    (item) => !demoMode || user || DEMO_ALLOWED_PATHS.includes(item.to)
  );
  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || NAV_ITEMS[0];

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-6 relative overflow-hidden"
        style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
      >
        <div
          className="absolute w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--ds-primary), var(--ds-secondary))' }}
        />
        <div style={{ perspective: '800px' }}>
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-2xl animate-pulse"
            style={{
              background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
              transform: 'rotateX(18deg) rotateY(-22deg)',
              boxShadow: '0 20px 40px rgba(109, 92, 232, 0.35)',
            }}
          >
            DS
          </div>
        </div>
        <div className="text-center space-y-1 z-10">
          <p className="text-sm font-semibold tracking-wide">DevSphere</p>
          <p className="text-xs opacity-70">Initializing your workspace...</p>
        </div>
      </div>
    );
  }

  if (!user && !demoMode) {
    return <LandingPage />;
  }

  if (!state.settings.sessionActive) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
      >
        <div
          className="border rounded-2xl p-8 max-w-md w-full text-center shadow-xl"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <div className="w-14 h-14 rounded-2xl bg-[#6D5CE8]/20 text-[#6D5CE8] flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Demo Session Ended</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--ds-text-muted)' }}>
            You have exited the DevSphere demo session. Your local progress is preserved.
          </p>
          <button
            onClick={() => toggleDemoSession(true)}
            style={{ backgroundColor: 'var(--ds-primary)' }}
            className="w-full py-2.5 px-4 rounded-xl text-white font-medium transition cursor-pointer"
          >
            Resume Demo Session
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex w-full transition-colors duration-200"
      style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
    >
      {/* Desktop Compact Icon-Only Sidebar */}
      <aside
        className="hidden md:flex flex-col items-center w-16 shrink-0 border-r sticky top-0 h-screen py-3 z-40"
        style={{
          backgroundColor: 'var(--ds-sidebar-bg)',
          borderColor: 'var(--ds-sidebar-border)',
          color: 'var(--ds-sidebar-text)',
        }}
      >
        <Link to="/" className="mb-4 p-1.5 rounded-xl hover:opacity-90 transition" title="DevSphere">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
            style={{
              background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
            }}
          >
            DS
          </div>
        </Link>

        <nav className="flex-1 flex flex-col items-center gap-1.5 w-full px-2">
          {visibleItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className="group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all"
              style={({ isActive }) =>
                isActive
                  ? {
                      backgroundColor: 'var(--ds-primary)',
                      color: '#FFFFFF',
                      boxShadow: '0 4px 14px rgba(109, 92, 232, 0.35)',
                    }
                  : { color: 'var(--ds-sidebar-muted)' }
              }
            >
              <Icon className="w-4.5 h-4.5" />
              <span
                className="pointer-events-none absolute left-13 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                {label}
              </span>
            </NavLink>
          ))}

          {role === 'admin' && (
            <NavLink
              to="/admin"
              aria-label="Admin"
              className="group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all"
              style={({ isActive }) =>
                isActive
                  ? { backgroundColor: 'var(--ds-primary)', color: '#FFFFFF' }
                  : { color: 'var(--ds-sidebar-muted)' }
              }
            >
              <Shield className="w-4.5 h-4.5" />
              <span
                className="pointer-events-none absolute left-13 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        <button
          onClick={logout}
          title={user ? 'Sign Out' : 'Exit Demo'}
          aria-label={user ? 'Sign Out' : 'Exit Demo'}
          className="group relative w-10 h-10 rounded-xl flex items-center justify-center text-rose-400 hover:bg-rose-500/15 transition cursor-pointer mt-2"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span
            className="pointer-events-none absolute left-13 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border"
            style={{
              backgroundColor: 'var(--ds-surface)',
              color: 'var(--ds-text)',
              borderColor: 'var(--ds-border)',
            }}
          >
            {user ? 'Sign Out' : 'Exit Demo'}
          </span>
        </button>
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside
            className="relative z-10 w-64 max-w-[80vw] h-full flex flex-col border-r shadow-2xl p-3"
            style={{
              backgroundColor: 'var(--ds-sidebar-bg)',
              borderColor: 'var(--ds-sidebar-border)',
              color: 'var(--ds-sidebar-text)',
            }}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: 'var(--ds-sidebar-border)' }}>
              <Logo />
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {visibleItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition"
                  style={({ isActive }) =>
                    isActive
                      ? { backgroundColor: 'var(--ds-primary)', color: '#FFFFFF' }
                      : { color: 'var(--ds-sidebar-muted)' }
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <button
              onClick={logout}
              className="mt-3 w-full py-2.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{user ? 'Sign Out' : 'Exit Demo'}</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header
          className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b backdrop-blur-md w-full"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl border transition cursor-pointer hover:opacity-80"
              style={{ borderColor: 'var(--ds-border)' }}
              aria-label="Open navigation drawer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" className="flex items-center md:hidden" title="DevSphere Home">
              <Logo />
            </Link>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-60">
                DevSphere
              </span>
              <span className="opacity-30">/</span>
            </div>
            <h1 className="text-sm sm:text-base font-semibold tracking-tight">
              {currentNav.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <BrightnessMenu />

            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border"
              style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-primary)' }}
              title={`XP: ${state.xp} earned`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{state.xp} XP</span>
            </div>

            <div
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border text-amber-500"
              style={{ borderColor: 'var(--ds-border)' }}
              title={`${state.streak}-day streak`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{state.streak}d</span>
            </div>

            <Link
              to="/profile"
              className="w-9 h-9 rounded-full text-white font-semibold text-xs flex items-center justify-center shadow-sm hover:opacity-90 transition overflow-hidden"
              style={{ backgroundColor: 'var(--ds-primary)' }}
              title={state.profile.name}
            >
              {state.profile.photoURL ? (
                <img
                  src={state.profile.photoURL}
                  alt={state.profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                state.profile.avatar
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>

      <Chatbot />
    </div>
  );
}
