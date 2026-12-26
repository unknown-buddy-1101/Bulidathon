import { Link } from 'react-router-dom';
import {
  Zap,
  TrendingUp,
  BookOpen,
  Code2,
  Users,
  Sparkles,
  Trophy,
  FolderKanban,
  ArrowRight,
  Clock,
  User,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';

function getDevSphereLevel(xp) {
  const level = Math.floor(xp / 100) + 1;
  const currentMin = (level - 1) * 100;
  const nextMin = level * 100;
  const pct = Math.min(100, Math.round(((xp - currentMin) / 100) * 100));
  return { level, nextMin, pct };
}

export default function Dashboard() {
  const { state, derived } = useApp();
  const levelInfo = getDevSphereLevel(state.xp || 0);
  const completedProjectsCount = state.projects.filter((p) => p.status === 'Completed').length;
  const studyPct =
    derived.totalTasksCount > 0
      ? Math.round((derived.completedTasksCount / derived.totalTasksCount) * 100)
      : 0;

  const stats = [
    {
      label: 'Total XP',
      value: state.xp,
      sub: `Level ${levelInfo.level} · ${levelInfo.pct}% to Lvl ${levelInfo.level + 1}`,
      icon: Zap,
      accent: 'text-[#34D399]',
      bg: 'bg-[#34D399]/10',
    },
    {
      label: 'Growth Score',
      value: `${derived.growthScore}%`,
      sub: `${state.streak}d active streak`,
      icon: TrendingUp,
      accent: 'text-[#6D5CE8]',
      bg: 'bg-[#6D5CE8]/15',
    },
    {
      label: 'Study Progress',
      value: `${derived.completedTasksCount}/${derived.totalTasksCount}`,
      sub: `${studyPct}% tasks completed`,
      icon: BookOpen,
      accent: 'text-[#3B82F6]',
      bg: 'bg-[#3B82F6]/15',
    },
    {
      label: 'Projects & Milestones',
      value: `${state.projects.length}`,
      sub: `${completedProjectsCount} completed · ${derived.completedMilestones} milestones`,
      icon: FolderKanban,
      accent: 'text-amber-400',
      bg: 'bg-amber-400/15',
    },
    {
      label: 'Coding & Peers',
      value: `${derived.solvedCount}`,
      sub: `Solved · ${derived.connectedCount} SkillBridge peers`,
      icon: Code2,
      accent: 'text-cyan-400',
      bg: 'bg-cyan-400/15',
    },
  ];

  const unlockedAchievements = derived.achievements.filter((a) => a.unlocked);

  return (
    <div className="space-y-6">
      {/* Welcome Banner with Profile Picture & Level Progress */}
      <div
        className="rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 border shadow-sm"
        style={{
          backgroundColor: 'var(--ds-surface)',
          borderColor: 'var(--ds-border)',
          color: 'var(--ds-text)',
        }}
      >
        <div className="flex items-center gap-4">
          <Link
            to="/profile"
            className="w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-md"
            style={{
              background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
            }}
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
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: 'var(--ds-primary)' }}>
              DevSphere • Level {levelInfo.level} Student
            </p>
            <h2 className="text-2xl font-bold">
              Welcome back, {state.profile.name.split(' ')[0]}!
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
              {state.profile.college ? `${state.profile.college} • ` : ''}
              {state.profile.course} • {state.profile.semester}
            </p>
            <div className="w-full max-w-xs h-1.5 rounded-full mt-2.5 overflow-hidden" style={{ backgroundColor: 'var(--ds-surface-alt)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${levelInfo.pct}%`, backgroundColor: 'var(--ds-primary)' }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/study"
            style={{ backgroundColor: 'var(--ds-primary)' }}
            className="px-4 py-2 rounded-xl text-white text-sm font-medium transition hover:opacity-90"
          >
            + Study Task
          </Link>
          <Link
            to="/codearena"
            style={{ backgroundColor: 'var(--ds-secondary)' }}
            className="px-4 py-2 rounded-xl text-white text-sm font-medium transition hover:opacity-90"
          >
            Open CodeArena
          </Link>
          <Link
            to="/projects"
            className="px-4 py-2 rounded-xl border text-sm font-medium transition hover:opacity-80"
            style={{ borderColor: 'var(--ds-border)', backgroundColor: 'var(--ds-surface-alt)' }}
          >
            ProjectHub
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, sub, icon: Icon, accent, bg }) => (
          <div
            key={label}
            className="rounded-2xl p-4 flex flex-col justify-between border shadow-sm transition hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                {label}
              </span>
              <div className={`p-2 rounded-xl ${bg} ${accent}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-[11px] mt-1 truncate" style={{ color: 'var(--ds-text-muted)' }}>
              {sub}
            </p>
          </div>
        ))}
      </div>

      {/* Weekly Activity Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          className="lg:col-span-2 rounded-2xl p-5 border shadow-sm"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Weekly XP Activity</h3>
            <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              Live from your actions
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.weeklyActivity}>
                <XAxis dataKey="day" stroke="var(--ds-chart-axis)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--ds-chart-axis)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: '12px',
                    color: 'var(--ds-text)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="xp" fill="var(--ds-chart-bar)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="rounded-2xl p-5 flex flex-col border shadow-sm"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4" style={{ color: 'var(--ds-secondary)' }} />
            Recent Activity
          </h3>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-60">
            {state.activityLog.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                  No activity yet.
                </p>
                <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  Complete a study task, coding challenge, or project milestone to start earning XP.
                </p>
              </div>
            ) : (
              state.activityLog.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-xl border flex items-start justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{act.title}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                      {act.timestamp}
                    </p>
                  </div>
                  {act.xp > 0 && (
                    <span className="text-[11px] font-bold text-emerald-500 shrink-0">
                      +{act.xp} XP
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Smart Recommendations & Achievement Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="rounded-2xl p-5 border shadow-sm"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
              Smart Recommendations
            </h3>
            <Link to="/growth" className="text-xs hover:underline flex items-center gap-1" style={{ color: 'var(--ds-secondary)' }}>
              <span>View Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {state.tasks.some((t) => !t.completed) && (
              <Link
                to="/study"
                className="block p-3 rounded-xl border transition hover:opacity-85"
                style={{
                  backgroundColor: 'var(--ds-surface-alt)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                <p className="text-xs font-semibold">
                  Complete pending study task: {state.tasks.find((t) => !t.completed).title}
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                  Earn +10 XP in StudySphere
                </p>
              </Link>
            )}
            <Link
              to="/codearena"
              className="block p-3 rounded-xl border transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
              }}
            >
              <p className="text-xs font-semibold">Practice in CodeArena</p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                {derived.solvedCount} challenges solved so far
              </p>
            </Link>
          </div>
        </div>

        <div
          className="rounded-2xl p-5 border shadow-sm"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              Achievements ({unlockedAchievements.length}/{derived.achievements.length})
            </h3>
            <Link to="/achievements" className="text-xs hover:underline flex items-center gap-1" style={{ color: 'var(--ds-secondary)' }}>
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {derived.achievements.slice(0, 4).map((ach) => (
              <div
                key={ach.id}
                className={`p-3 rounded-xl border ${ach.unlocked ? '' : 'opacity-65'}`}
                style={{
                  backgroundColor: 'var(--ds-surface-alt)',
                  borderColor: ach.unlocked ? 'var(--ds-primary)' : 'var(--ds-border)',
                }}
              >
                <p className="text-xs font-semibold">{ach.title}</p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                  {ach.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick-Access Module Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {[
          { to: '/study', title: 'StudySphere', desc: 'Tasks & notes', icon: BookOpen, color: 'text-violet-400' },
          { to: '/skillbridge', title: 'SkillBridge', desc: 'Peer matching', icon: Users, color: 'text-blue-400' },
          { to: '/codearena', title: 'CodeArena', desc: 'Coding & judge', icon: Code2, color: 'text-emerald-400' },
          { to: '/projects', title: 'ProjectHub', desc: 'Kanban & teams', icon: FolderKanban, color: 'text-amber-400' },
          { to: '/growth', title: 'Growth Engine', desc: 'AI roadmap', icon: Sparkles, color: 'text-cyan-400' },
          { to: '/achievements', title: 'Achievements', desc: 'Badges & ranks', icon: Trophy, color: 'text-pink-400' },
          { to: '/profile', title: 'My Profile', desc: 'Portfolio & bio', icon: User, color: 'text-indigo-400' },
        ].map(({ to, title, desc, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="rounded-2xl p-4 border shadow-sm transition hover:-translate-y-0.5 group"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            <Icon className={`w-5 h-5 ${color} mb-2`} />
            <h4 className="font-semibold text-xs group-hover:underline">{title}</h4>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
              {desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
