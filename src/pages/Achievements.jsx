import { useState, useMemo } from 'react';
import {
  Trophy,
  Lock,
  CheckCircle2,
  Flame,
  Zap,
  Clock,
  Award,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['All', 'Study', 'Coding', 'Projects', 'Collaboration', 'XP'];

function getRankInfo(xp) {
  const ranks = [
    { level: 1, name: 'Bronze Explorer', min: 0 },
    { level: 2, name: 'Silver Builder', min: 100 },
    { level: 3, name: 'Gold Innovator', min: 250 },
    { level: 4, name: 'Platinum Scholar', min: 500 },
    { level: 5, name: 'Diamond Architect', min: 1000 },
  ];
  let current = ranks[0];
  for (const r of ranks) {
    if (xp >= r.min) current = r;
  }
  const next = ranks.find((r) => r.level === current.level + 1) || null;
  const pct = next
    ? Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100))
    : 100;
  return { ...current, next, pct };
}

export default function Achievements() {
  const { state, derived } = useApp();
  const [catFilter, setCatFilter] = useState('All');
  const [lbTab, setLbTab] = useState('weekly'); // 'weekly' | 'monthly'

  const rank = getRankInfo(state.xp || 0);

  // Enrich derived achievements with categories & genuine progress
  const enrichedBadges = useMemo(() => {
    const catMap = {
      'ach-1': { category: 'Study', current: derived.completedTasksCount, target: 1 },
      'ach-2': { category: 'Study', current: derived.completedTasksCount, target: 3 },
      'ach-3': { category: 'Coding', current: derived.solvedCount, target: 1 },
      'ach-4': { category: 'Coding', current: derived.solvedCount, target: 3 },
      'ach-5': { category: 'Collaboration', current: derived.connectedCount, target: 2 },
      'ach-6': { category: 'Projects', current: derived.completedMilestones, target: 1 },
      'ach-7': { category: 'XP', current: state.xp, target: 100 },
    };
    return derived.achievements.map((a) => {
      const meta = catMap[a.id] || { category: 'XP', current: a.unlocked ? 1 : 0, target: 1 };
      const pct = Math.min(100, Math.round((meta.current / meta.target) * 100));
      return { ...a, ...meta, pct };
    });
  }, [derived, state.xp]);

  const filteredBadges = useMemo(
    () =>
      catFilter === 'All'
        ? enrichedBadges
        : enrichedBadges.filter((b) => b.category === catFilter),
    [enrichedBadges, catFilter]
  );

  const leaderboard = useMemo(() => {
    const me = {
      id: 'me',
      name: `${state.profile.name} (You)`,
      avatar: state.profile.avatar,
      xp: state.xp,
      streak: state.streak,
    };
    const peers = (state.students || [])
      .filter((s) => s.status === 'connected')
      .map((s) => ({
        id: s.id,
        name: s.name,
        avatar: s.avatar || s.name.slice(0, 2).toUpperCase(),
        xp: s.xp || 0,
        streak: s.streak || 0,
      }));
    const list = [me, ...peers];
    if (lbTab === 'monthly') {
      return [...list].sort((a, b) => b.xp + b.streak * 10 - (a.xp + a.streak * 10));
    }
    return [...list].sort((a, b) => b.xp - a.xp);
  }, [state.profile, state.xp, state.streak, state.students, lbTab]);

  const unlockedCount = enrichedBadges.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Header + Rank Banner */}
      <div
        className="rounded-2xl p-6 border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--ds-primary)' }}>
            <Sparkles className="w-3.5 h-3.5" /> Level {rank.level} · {rank.name}
          </p>
          <h2 className="text-2xl font-bold mt-1">Achievements &amp; Gamification</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-muted)' }}>
            All badges and XP progress are calculated from your genuine StudySphere, CodeArena, SkillBridge, and ProjectHub activity.
          </p>
          <div className="w-full max-w-sm h-2 rounded-full mt-3 overflow-hidden" style={{ backgroundColor: 'var(--ds-surface-alt)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${rank.pct}%`, backgroundColor: 'var(--ds-primary)' }}
            />
          </div>
          {rank.next && (
            <p className="text-[11px] mt-1" style={{ color: 'var(--ds-text-muted)' }}>
              {rank.next.min - state.xp} XP to {rank.next.name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div
            className="px-4 py-3 rounded-xl border"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          >
            <Zap className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <p className="text-lg font-bold">{state.xp}</p>
            <p className="text-[10px]" style={{ color: 'var(--ds-text-muted)' }}>
              Total XP
            </p>
          </div>
          <div
            className="px-4 py-3 rounded-xl border"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          >
            <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
            <p className="text-lg font-bold">{state.streak}d</p>
            <p className="text-[10px]" style={{ color: 'var(--ds-text-muted)' }}>
              Streak
            </p>
          </div>
          <div
            className="px-4 py-3 rounded-xl border"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          >
            <Trophy className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--ds-primary)' }} />
            <p className="text-lg font-bold">
              {unlockedCount}/{enrichedBadges.length}
            </p>
            <p className="text-[10px]" style={{ color: 'var(--ds-text-muted)' }}>
              Unlocked
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
              catFilter === cat ? 'text-white' : ''
            }`}
            style={
              catFilter === cat
                ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                : { backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Badge Gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBadges.map((ach) => (
          <div
            key={ach.id}
            className={`rounded-2xl p-5 border shadow-sm transition ${
              ach.unlocked ? '' : 'opacity-80'
            }`}
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: ach.unlocked ? 'var(--ds-primary)' : 'var(--ds-border)',
            }}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div
                className={`p-2.5 rounded-xl ${
                  ach.unlocked
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-slate-500/15 text-slate-400'
                }`}
              >
                {ach.unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                  style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-muted)' }}
                >
                  {ach.category}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    ach.unlocked
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-slate-500/15 text-slate-400'
                  }`}
                >
                  {ach.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            </div>

            <h3 className="font-bold text-sm flex items-center gap-1.5">
              {ach.title}
              {ach.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </h3>
            <p className="text-xs mt-1" style={{ color: 'var(--ds-text-muted)' }}>
              {ach.description}
            </p>

            <div className="mt-3">
              <div className="flex justify-between text-[11px] mb-1" style={{ color: 'var(--ds-text-muted)' }}>
                <span>
                  Progress: {Math.min(ach.current, ach.target)}/{ach.target}
                </span>
                <span>+{ach.xp} XP</span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--ds-surface-alt)' }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${ach.pct}%`,
                    backgroundColor: ach.unlocked ? '#10B981' : 'var(--ds-primary)',
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Leaderboard & XP History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="rounded-2xl p-5 border shadow-sm space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Leaderboard</h3>
            <div className="flex gap-1 text-xs">
              {['weekly', 'monthly'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setLbTab(tab)}
                  className={`px-2.5 py-1 rounded-lg border capitalize cursor-pointer ${
                    lbTab === tab ? 'text-white' : ''
                  }`}
                  style={
                    lbTab === tab
                      ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                      : { borderColor: 'var(--ds-border)' }
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.id}
                className="p-3 rounded-xl border flex items-center justify-between text-xs"
                style={{
                  backgroundColor: 'var(--ds-surface-alt)',
                  borderColor: entry.id === 'me' ? 'var(--ds-primary)' : 'var(--ds-border)',
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 font-bold" style={{ color: 'var(--ds-primary)' }}>
                    #{idx + 1}
                  </span>
                  <div
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold"
                    style={{ backgroundColor: 'var(--ds-primary)' }}
                  >
                    {entry.avatar}
                  </div>
                  <div>
                    <p className="font-semibold">{entry.name}</p>
                    <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                      {entry.streak}d streak
                    </p>
                  </div>
                </div>
                <span className="font-bold" style={{ color: 'var(--ds-primary)' }}>
                  {entry.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-2xl p-5 border shadow-sm space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
            XP &amp; Activity History
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {state.activityLog.length === 0 ? (
              <p className="text-xs py-8 text-center" style={{ color: 'var(--ds-text-muted)' }}>
                No XP history yet. Complete tasks, challenges, or project milestones to earn XP.
              </p>
            ) : (
              state.activityLog.map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-xl border flex items-center justify-between text-xs"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  <div>
                    <p className="font-medium">{act.title}</p>
                    <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                      {act.timestamp}
                    </p>
                  </div>
                  {act.xp > 0 && (
                    <span className="font-bold text-emerald-400">+{act.xp} XP</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
