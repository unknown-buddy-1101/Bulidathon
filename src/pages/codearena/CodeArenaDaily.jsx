import { useNavigate } from 'react-router-dom';
import { CalendarCheck, Flame, Target, Play, CheckCircle2, Clock } from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';
import { getDailyChallengeForDate } from '../../data/learningPaths';

export default function CodeArenaDaily() {
  const { profile, stats } = useCodeArena();
  const navigate = useNavigate();

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const commonDaily = getDailyChallengeForDate(stats.allProblems, todayStr, 1);

  // Personalised daily difficulty based on student's solved count
  const targetDiff =
    stats.solvedCount >= 25 ? 'Hard' : stats.solvedCount >= 8 ? 'Medium' : 'Easy';
  const poolByDiff = stats.allProblems.filter((p) => p.difficulty === targetDiff);
  const personalDaily = getDailyChallengeForDate(
    poolByDiff.length ? poolByDiff : stats.allProblems,
    todayStr,
    (profile.uid || 'guest').length + 7
  );

  // Last 14 days archive & streak calendar
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today.getTime() - (13 - i) * 86400000);
    const dateStr = d.toISOString().split('T')[0];
    const completed = profile.dailyCompletedDates.includes(dateStr);
    const challenge = getDailyChallengeForDate(stats.allProblems, dateStr, 1);
    return { dateStr, completed, challenge, isToday: dateStr === todayStr };
  });

  const weeklyCompleted = last14Days.slice(7).filter((d) => d.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CalendarCheck className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            Daily Challenges
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Solve today&apos;s community and personalised challenges to earn +30 bonus CXP and build your streak.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <Flame className="w-4 h-4 text-orange-400" />
            Streak: {profile.codingStreak || 0} days
          </div>
          <div
            className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <Target className="w-4 h-4 text-emerald-400" />
            Weekly Goal: {weeklyCompleted}/5
          </div>
        </div>
      </div>

      {/* Today's Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {commonDaily && (
          <div
            className="rounded-2xl p-5 border space-y-3"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ds-primary)' }}>
                Community Daily Challenge
              </span>
              <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--ds-text-muted)' }}>
                <Clock className="w-3.5 h-3.5" /> Ends 23:59 UTC
              </span>
            </div>
            <h2 className="text-base font-bold">{commonDaily.title}</h2>
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {commonDaily.topic} · {commonDaily.difficulty} · +30 Bonus CXP
            </p>
            <button
              onClick={() => navigate(`/codearena/editor?problem=${commonDaily.id}&daily=1`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              <Play className="w-3.5 h-3.5" />
              Solve Community Daily
            </button>
          </div>
        )}

        {personalDaily && (
          <div
            className="rounded-2xl p-5 border space-y-3"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-emerald-400">
                Personalised For You ({targetDiff})
              </span>
              <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                Based on {stats.solvedCount} solved
              </span>
            </div>
            <h2 className="text-base font-bold">{personalDaily.title}</h2>
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {personalDaily.topic} · {personalDaily.difficulty}
            </p>
            <button
              onClick={() => navigate(`/codearena/editor?problem=${personalDaily.id}&daily=1`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              <Play className="w-3.5 h-3.5" />
              Solve Personalised Daily
            </button>
          </div>
        )}
      </div>

      {/* 14-Day Streak Calendar & Archive */}
      <div
        className="rounded-2xl p-5 border space-y-4"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <h2 className="text-sm font-bold">14-Day Challenge Archive &amp; Streak Calendar</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {last14Days.map((day) => (
            <button
              key={day.dateStr}
              onClick={() =>
                day.challenge && navigate(`/codearena/editor?problem=${day.challenge.id}`)
              }
              className="p-3 rounded-xl border text-left text-xs transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: day.completed
                  ? 'rgba(16, 185, 129, 0.12)'
                  : 'var(--ds-surface-alt)',
                borderColor: day.isToday ? 'var(--ds-primary)' : 'var(--ds-border)',
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-[11px]">{day.dateStr.slice(5)}</span>
                {day.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
              <p className="truncate text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                {day.challenge?.title || 'Challenge'}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
