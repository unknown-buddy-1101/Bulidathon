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

export default function Dashboard() {
  const { state, derived } = useApp();

  const stats = [
    {
      label: 'Total XP',
      value: state.xp,
      icon: Zap,
      accent: 'text-[#34D399]',
      bg: 'bg-[#34D399]/10',
    },
    {
      label: 'Growth Score',
      value: `${derived.growthScore}%`,
      icon: TrendingUp,
      accent: 'text-[#6D5CE8]',
      bg: 'bg-[#6D5CE8]/15',
    },
    {
      label: 'Study Tasks Done',
      value: `${derived.completedTasksCount}/${derived.totalTasksCount}`,
      icon: BookOpen,
      accent: 'text-[#3B82F6]',
      bg: 'bg-[#3B82F6]/15',
    },
    {
      label: 'Problems Solved',
      value: derived.solvedCount,
      icon: Code2,
      accent: 'text-amber-400',
      bg: 'bg-amber-400/15',
    },
    {
      label: 'SkillBridge Peers',
      value: derived.connectedCount,
      icon: Users,
      accent: 'text-pink-400',
      bg: 'bg-pink-400/15',
    },
  ];

  const unlockedAchievements = derived.achievements.filter((a) => a.unlocked);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div
        className="rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border shadow-sm"
        style={{
          backgroundColor: 'var(--ds-surface)',
          borderColor: 'var(--ds-border)',
          color: 'var(--ds-text)',
        }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--ds-primary)' }}>
            DevSphere • Student Growth Ecosystem
          </p>
          <h2 className="text-2xl font-bold">
            Welcome back, {state.profile.name.split(' ')[0]}!
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
            {state.profile.course} • {state.profile.semester} — Keep building your streak and skills.
          </p>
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
            Solve Challenge
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, icon: Icon, accent, bg }) => (
          <div
            key={label}
            className="rounded-2xl p-4 flex flex-col justify-between border shadow-sm"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>{label}</span>
              <div className={`p-2 rounded-xl ${bg} ${accent}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold">{value}</p>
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
            <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>Live from your actions</span>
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
            {state.activityLog.slice(0, 6).map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl border flex items-start justify-between gap-2"
                style={{
                  backgroundColor: 'var(--ds-surface-alt)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">
                    {act.title}
                  </p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>{act.timestamp}</p>
                </div>
                {act.xp > 0 && (
                  <span className="text-[11px] font-bold text-emerald-500 shrink-0">
                    +{act.xp} XP
                  </span>
                )}
              </div>
            ))}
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
                className="block p-3 rounded-xl border transition"
                style={{
                  backgroundColor: 'var(--ds-surface-alt)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                <p className="text-xs font-semibold">
                  Complete pending study task: {state.tasks.find((t) => !t.completed).title}
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>Earn +10 XP in StudySphere</p>
              </Link>
            )}
            <Link
              to="/codearena"
              className="block p-3 rounded-xl border transition"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
              }}
            >
              <p className="text-xs font-semibold">
                Practice a new CodeArena challenge
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                {derived.solvedCount} solved so far • +20 XP per challenge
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
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>{ach.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick-Access Module Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { to: '/study', title: 'StudySphere', desc: 'Tasks, subjects & notes', icon: BookOpen, color: 'text-violet-500' },
          { to: '/skillbridge', title: 'SkillBridge', desc: 'Peer skill exchange', icon: Users, color: 'text-blue-500' },
          { to: '/codearena', title: 'CodeArena', desc: '12-language coding lab', icon: Code2, color: 'text-emerald-500' },
          { to: '/projects', title: 'ProjectHub', desc: 'Track project milestones', icon: FolderKanban, color: 'text-amber-500' },
        ].map(({ to, title, desc, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="rounded-2xl p-4 border shadow-sm transition group"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            <Icon className={`w-5 h-5 ${color} mb-2.5`} />
            <h4 className="font-semibold text-sm group-hover:underline">
              {title}
            </h4>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
