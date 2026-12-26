import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Plus,
  Play,
  BookOpen,
  Lightbulb,
  X,
} from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useCodeArena } from '../../context/CodeArenaContext';
import { PROBLEM_TOPICS } from '../../data/problemsLibrary';

export default function CodeArenaChallenges() {
  const { user } = useAuth();
  const {
    profile,
    stats,
    toggleBookmark,
    communityChallenges,
    setCommunityChallenges,
  } = useCodeArena();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All'); // All | Official | Community | Bookmarked | Solved
  const [previewProblem, setPreviewProblem] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Community challenge creation form
  const [cTitle, setCTitle] = useState('');
  const [cTopic, setCTopic] = useState('Arrays');
  const [cDiff, setCDiff] = useState('Easy');
  const [cDesc, setCDesc] = useState('');
  const [cSampleIn, setCSampleIn] = useState('');
  const [cSampleOut, setCSampleOut] = useState('');
  const [cHiddenIn, setCHiddenIn] = useState('');
  const [cHiddenOut, setCHiddenOut] = useState('');
  const [cHint, setCHint] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return stats.allProblems.filter((p) => {
      if (topic !== 'All' && p.topic !== topic) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (sourceFilter === 'Official' && p.isCommunity) return false;
      if (sourceFilter === 'Community' && !p.isCommunity) return false;
      if (sourceFilter === 'Bookmarked' && !profile.bookmarkedIds.includes(p.id)) return false;
      if (sourceFilter === 'Solved' && !profile.solvedIds.includes(p.id)) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.topic.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [stats.allProblems, topic, difficulty, sourceFilter, search, profile.bookmarkedIds, profile.solvedIds]);

  const handleSubmitCommunityChallenge = async (e) => {
    e.preventDefault();
    if (!cTitle.trim() || !cDesc.trim()) return;
    setSubmitting(true);
    try {
      const challenge = {
        title: cTitle.trim(),
        topic: cTopic,
        difficulty: cDiff,
        description: cDesc.trim(),
        inputFormat: 'Standard input',
        outputFormat: 'Standard output',
        constraints: 'See problem description',
        sampleTests: [{ input: cSampleIn, output: cSampleOut }],
        hiddenTests: [{ input: cHiddenIn || cSampleIn, output: cHiddenOut || cSampleOut }],
        hint: cHint.trim(),
        isCommunity: true,
        status: 'pending_review',
        authorId: user?.uid || 'guest',
        authorName: profile.displayName || profile.username,
        createdAt: new Date().toISOString(),
      };
      if (user?.uid) {
        const ref = await addDoc(collection(db, 'codearena_community_challenges'), challenge);
        setCommunityChallenges((prev) => [{ id: ref.id, ...challenge }, ...prev]);
      } else {
        setCommunityChallenges((prev) => [{ id: `cc-${Date.now()}`, ...challenge }, ...prev]);
      }
      setShowCreateModal(false);
      setCTitle('');
      setCDesc('');
      setCSampleIn('');
      setCSampleOut('');
      setCHiddenIn('');
      setCHiddenOut('');
      setCHint('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Challenge Library</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            {stats.allProblems.length} official &amp; approved community challenges across{' '}
            {PROBLEM_TOPICS.length} topics.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer self-start"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Submit Community Challenge
        </button>
      </div>

      {/* Filters */}
      <div
        className="rounded-2xl p-4 border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search challenges or topics..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
        </div>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Topics</option>
          {PROBLEM_TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Challenges</option>
          <option value="Official">Official</option>
          <option value="Community">Community</option>
          <option value="Bookmarked">Bookmarked</option>
          <option value="Solved">Solved</option>
        </select>
      </div>

      {/* Challenge List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.slice(0, 60).map((p) => {
          const solved = profile.solvedIds.includes(p.id);
          const bookmarked = profile.bookmarkedIds.includes(p.id);
          return (
            <div
              key={p.id}
              className="rounded-2xl p-4 border flex flex-col justify-between gap-3"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {solved && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    <h3 className="text-sm font-semibold truncate">{p.title}</h3>
                  </div>
                  <button
                    onClick={() => toggleBookmark(p.id)}
                    className="p-1 rounded hover:opacity-80 cursor-pointer shrink-0"
                    title={bookmarked ? 'Remove bookmark' : 'Bookmark challenge'}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        bookmarked ? 'fill-amber-400 text-amber-400' : 'opacity-50'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      p.difficulty === 'Easy'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : p.difficulty === 'Medium'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {p.difficulty}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                    {p.topic}
                  </span>
                  {p.isCommunity && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400">
                      Community
                    </span>
                  )}
                </div>

                <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--ds-text-muted)' }}>
                  {p.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--ds-border)' }}>
                <button
                  onClick={() => setPreviewProblem(p)}
                  className="text-xs font-medium flex items-center gap-1 hover:underline cursor-pointer"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Editorial &amp; Details
                </button>
                <button
                  onClick={() => navigate(`/codearena/editor?problem=${p.id}`)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  <Play className="w-3.5 h-3.5" />
                  Solve
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length > 60 && (
        <p className="text-xs text-center" style={{ color: 'var(--ds-text-muted)' }}>
          Showing first 60 of {filtered.length} matching challenges. Refine filters to narrow results.
        </p>
      )}

      {/* Pending Community Challenges Notice */}
      {communityChallenges.some((c) => c.authorId === user?.uid && c.status === 'pending_review') && (
        <div
          className="rounded-xl p-3 border text-xs"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          You have community challenge(s) awaiting moderator approval before becoming public.
        </div>
      )}

      {/* Editorial / Details Modal */}
      {previewProblem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-lg rounded-2xl p-6 border space-y-4 max-h-[85vh] overflow-y-auto shadow-xl"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{previewProblem.title}</h3>
              <button onClick={() => setPreviewProblem(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed">{previewProblem.description}</p>
            {previewProblem.hint && (
              <div
                className="p-3 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <p className="font-semibold flex items-center gap-1 mb-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Hint &amp; Approach
                </p>
                <p style={{ color: 'var(--ds-text-muted)' }}>{previewProblem.hint}</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPreviewProblem(null)}
                className="px-3 py-1.5 rounded-xl text-xs border cursor-pointer"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  const id = previewProblem.id;
                  setPreviewProblem(null);
                  navigate(`/codearena/editor?problem=${id}`);
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                Open in Editor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Community Challenge Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitCommunityChallenge}
            className="w-full max-w-lg rounded-2xl p-6 border space-y-3 max-h-[90vh] overflow-y-auto shadow-xl"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Submit Community Challenge</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
              Community challenges are reviewed by moderators before becoming publicly available.
            </p>
            <input
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="Challenge Title"
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={cTopic}
                onChange={(e) => setCTopic(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                {PROBLEM_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={cDiff}
                onChange={(e) => setCDiff(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="Problem statement & input/output specification..."
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <div className="grid grid-cols-2 gap-2">
              <textarea
                rows={2}
                value={cSampleIn}
                onChange={(e) => setCSampleIn(e.target.value)}
                placeholder="Sample Input"
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              />
              <textarea
                rows={2}
                value={cSampleOut}
                onChange={(e) => setCSampleOut(e.target.value)}
                placeholder="Sample Output"
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <textarea
                rows={2}
                value={cHiddenIn}
                onChange={(e) => setCHiddenIn(e.target.value)}
                placeholder="Hidden Test Input"
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              />
              <textarea
                rows={2}
                value={cHiddenOut}
                onChange={(e) => setCHiddenOut(e.target.value)}
                placeholder="Hidden Test Output"
                className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              />
            </div>
            <input
              value={cHint}
              onChange={(e) => setCHint(e.target.value)}
              placeholder="Optional Hint / Explanation"
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl text-xs border cursor-pointer"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                {submitting ? 'Submitting...' : 'Submit for Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
