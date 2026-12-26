import { useState, useMemo } from 'react';
import { Trophy, Zap } from 'lucide-react';
import { useCodeArena, getCodingLevel } from '../../context/CodeArenaContext';

export default function CodeArenaLeaderboard() {
  const { leaderboard, profile } = useCodeArena();
  const [timeframe, setTimeframe] = useState('all'); // all | weekly | monthly
  const [diffTab, setDiffTab] = useState('overall'); // overall | Easy | Medium | Hard

  const ranked = useMemo(() => {
    const list = [...leaderboard];
    if (diffTab !== 'overall') {
      list.sort((a, b) => {
        const aCount = (a.solvedByDiff?.[diffTab] || 0);
        const bCount = (b.solvedByDiff?.[diffTab] || 0);
        return bCount - aCount || (b.codingXp || 0) - (a.codingXp || 0);
      });
    } else {
      list.sort((a, b) => (b.codingXp || 0) - (a.codingXp || 0));
    }
    return list;
  }, [leaderboard, diffTab, timeframe]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            CodeArena Leaderboard
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Ranked by verified Coding XP and solved challenges (public coding profiles).
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { id: 'all', label: 'All-Time' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTimeframe(t.id)}
              className={`px-3 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                timeframe === t.id ? 'text-white' : ''
              }`}
              style={
                timeframe === t.id
                  ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                  : { backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {['overall', 'Easy', 'Medium', 'Hard'].map((d) => (
          <button
            key={d}
            onClick={() => setDiffTab(d)}
            className={`px-3 py-1.5 rounded-xl border font-semibold cursor-pointer ${
              diffTab === d ? 'text-white' : ''
            }`}
            style={
              diffTab === d
                ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                : { backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }
            }
          >
            {d === 'overall' ? 'Global Coding XP' : `${d} Challenges`}
          </button>
        ))}
      </div>

      <div
        className="rounded-2xl border overflow-x-auto"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        {ranked.length === 0 ? (
          <p className="text-xs py-12 text-center" style={{ color: 'var(--ds-text-muted)' }}>
            No public coding profiles found yet. Sign in and set your coding profile to public to appear here.
          </p>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="border-b" style={{ borderColor: 'var(--ds-border)' }}>
              <tr style={{ color: 'var(--ds-text-muted)' }}>
                <th className="p-3">Rank</th>
                <th className="p-3">Student</th>
                <th className="p-3">Level</th>
                <th className="p-3">Solved</th>
                <th className="p-3">Streak</th>
                <th className="p-3 text-right">Coding XP</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((entry, idx) => {
                const lvl = getCodingLevel(entry.codingXp || 0);
                const isMe = entry.id === profile.uid;
                return (
                  <tr
                    key={entry.id}
                    className="border-b last:border-none"
                    style={{
                      borderColor: 'var(--ds-border)',
                      backgroundColor: isMe ? 'var(--ds-surface-alt)' : 'transparent',
                    }}
                  >
                    <td className="p-3 font-bold" style={{ color: 'var(--ds-primary)' }}>
                      #{idx + 1}
                    </td>
                    <td className="p-3 font-semibold">
                      {entry.displayName || entry.username}
                      {isMe && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                          You
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      Lvl {lvl.level} · {lvl.title}
                    </td>
                    <td className="p-3">{(entry.solvedIds || []).length}</td>
                    <td className="p-3">{entry.codingStreak || 0}d</td>
                    <td className="p-3 text-right font-bold flex items-center justify-end gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      {entry.codingXp || 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
