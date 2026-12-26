import { useState, useEffect } from 'react';
import { ShieldCheck, Check, X, AlertTriangle, FileText } from 'lucide-react';
import { collection, getDocs, updateDoc, addDoc, doc, orderBy, query, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useCodeArena } from '../../context/CodeArenaContext';

export default function CodeArenaAdmin() {
  const { user } = useAuth();
  const {
    userRole,
    communityChallenges,
    setCommunityChallenges,
    communityPosts,
    setCommunityPosts,
  } = useCodeArena();

  const [auditLogs, setAuditLogs] = useState([]);

  const canReviewChallenges = ['admin', 'challenge_moderator'].includes(userRole);
  const canModeratePosts = ['admin', 'community_moderator'].includes(userRole);

  useEffect(() => {
    if (!canReviewChallenges && !canModeratePosts) return;
    getDocs(query(collection(db, 'codearena_audit_logs'), orderBy('createdAtMs', 'desc'), limit(25)))
      .then((snap) => setAuditLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setAuditLogs([]));
  }, [canReviewChallenges, canModeratePosts]);

  if (!canReviewChallenges && !canModeratePosts) {
    return (
      <div className="p-8 text-center text-sm text-rose-400">
        Access denied. Moderator or Admin role required.
      </div>
    );
  }

  const logAction = async (action, targetId) => {
    const entry = {
      actorUid: user?.uid || 'unknown',
      actorRole: userRole,
      action,
      targetId,
      createdAtMs: Date.now(),
      createdAt: new Date().toISOString(),
    };
    try {
      const ref = await addDoc(collection(db, 'codearena_audit_logs'), entry);
      setAuditLogs((prev) => [{ id: ref.id, ...entry }, ...prev]);
    } catch {
      // ignore if rules block
    }
  };

  const handleReviewChallenge = async (challenge, status) => {
    setCommunityChallenges((prev) =>
      prev.map((c) => (c.id === challenge.id ? { ...c, status } : c))
    );
    if (user?.uid && !challenge.id.startsWith('cc-')) {
      await updateDoc(doc(db, 'codearena_community_challenges', challenge.id), { status });
      await logAction(`challenge_${status}`, challenge.id);
    }
  };

  const handleClearPostReport = async (post, remove = false) => {
    if (remove) {
      setCommunityPosts((prev) => prev.filter((p) => p.id !== post.id));
    } else {
      setCommunityPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, reported: false } : p))
      );
    }
    if (user?.uid && !post.id.startsWith('post-')) {
      await updateDoc(doc(db, 'codearena_community_posts', post.id), {
        reported: false,
        removed: remove,
      });
      await logAction(remove ? 'post_removed' : 'post_cleared', post.id);
    }
  };

  const pendingChallenges = communityChallenges.filter((c) => c.status === 'pending_review');
  const reportedPosts = communityPosts.filter((p) => p.reported);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
          CodeArena Moderation &amp; Admin ({userRole})
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
          Role-based governance enforced by Firestore rules and backend audit logs.
        </p>
      </div>

      {/* Challenge Moderation */}
      {canReviewChallenges && (
        <div
          className="rounded-2xl p-5 border space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-sm font-bold">
            Pending Community Challenges ({pendingChallenges.length})
          </h2>
          {pendingChallenges.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              No challenges awaiting review.
            </p>
          ) : (
            pendingChallenges.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <div>
                  <p className="font-bold">
                    {c.title} ({c.difficulty} · {c.topic})
                  </p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>by {c.authorName}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReviewChallenge(c, 'approved')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    onClick={() => handleReviewChallenge(c, 'rejected')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Community Moderation */}
      {canModeratePosts && (
        <div
          className="rounded-2xl p-5 border space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Reported Community Posts ({reportedPosts.length})
          </h2>
          {reportedPosts.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              No reported posts.
            </p>
          ) : (
            reportedPosts.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl border flex items-center justify-between text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <div>
                  <p className="font-bold">{p.title}</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>by {p.authorName}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleClearPostReport(p, false)}
                    className="px-3 py-1 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--ds-border)' }}
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => handleClearPostReport(p, true)}
                    className="px-3 py-1 rounded-lg bg-rose-600 text-white cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Audit Logs */}
      <div
        className="rounded-2xl p-5 border space-y-2"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <h2 className="text-sm font-bold flex items-center gap-2">
          <FileText className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
          Administrative Audit Logs
        </h2>
        {auditLogs.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            No audit log entries recorded yet.
          </p>
        ) : (
          <div className="space-y-1.5 text-xs">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-lg border flex items-center justify-between"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <span>
                  <strong>{log.action}</strong> on <code>{log.targetId}</code> by {log.actorRole}
                </span>
                <span style={{ color: 'var(--ds-text-muted)' }}>
                  {(log.createdAt || '').split('T')[0]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
