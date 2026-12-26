import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Map,
  CheckCircle2,
  Award,
  Sparkles,
  Play,
  BookOpen,
  Check,
  X,
} from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useCodeArena } from '../../context/CodeArenaContext';
import { OFFICIAL_LEARNING_PATHS } from '../../data/learningPaths';
import { askCodeArenaAI } from '../../utils/aiClient';

export default function CodeArenaPaths() {
  const { user } = useAuth();
  const { profile, updateProfile, certificates, setCertificates, pushNotification, stats } =
    useCodeArena();
  const navigate = useNavigate();

  const [selectedPathId, setSelectedPathId] = useState(OFFICIAL_LEARNING_PATHS[0].id);
  const [aiGoal, setAiGoal] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [draftAiPath, setDraftAiPath] = useState(null);

  const customPaths = profile.customPaths || [];
  const allPaths = [...OFFICIAL_LEARNING_PATHS, ...customPaths];
  const activePath = allPaths.find((p) => p.id === selectedPathId) || OFFICIAL_LEARNING_PATHS[0];

  const allChallengeIds = activePath.modules.flatMap((m) => m.challengeIds || []);
  const solvedInPath = allChallengeIds.filter((id) => profile.solvedIds.includes(id)).length;
  const isCompleted = allChallengeIds.length > 0 && solvedInPath === allChallengeIds.length;
  const hasCertificate = certificates.some((c) => c.pathId === activePath.id);

  const handleClaimCertificate = async () => {
    if (!isCompleted || hasCertificate || activePath.isCustom) return;
    const cert = {
      uid: user?.uid || 'guest',
      type: 'learning_path',
      pathId: activePath.id,
      title: activePath.title,
      studentName: profile.displayName || profile.username,
      certificateCode: `DS-CA-${activePath.id.slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      issuedAt: new Date().toISOString().split('T')[0],
    };
    if (user?.uid) {
      const ref = await addDoc(collection(db, 'codearena_certificates'), cert);
      setCertificates((prev) => [{ id: ref.id, ...cert }, ...prev]);
    } else {
      setCertificates((prev) => [{ id: `cert-${Date.now()}`, ...cert }, ...prev]);
    }
    await updateProfile({
      completedPaths: [...(profile.completedPaths || []), activePath.id],
      achievements: [...(profile.achievements || []), activePath.badge],
    });
    await pushNotification({
      category: 'learning_path',
      title: `Completed ${activePath.title}!`,
      message: `Certificate ${cert.certificateCode} and badge "${activePath.badge}" unlocked.`,
    });
  };

  const handleGenerateAIPath = async (e) => {
    e.preventDefault();
    if (!aiGoal.trim()) return;
    setAiLoading(true);
    setAiError('');
    setDraftAiPath(null);
    try {
      const res = await askCodeArenaAI({
        mode: 'learning_path',
        prompt: `Create a structured 3-module coding learning path for: "${aiGoal}". Return concise module titles and lesson summaries.`,
        language: 'Python',
      });
      setDraftAiPath({
        id: `custom-${Date.now()}`,
        title: `Personalised: ${aiGoal.trim()}`,
        language: 'Multi-language',
        level: 'Personalised',
        isCustom: true,
        description: res.reply || 'AI-generated personalised learning path.',
        modules: [
          {
            id: `m-${Date.now()}-1`,
            title: 'Module 1: Core Foundations',
            lesson: res.reply || '',
            challengeIds: ['basic-programming-e-1', 'basic-programming-e-2'],
          },
        ],
      });
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveDraftPath = async () => {
    if (!draftAiPath) return;
    const next = [...customPaths, draftAiPath];
    await updateProfile({ customPaths: next });
    setSelectedPathId(draftAiPath.id);
    setDraftAiPath(null);
    setAiGoal('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Map className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            Learning Paths
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Structured beginner-to-advanced roadmaps with lessons, challenges, badges, and certificates.
          </p>
        </div>
      </div>

      {/* AI Personalised Path Generator */}
      <form
        onSubmit={handleGenerateAIPath}
        className="rounded-2xl p-4 border flex flex-col sm:flex-row gap-2"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <input
          value={aiGoal}
          onChange={(e) => setAiGoal(e.target.value)}
          placeholder="Generate a personalised AI learning path (e.g. 'Master Recursion & Dynamic Programming')..."
          className="flex-1 px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
        />
        <button
          type="submit"
          disabled={aiLoading}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          <Sparkles className="w-4 h-4" />
          {aiLoading ? 'Generating...' : 'Generate AI Path'}
        </button>
      </form>

      {aiError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {aiError}
        </div>
      )}

      {/* Draft AI Path Approval Box */}
      {draftAiPath && (
        <div
          className="rounded-2xl p-5 border space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-primary)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Review &amp; Edit AI-Generated Path</h3>
            <button onClick={() => setDraftAiPath(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            value={draftAiPath.title}
            onChange={(e) => setDraftAiPath({ ...draftAiPath, title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
          <textarea
            rows={4}
            value={draftAiPath.description}
            onChange={(e) => setDraftAiPath({ ...draftAiPath, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setDraftAiPath(null)}
              className="px-3 py-1.5 rounded-xl border text-xs cursor-pointer"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              Discard
            </button>
            <button
              onClick={handleSaveDraftPath}
              className="flex items-center gap-1 px-4 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              <Check className="w-3.5 h-3.5" />
              Approve &amp; Save Path
            </button>
          </div>
        </div>
      )}

      {/* Path Selector + Active Path Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          {allPaths.map((p) => {
            const ids = p.modules.flatMap((m) => m.challengeIds || []);
            const done = ids.filter((id) => profile.solvedIds.includes(id)).length;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPathId(p.id)}
                className="w-full text-left p-4 rounded-2xl border transition cursor-pointer"
                style={{
                  backgroundColor:
                    p.id === activePath.id ? 'var(--ds-surface-alt)' : 'var(--ds-surface)',
                  borderColor:
                    p.id === activePath.id ? 'var(--ds-primary)' : 'var(--ds-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">{p.title}</p>
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--ds-primary)' }}>
                    {done}/{ids.length}
                  </span>
                </div>
                <p className="text-[11px] mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  {p.language} · {p.level}
                </p>
              </button>
            );
          })}
        </div>

        <div
          className="lg:col-span-2 rounded-2xl p-5 border space-y-5"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{activePath.title}</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                {activePath.description}
              </p>
              {activePath.prerequisites?.length > 0 && (
                <p className="text-[11px] mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  Prerequisites: {activePath.prerequisites.join(', ')}
                </p>
              )}
            </div>

            {!activePath.isCustom && (
              <button
                disabled={!isCompleted || hasCertificate}
                onClick={handleClaimCertificate}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                <Award className="w-4 h-4" />
                {hasCertificate
                  ? 'Certificate Claimed'
                  : isCompleted
                  ? 'Claim Certificate'
                  : `Complete ${solvedInPath}/${allChallengeIds.length} to Unlock`}
              </button>
            )}
          </div>

          <div className="space-y-4">
            {activePath.modules.map((mod, idx) => (
              <div
                key={mod.id}
                className="p-4 rounded-xl border space-y-3"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <BookOpen className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
                  {idx + 1}. {mod.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                  {mod.lesson}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(mod.challengeIds || []).map((cid) => {
                    const prob = stats.allProblems.find((x) => x.id === cid);
                    const done = profile.solvedIds.includes(cid);
                    return (
                      <button
                        key={cid}
                        onClick={() => navigate(`/codearena/editor?problem=${cid}`)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer hover:opacity-85"
                        style={{
                          backgroundColor: 'var(--ds-surface)',
                          borderColor: done ? '#10B981' : 'var(--ds-border)',
                        }}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Play className="w-3.5 h-3.5" style={{ color: 'var(--ds-primary)' }} />
                        )}
                        <span>{prob ? prob.title : cid}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
