import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Code2, GitCompare, Play, X } from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';

export default function CodeArenaSubmissions() {
  const { submissions } = useCodeArena();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [verdictFilter, setVerdictFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedSub, setSelectedSub] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return submissions.filter((s) => {
      if (langFilter !== 'All' && s.language !== langFilter) return false;
      if (diffFilter !== 'All' && s.difficulty !== diffFilter) return false;
      if (verdictFilter === 'Accepted' && !s.passed) return false;
      if (verdictFilter === 'Failed' && s.passed) return false;
      if (dateFilter && !(s.createdAt || '').startsWith(dateFilter)) return false;
      if (q && !(s.title || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [submissions, search, langFilter, diffFilter, verdictFilter, dateFilter]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedItems = compareIds
    .map((id) => submissions.find((s) => s.id === id))
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Submission History</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Complete history of your code submissions ({submissions.length} total).
          </p>
        </div>
        {compareIds.length === 2 && (
          <button
            onClick={() => setShowCompare(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--ds-primary)' }}
          >
            <GitCompare className="w-4 h-4" />
            Compare 2 Attempts
          </button>
        )}
      </div>

      {/* Filters */}
      <div
        className="rounded-2xl p-4 border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problem..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
        </div>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Languages</option>
          {['Python', 'C', 'C++', 'Java', 'JavaScript'].map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <select
          value={verdictFilter}
          onChange={(e) => setVerdictFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Verdicts</option>
          <option value="Accepted">Accepted</option>
          <option value="Failed">Failed / Error</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        />
      </div>

      {/* Table */}
      <div
        className="rounded-2xl border overflow-x-auto"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        {filtered.length === 0 ? (
          <p className="text-xs py-12 text-center" style={{ color: 'var(--ds-text-muted)' }}>
            No submissions match your filters.
          </p>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="border-b" style={{ borderColor: 'var(--ds-border)' }}>
              <tr style={{ color: 'var(--ds-text-muted)' }}>
                <th className="p-3">Compare</th>
                <th className="p-3">Problem</th>
                <th className="p-3">Language</th>
                <th className="p-3">Verdict</th>
                <th className="p-3">Runtime / Mem</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-b last:border-none"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={compareIds.includes(s.id)}
                      onChange={() => toggleCompare(s.id)}
                      aria-label={`Select ${s.title} to compare`}
                    />
                  </td>
                  <td className="p-3 font-semibold">{s.title}</td>
                  <td className="p-3">{s.language}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        s.passed
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {s.verdict || (s.passed ? 'Accepted' : 'Failed')}
                    </span>
                  </td>
                  <td className="p-3" style={{ color: 'var(--ds-text-muted)' }}>
                    {s.time ? `${s.time}s` : '—'} {s.memory ? `· ${s.memory} KB` : ''}
                  </td>
                  <td className="p-3" style={{ color: 'var(--ds-text-muted)' }}>
                    {(s.createdAt || '').split('T')[0] || '—'}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => setSelectedSub(s)}
                      className="px-2.5 py-1 rounded-lg border hover:opacity-80 cursor-pointer"
                      style={{ borderColor: 'var(--ds-border)' }}
                    >
                      <Code2 className="w-3.5 h-3.5 inline mr-1" />
                      Code
                    </button>
                    <button
                      onClick={() => navigate(`/codearena/editor?problem=${s.challengeId}`)}
                      className="px-2.5 py-1 rounded-lg text-white font-semibold cursor-pointer"
                      style={{ backgroundColor: 'var(--ds-primary)' }}
                    >
                      <Play className="w-3 h-3 inline mr-1" />
                      Retry
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View Code Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-2xl rounded-2xl p-6 border space-y-3 max-h-[85vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {selectedSub.title} ({selectedSub.language}) — {selectedSub.verdict}
              </h3>
              <button onClick={() => setSelectedSub(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedSub.errorInfo && (
              <pre className="p-3 rounded-xl bg-rose-500/10 text-rose-300 text-xs whitespace-pre-wrap">
                {selectedSub.errorInfo}
              </pre>
            )}
            <pre
              className="p-4 rounded-xl border font-mono text-xs overflow-x-auto"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              {selectedSub.code}
            </pre>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompare && comparedItems.length === 2 && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-5xl rounded-2xl p-6 border space-y-4 max-h-[85vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Compare Submissions</h3>
              <button onClick={() => setShowCompare(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {comparedItems.map((item) => (
                <div key={item.id} className="space-y-2">
                  <p className="text-xs font-semibold">
                    {item.title} · {item.language} · {item.verdict}
                  </p>
                  <pre
                    className="p-3 rounded-xl border font-mono text-xs overflow-x-auto max-h-96"
                    style={{
                      backgroundColor: 'var(--ds-surface-alt)',
                      borderColor: 'var(--ds-border)',
                    }}
                  >
                    {item.code}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
