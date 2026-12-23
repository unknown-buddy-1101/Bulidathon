import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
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
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import Chatbot from './Chatbot';
import LandingPage from '../pages/LandingPage';
import Logo from './Logo';
import BrightnessMenu from './BrightnessMenu';

const DEMO_ALLOWED_PATHS = ['/', '/study', '/codearena', '/settings'];

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, submenu: [] },
  {
    to: '/study',
    label: 'StudySphere',
    icon: BookOpen,
    submenu: [
      { label: 'Tasks & Subjects', to: '/study?tab=tasks' },
      { label: 'Study Calendar', to: '/study?tab=calendar' },
      { label: 'Notes & Uploads', to: '/study?tab=notes' },
      { label: 'Friends', to: '/study?tab=friends' },
      { label: 'Study Groups', to: '/study?tab=groups' },
    ],
  },
  {
    to: '/skillbridge',
    label: 'SkillBridge',
    icon: Users,
    submenu: [
      { label: 'Discover Students', to: '/skillbridge' },
    ],
  },
  {
    to: '/codearena',
    label: 'CodeArena',
    icon: Code2,
    submenu: [
      { label: 'All Problems (420)', to: '/codearena' },
    ],
  },
  {
    to: '/growth',
    label: 'AI Growth Engine',
    icon: Sparkles,
    submenu: [
      { label: 'Recommendations & Roadmap', to: '/growth' },
    ],
  },
  {
    to: '/projects',
    label: 'ProjectHub',
    icon: FolderKanban,
    submenu: [
      { label: 'My Projects', to: '/projects' },
    ],
  },
  {
    to: '/achievements',
    label: 'Achievements',
    icon: Trophy,
    submenu: [
      { label: 'Badges & Leaderboard', to: '/achievements' },
    ],
  },
  {
    to: '/profile',
    label: 'My Profile',
    icon: User,
    submenu: [
      { label: 'Profile Overview', to: '/profile' },
    ],
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    submenu: [
      { label: 'Themes & Preferences', to: '/settings' },
    ],
  },
];

export default function Layout() {
  const { state, toggleDemoSession, updateSettings } = useApp();
  const {
    user,
    loading,
    demoMode,
    setDemoMode,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    logout,
  } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [expandedMobile, setExpandedMobile] = useState(null);
  const menuContainerRef = useRef(null);
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const location = useLocation();
  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname) || NAV_ITEMS[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setMenuOpen(false);
        setHoveredItem(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(email.trim(), password, fullName.trim());
      } else {
        await signInWithEmail(email.trim(), password);
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err.message || 'Google Sign-In failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
      >
        <p className="text-sm opacity-75">Checking authentication...</p>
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
      className="min-h-screen flex flex-col w-full transition-colors duration-200"
      style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
    >
      {/* Top Navigation */}
      <header
        className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b backdrop-blur w-full"
        style={{
          backgroundColor: 'var(--ds-surface)',
          borderColor: 'var(--ds-border)',
          color: 'var(--ds-text)',
        }}
      >
        <div className="flex items-center gap-3" ref={menuContainerRef}>
          {/* Hamburger Button */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="p-2 rounded-xl border transition cursor-pointer hover:opacity-80"
            style={{ borderColor: 'var(--ds-border)' }}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center" title="DevSphere Home">
            <Logo />
          </Link>

          <span className="opacity-30 hidden sm:inline">/</span>
          <h1 className="text-sm sm:text-base font-semibold tracking-tight">
            {currentNav.label}
          </h1>

          {/* Floating Hamburger Menu + Hover Submenu */}
          {menuOpen && (
            <div
              className="fixed top-16 left-4 sm:left-6 z-50 flex items-start"
              onMouseLeave={() => setHoveredItem(null)}
            >
              <div
                className="w-64 rounded-2xl border shadow-2xl p-2 space-y-1"
                style={{
                  backgroundColor: 'var(--ds-sidebar-bg)',
                  borderColor: 'var(--ds-sidebar-border)',
                  color: 'var(--ds-sidebar-text)',
                }}
              >
                {NAV_ITEMS.filter(
                  (item) => !demoMode || user || DEMO_ALLOWED_PATHS.includes(item.to)
                ).map((item) => {
                  const Icon = item.icon;
                  const hasSub = item.submenu && item.submenu.length > 0;
                  return (
                    <div
                      key={item.to}
                      onMouseEnter={() => setHoveredItem(item.to)}
                      className="relative"
                    >
                      <div className="flex items-center justify-between">
                        <NavLink
                          to={item.to}
                          end={item.to === '/'}
                          onClick={() => {
                            setMenuOpen(false);
                            setHoveredItem(null);
                          }}
                          style={({ isActive }) =>
                            isActive
                              ? { backgroundColor: 'var(--ds-primary)', color: '#FFFFFF' }
                              : { color: 'var(--ds-sidebar-muted)' }
                          }
                          className="flex-1 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition hover:opacity-90"
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </NavLink>
                        {hasSub && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobile(expandedMobile === item.to ? null : item.to)
                            }
                            className="p-2 md:hidden opacity-75"
                            aria-label="Expand submenu"
                          >
                            <ChevronRight
                              className={`w-4 h-4 transition-transform ${
                                expandedMobile === item.to ? 'rotate-90' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {/* Mobile inline submenu */}
                      {hasSub && expandedMobile === item.to && (
                        <div className="pl-9 pr-2 py-1 space-y-1 md:hidden">
                          {item.submenu.map((sub) => (
                            <button
                              key={sub.to}
                              type="button"
                              onClick={() => {
                                navigate(sub.to);
                                setMenuOpen(false);
                              }}
                              className="block w-full text-left text-xs py-1.5 px-2 rounded-lg opacity-80 hover:opacity-100"
                            >
                              {sub.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div
                  className="pt-2 mt-2 border-t px-2 pb-1"
                  style={{ borderColor: 'var(--ds-sidebar-border)' }}
                >
                  <button
                    onClick={logout}
                    className="w-full py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{user ? 'Sign Out' : 'Exit Demo'}</span>
                  </button>
                </div>
              </div>

              {/* Desktop Hover Submenu Panel */}
              {hoveredItem &&
                NAV_ITEMS.find((i) => i.to === hoveredItem)?.submenu?.length > 0 && (
                  <div
                    className="hidden md:block ml-2 w-56 rounded-2xl border shadow-2xl p-2 space-y-1"
                    style={{
                      backgroundColor: 'var(--ds-sidebar-bg)',
                      borderColor: 'var(--ds-sidebar-border)',
                      color: 'var(--ds-sidebar-text)',
                    }}
                  >
                    <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider opacity-60">
                      {NAV_ITEMS.find((i) => i.to === hoveredItem)?.label}
                    </p>
                    {NAV_ITEMS.find((i) => i.to === hoveredItem)?.submenu.map((sub) => (
                      <button
                        key={sub.to}
                        type="button"
                        onClick={() => {
                          navigate(sub.to);
                          setMenuOpen(false);
                          setHoveredItem(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-white/10 transition cursor-pointer"
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          )}
        </div>

        {/* Right Controls */}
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
            className="w-9 h-9 rounded-full text-white font-semibold text-xs flex items-center justify-center shadow-sm hover:opacity-90 transition"
            style={{ backgroundColor: 'var(--ds-primary)' }}
            title={state.profile.name}
          >
            {state.profile.avatar}
          </Link>
        </div>
      </header>

      {/* Full-Width Page Content */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>

      <Chatbot />
    </div>
  );
}
