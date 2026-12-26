import { useState } from 'react';
import { UserCircle, Eye, EyeOff, GitBranch, Save, Award } from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';

export default function CodeArenaProfile() {
  const { profile, updateProfile, submissions, stats } = useCodeArena();

  const [username, setUsername] = useState(profile.username || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [isPublic, setIsPublic] = useState(profile.isPublic !== false);
  const [showStats, setShowStats] = useState(profile.showStats !== false);
  const [showSubmissions, setShowSubmissions] = useState(profile.showSubmissions !== false);
  const [showActivity, setShowActivity] = useState(profile.showActivity !== false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile({
      username: username.trim() || profile.username,
      bio: bio.trim(),
      isPublic,
      showStats,
      showSubmissions,
      showActivity,
    });
    setSavedMsg('Coding profile saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const acceptedRecent = submissions.filter((s) => s.passed).slice(0, 6);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <UserCircle className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            Coding Profile
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Manage your public or private coding profile, visibility preferences, and GitHub link.
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
            isPublic ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-500/20 text-slate-300'
          }`}
        >
          {isPublic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {isPublic ? 'Public Profile' : 'Private Profile'}
        </span>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl p-5 border space-y-4"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium block mb-1">Coding Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1">Coding Level &amp; XP</label>
            <div
              className="px-3 py-2 rounded-xl border text-xs font-semibold"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              Level {stats.levelInfo.level} ({stats.levelInfo.title}) · {profile.codingXp || 0} CXP
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium block mb-1">Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell peers about your coding interests, stack, and goals..."
            className="w-full px-3 py-2 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
          {[
            { label: 'Public Profile', val: isPublic, set: setIsPublic },
            { label: 'Show Stats', val: showStats, set: setShowStats },
            { label: 'Show Submissions', val: showSubmissions, set: setShowSubmissions },
            { label: 'Show Activity', val: showActivity, set: setShowActivity },
          ].map((t) => (
            <label key={t.label} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={t.val}
                onChange={(e) => t.set(e.target.checked)}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-emerald-400">{savedMsg}</span>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--ds-primary)' }}
          >
            <Save className="w-3.5 h-3.5" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Stats & Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className="rounded-2xl p-5 border space-y-2 text-xs"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-sm font-bold mb-2">Solved by Difficulty</h2>
          <p>Easy: <strong>{stats.solvedByDiff.Easy}</strong></p>
          <p>Medium: <strong>{stats.solvedByDiff.Medium}</strong></p>
          <p>Hard: <strong>{stats.solvedByDiff.Hard}</strong></p>
          <p>Acceptance Rate: <strong>{stats.acceptanceRate}%</strong></p>
          <p>Current Streak: <strong>{profile.codingStreak || 0} days</strong></p>
        </div>

        <div
          className="rounded-2xl p-5 border space-y-2 text-xs"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-sm font-bold mb-2 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" />
            Coding Achievements
          </h2>
          {(profile.achievements || []).length === 0 ? (
            <p style={{ color: 'var(--ds-text-muted)' }}>
              Complete learning paths or milestones to unlock coding badges.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.achievements.map((a) => (
                <span
                  key={a}
                  className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 font-semibold"
                >
                  {a}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* GitHub Integration Section */}
      <div
        className="rounded-2xl p-5 border space-y-3 text-xs"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <GitBranch className="w-4 h-4" /> GitHub Integration
          </h2>
          {profile.githubConnected ? (
            <button
              onClick={() => updateProfile({ githubConnected: false, githubUsername: '' })}
              className="px-3 py-1 rounded-lg border text-rose-400 cursor-pointer"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              Disconnect GitHub
            </button>
          ) : (
            <button
              onClick={() => {
                const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
                if (!clientId) {
                  alert('GitHub OAuth Client ID (VITE_GITHUB_CLIENT_ID) and backend /api/github-oauth proxy are required.');
                  return;
                }
                window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=read:user,repo`;
              }}
              className="px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              Connect GitHub (OAuth)
            </button>
          )}
        </div>
        <p style={{ color: 'var(--ds-text-muted)' }}>
          {profile.githubConnected
            ? `Connected as @${profile.githubUsername}`
            : 'Connect your GitHub account via OAuth to import/export repositories and showcase selected work.'}
        </p>
      </div>

      {/* Recent Accepted Solutions */}
      <div
        className="rounded-2xl p-5 border space-y-2 text-xs"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <h2 className="text-sm font-bold">Recent Accepted Solutions</h2>
        {acceptedRecent.length === 0 ? (
          <p style={{ color: 'var(--ds-text-muted)' }}>No accepted solutions yet.</p>
        ) : (
          <div className="space-y-1.5">
            {acceptedRecent.map((s) => (
              <div
                key={s.id}
                className="p-2.5 rounded-xl border flex items-center justify-between"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <span className="font-semibold">{s.title}</span>
                <span style={{ color: 'var(--ds-text-muted)' }}>
                  {s.language} · {(s.createdAt || '').split('T')[0]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
