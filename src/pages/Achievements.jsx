import { useMemo } from 'react';
import { Trophy, Lock, CheckCircle2, Flame, Zap, Clock } from 'lucide-react';
import { LEADERBOARD_DEMO } from '../data/seedData';
import { useApp } from '../context/AppContext';

export default function Achievements() {
  const { state, derived } = useApp();

  const leaderboard = useMemo(() => {
    const me = {
      id: 'me',
      name: `${state.profile.name} (You)`,
      avatar: state.profile.avatar,
      xp: state.xp,
      streak: state.streak,
      isDemo: false,
    };
    return [me, ...LEADERBOARD_DEMO].sort((a, b) => b.xp - a.xp);
  }, [state.profile, state.xp, state.streak]);

  const unlockedCount = derived.achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Achievements & Gamification</h2>
        <p className="text-sm text-slate-500">
          Badges unlock automatically from your real StudySphere, CodeArena, SkillBridge, and ProjectHub activity.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total XP</p>
            <p className="text-2xl font-bold text-slate-900">{state.xp}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Current Streak</p>
            <p className="text-2xl font-bold text-slate-900">{state.streak} Days</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-violet-50 text-[#6D5CE8]">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Badges Unlocked</p>
            <p className="text-2xl font-bold text-slate-900">
              {unlockedCount} / {derived.achievements.length}
            </p>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {derived.achievements.map((ach) => (
          <div
            key={ach.id}
            className={`rounded-2xl p-5 border shadow-sm transition ${
              ach.unlocked
                ? 'bg-white border-emerald-300'
                : 'bg-slate-50 border-slate-200 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div
                className={`p-2 rounded-xl ${
                  ach.unlocked
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {ach.unlocked ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {ach.unlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">{ach.title}</h3>
            <p className="text-xs text-slate-600 mt-1">{ach.description}</p>
          </div>
        ))}
      </div>

      {/* Leaderboard & Activity History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 text-sm mb-3">
            Weekly Leaderboard (Demo Peers)
          </h3>
          <div className="space-y-2">
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.id}
                className={`p-3 rounded-xl flex items-center justify-between text-xs ${
                  entry.id === 'me'
                    ? 'bg-violet-50 border border-violet-200 font-semibold'
                    : 'bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 font-bold text-slate-400">#{idx + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-[#6D5CE8] text-white flex items-center justify-center font-bold">
                    {entry.avatar}
                  </div>
                  <div>
                    <p className="text-slate-900">{entry.name}</p>
                    <p className="text-[11px] text-slate-500">{entry.streak}d streak</p>
                  </div>
                </div>
                <span className="text-[#6D5CE8] font-bold">{entry.xp} XP</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-[#6D5CE8]" />
            Activity History
          </h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {state.activityLog.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-50 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-medium text-slate-800">{act.title}</p>
                  <p className="text-[11px] text-slate-400">{act.timestamp}</p>
                </div>
                {act.xp > 0 && (
                  <span className="font-bold text-emerald-600">+{act.xp} XP</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
