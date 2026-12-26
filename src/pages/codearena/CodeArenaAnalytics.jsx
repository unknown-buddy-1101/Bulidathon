import { useMemo, useState } from 'react';
import { BarChart3, Sparkles } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useCodeArena } from '../../context/CodeArenaContext';
import { askCodeArenaAI } from '../../utils/aiClient';

const COLORS = ['#6D5CE8', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'];

export default function CodeArenaAnalytics() {
  const { profile, submissions, stats } = useCodeArena();
  const [aiTip, setAiTip] = useState('');
  const [aiError, setAiError] = useState('');
  const [loadingTip, setLoadingTip] = useState(false);

  const langData = useMemo(() => {
    const counts = {};
    for (const s of submissions) {
      counts[s.language] = (counts[s.language] || 0) + 1;
    }
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [submissions]);

  const topicData = useMemo(() => {
    const map = {};
    for (const s of submissions) {
      const t = s.topic || 'General';
      if (!map[t]) map[t] = { topic: t, total: 0, passed: 0 };
      map[t].total++;
      if (s.passed) map[t].passed++;
    }
    return Object.values(map)
      .map((item) => ({
        topic: item.topic,
        accuracy: Math.round((item.passed / item.total) * 100),
      }))
      .slice(0, 8);
  }, [submissions]);

  const diffData = [
    { name: 'Easy', solved: stats.solvedByDiff.Easy },
    { name: 'Medium', solved: stats.solvedByDiff.Medium },
    { name: 'Hard', solved: stats.solvedByDiff.Hard },
  ];

  const avgAttempts =
    stats.solvedCount > 0 ? (stats.totalSubmissions / stats.solvedCount).toFixed(1) : '0';

  const handleGetAISuggestions = async () => {
    setLoadingTip(true);
    setAiError('');
    try {
      const res = await askCodeArenaAI({
        mode: 'analytics',
        prompt: `Analyze my coding stats: ${stats.solvedCount} solved (Easy ${stats.solvedByDiff.Easy}, Medium ${stats.solvedByDiff.Medium}, Hard ${stats.solvedByDiff.Hard}), acceptance rate ${stats.acceptanceRate}%, total submissions ${stats.totalSubmissions}. Give 3 actionable improvement suggestions.`,
        language: 'Python',
      });
      setAiTip(res.reply);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setLoadingTip(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            Coding Analytics
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Real-time breakdown of your submissions, topic accuracy, and language usage.
          </p>
        </div>

        <button
          onClick={handleGetAISuggestions}
          disabled={loadingTip}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer self-start disabled:opacity-50"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          <Sparkles className="w-4 h-4" />
          {loadingTip ? 'Analyzing...' : 'AI Improvement Suggestions'}
        </button>
      </div>

      {aiError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {aiError}
        </div>
      )}
      {aiTip && (
        <div
          className="p-4 rounded-2xl border text-xs whitespace-pre-wrap leading-relaxed"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-primary)' }}
        >
          {aiTip}
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Solved Problems', val: stats.solvedCount },
          { label: 'Acceptance Rate', val: `${stats.acceptanceRate}%` },
          { label: 'Avg Attempts / Solve', val: avgAttempts },
          { label: 'Coding XP', val: `${profile.codingXp || 0} CXP` },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-2xl p-4 border"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {c.label}
            </p>
            <p className="text-xl font-bold mt-1">{c.val}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="rounded-2xl p-5 border h-72 flex flex-col"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-sm font-bold mb-3">Solved by Difficulty</h2>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diffData}>
                <XAxis dataKey="name" stroke="var(--ds-chart-axis)" fontSize={12} />
                <YAxis stroke="var(--ds-chart-axis)" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="solved" fill="var(--ds-chart-bar)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="rounded-2xl p-5 border h-72 flex flex-col"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-sm font-bold mb-3">Language Usage</h2>
          {langData.length === 0 ? (
            <p className="text-xs m-auto" style={{ color: 'var(--ds-text-muted)' }}>
              Submit code to see language distribution.
            </p>
          ) : (
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={langData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label
                  >
                    {langData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Topic-wise Accuracy */}
      <div
        className="rounded-2xl p-5 border"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <h2 className="text-sm font-bold mb-3">Topic-wise Accuracy</h2>
        {topicData.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            No topic submission data yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {topicData.map((t) => (
              <div
                key={t.topic}
                className="p-3 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <div className="flex justify-between font-semibold">
                  <span className="truncate">{t.topic}</span>
                  <span>{t.accuracy}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full mt-2 bg-black/20 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${t.accuracy}%`, backgroundColor: 'var(--ds-primary)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
