import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  CheckCircle2,
  Send,
  Percent,
  Flame,
  CalendarCheck,
  Map,
  Code2,
  History,
  Trophy,
  Bot,
  Play,
  ArrowRight,
  FolderGit2,
} from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';
import { OFFICIAL_LEARNING_PATHS, getDailyChallengeForDate } from '../../data/learningPaths';

export default function CodeArenaOverview() {
  const { profile, submissions, recentPrograms, leaderboard, stats } = useCodeArena();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];
  const commonDaily = getDailyChallengeForDate(stats.allProblems, todayStr, 1);
  const dailyDone = profile.dailyCompletedDates.includes(todayStr);

  const statCards = [
    {
      label: 'Coding XP',
      value: `${profile.codingXp || 0} CXP`,
      sub: `Level ${stats.levelInfo.level} · ${stats.levelInfo.title}`,
      icon: Zap,
      color: 'text-amber-400',
    },
    {
      label: 'Problems Solved',
      value: stats.solvedCount,
      sub: `E:${stats.solvedByDiff.Easy} · M:${stats.solvedByDiff.Medium} · H:${stats.solvedByDiff.Hard}`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
    {
      label: 'Total Submissions',
      value: stats.totalSubmissions,
      sub: `${stats.acceptedSubmissions} accepted`,
      icon: Send,
      color: 'text-sky-400',
    },
    {
      label: 'Acceptance Rate',
      value: `${stats.acceptanceRate}%`,
      sub: stats.totalSubmissions === 0 ? 'No submissions yet' : 'Across all attempts',
      icon: Percent,
      color: 'text-violet-400',
    },
    {
      label: 'Coding Streak',
      value: `${profile.codingStreak || 0} days`,
      sub: profile.lastSolvedDate ? `Last solved: ${profile.lastSolvedDate}` : 'Solve a problem today',
      icon: Flame,
      color: 'text-orange-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div
        className="rounded-2xl p-5 sm:p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--ds-surface)',
          borderColor: 'var(--ds-border)',
        }}
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Welcome back, {profile.displayName || profile.username}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
            Level {stats.levelInfo.level} ({stats.levelInfo.title})
            {stats.levelInfo.next
              ? ` · ${stats.levelInfo.next.minXp - (profile.codingXp || 0)} CXP to ${stats.levelInfo.next.title}`
              : ' · Max Level Reached'}
          </p>
          <div
            className="w-full max-w-sm h-2 rounded-full mt-3 overflow-hidden"
            style={{ backgroundColor: 'var(--ds-surface-alt)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stats.levelInfo.progressPct}%`,
                backgroundColor: 'var(--ds-primary)',
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/codearena/editor?quick=1')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer transition hover:opacity-90"
            style={{ backgroundColor: 'var(--ds-primary)' }}
          >
            <Play className="w-4 h-4" />
            Start Coding
          </button>
          <Link
            to="/codearena/challenges"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--ds-surface-alt)',
              borderColor: 'var(--ds-border)',
            }}
          >
            <Code2 className="w-4 h-4" />
            Browse Challenges
          </Link>
          <Link
            to="/codearena/ai"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--ds-surface-alt)',
              borderColor: 'var(--ds-border)',
            }}
          >
            <Bot className="w-4 h-4" />
            AI Assistant
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl p-4 border shadow-xs"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                {label}
              </span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-xl font-bold">{value}</p>
            <p className="text-[11px] mt-1 truncate" style={{ color: 'var(--ds-text-muted)' }}>
              {sub}
            </p>
          </div>
        ))}
      </div>

      {/* Middle Grid: Daily Challenge + Learning Paths */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Challenge */}
        <div
          className="rounded-2xl p-5 border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <CalendarCheck className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
                Daily Challenge ({todayStr})
              </h2>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                  dailyDone
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                {dailyDone ? 'Completed' : '+30 Bonus CXP'}
              </span>
            </div>

            {commonDaily ? (
              <div
                className="p-3.5 rounded-xl border"
                style={{
                  backgroundColor: 'var(--ds-surface-alt)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                <p className="text-sm font-semibold">{commonDaily.title}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  {commonDaily.topic} · {commonDaily.difficulty}
                </p>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                No challenge available today.
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Link
              to="/codearena/daily"
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--ds-primary)' }}
            >
              View Daily Hub
            </Link>
            {commonDaily && (
              <button
                onClick={() => navigate(`/codearena/editor?problem=${commonDaily.id}&daily=1`)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                Solve Now
              </button>
            )}
          </div>
        </div>

        {/* Learning Path Progress */}
        <div
          className="lg:col-span-2 rounded-2xl p-5 border"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Map className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
              Learning Path Progress
            </h2>
            <Link
              to="/codearena/paths"
              className="text-xs font-medium flex items-center gap-1 hover:underline"
              style={{ color: 'var(--ds-primary)' }}
            >
              All Paths <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OFFICIAL_LEARNING_PATHS.slice(0, 4).map((path) => {
              const allChallengeIds = path.modules.flatMap((m) => m.challengeIds);
              const doneCount = allChallengeIds.filter((id) =>
                profile.solvedIds.includes(id)
              ).length;
              const pct =
                allChallengeIds.length > 0
                  ? Math.round((doneCount / allChallengeIds.length) * 100)
                  : 0;
              return (
                <Link
                  key={path.id}
                  to={`/codearena/paths?id=${path.id}`}
                  className="p-3.5 rounded-xl border transition hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold">{path.title}</p>
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--ds-primary)' }}>
                      {pct}%
                    </span>
                  </div>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                    {doneCount}/{allChallengeIds.length} challenges · {path.level}
                  </p>
                  <div
                    className="w-full h-1.5 rounded-full mt-2 overflow-hidden"
                    style={{ backgroundColor: 'var(--ds-bg)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--ds-primary)' }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Programs, Recent Submissions, Leaderboard Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recently Opened Programs */}
        <div
          className="rounded-2xl p-5 border"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <FolderGit2 className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
              Recently Opened
            </h2>
            <Link
              to="/codearena/editor"
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--ds-primary)' }}
            >
              Workspace
            </Link>
          </div>
          {recentPrograms.length === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: 'var(--ds-text-muted)' }}>
              No recently opened programs yet. Click Start Coding to begin.
            </p>
          ) : (
            <div className="space-y-2">
              {recentPrograms.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    navigate(
                      item.type === 'project'
                        ? `/codearena/editor?project=${item.id}`
                        : `/codearena/editor?problem=${item.id}`
                    )
                  }
                  className="w-full text-left p-2.5 rounded-xl border flex items-center justify-between text-xs hover:opacity-85 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  <span className="font-medium truncate">{item.title}</span>
                  <span className="text-[11px] shrink-0 ml-2" style={{ color: 'var(--ds-text-muted)' }}>
                    {item.language || 'Code'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recent Submissions */}
        <div
          className="rounded-2xl p-5 border"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <History className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
              Recent Submissions
            </h2>
            <Link
              to="/codearena/submissions"
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--ds-primary)' }}
            >
              All History
            </Link>
          </div>
          {submissions.length === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: 'var(--ds-text-muted)' }}>
              No submissions recorded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {submissions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-xl border flex items-center justify-between text-xs"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{s.title}</p>
                    <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                      {s.language}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ml-2 ${
                      s.passed
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {s.verdict || (s.passed ? 'Accepted' : 'Failed')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Leaderboard Preview */}
        <div
          className="rounded-2xl p-5 border"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Trophy className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
              Leaderboard Preview
            </h2>
            <Link
              to="/codearena/leaderboard"
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--ds-primary)' }}
            >
              Full Rankings
            </Link>
          </div>
          {leaderboard.length === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: 'var(--ds-text-muted)' }}>
              Sign in and solve challenges to appear on the public leaderboard.
            </p>
          ) : (
            <div className="space-y-2">
              {leaderboard.slice(0, 5).map((entry, idx) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-xl border flex items-center justify-between text-xs"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold w-5 text-center" style={{ color: 'var(--ds-primary)' }}>
                      #{idx + 1}
                    </span>
                    <span className="font-medium truncate">
                      {entry.displayName || entry.username}
                    </span>
                  </div>
                  <span className="font-semibold shrink-0">{entry.codingXp || 0} CXP</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
