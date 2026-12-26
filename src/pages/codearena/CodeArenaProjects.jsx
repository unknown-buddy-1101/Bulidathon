import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  Users,
  Lock,
  Globe,
  Download,
  Trash2,
  MessageSquare,
  UserPlus,
  GitBranch,
  X,
} from 'lucide-react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useCodeArena } from '../../context/CodeArenaContext';
import { downloadProjectAsZip } from '../../utils/zipExport';

export default function CodeArenaProjects() {
  const { user } = useAuth();
  const { state: appState } = useApp();
  const { projects, updateProject, deleteProject, profile } = useCodeArena();
  const navigate = useNavigate();

  const [collabProject, setCollabProject] = useState(null);
  const [studentQuery, setStudentQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [permRole, setPermRole] = useState('view');
  const [commentText, setCommentText] = useState('');
  const [githubStatus, setGithubStatus] = useState('');

  const skillBridgeConnections = (appState.students || []).filter(
    (s) => s.status === 'connected'
  );

  const handleSearchStudents = async () => {
    if (!studentQuery.trim()) return;
    try {
      const q = query(
        collection(db, 'codearena_profiles'),
        where('isPublic', '==', true),
        limit(20)
      );
      const snap = await getDocs(q);
      const term = studentQuery.toLowerCase();
      setSearchResults(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter(
            (u) =>
              u.id !== user?.uid &&
              ((u.username || '').toLowerCase().includes(term) ||
                (u.displayName || '').toLowerCase().includes(term))
          )
      );
    } catch {
      setSearchResults([]);
    }
  };

  const handleAddCollaborator = async (proj, member) => {
    const existing = proj.collaborators || [];
    if (existing.some((c) => c.uid === member.uid)) return;
    const nextCollabs = [
      ...existing,
      { uid: member.uid, name: member.name, permission: permRole },
    ];
    const nextMembers = Array.from(new Set([...(proj.memberIds || []), member.uid]));
    const nextActivity = [
      {
        text: `Added ${member.name} (${permRole})`,
        at: new Date().toISOString(),
        by: profile.displayName,
      },
      ...(proj.activity || []),
    ];
    await updateProject(proj.id, {
      collaborators: nextCollabs,
      memberIds: nextMembers,
      activity: nextActivity,
    });
    setCollabProject((prev) =>
      prev ? { ...prev, collaborators: nextCollabs, memberIds: nextMembers, activity: nextActivity } : null
    );
  };

  const handleRevokeCollaborator = async (proj, targetUid) => {
    const nextCollabs = (proj.collaborators || []).filter((c) => c.uid !== targetUid);
    const nextMembers = (proj.memberIds || []).filter((id) => id !== targetUid);
    const nextActivity = [
      {
        text: `Revoked access for ${targetUid}`,
        at: new Date().toISOString(),
        by: profile.displayName,
      },
      ...(proj.activity || []),
    ];
    await updateProject(proj.id, {
      collaborators: nextCollabs,
      memberIds: nextMembers,
      activity: nextActivity,
    });
    setCollabProject((prev) =>
      prev ? { ...prev, collaborators: nextCollabs, memberIds: nextMembers, activity: nextActivity } : null
    );
  };

  const handleAddComment = async (proj) => {
    if (!commentText.trim()) return;
    const nextComments = [
      ...(proj.comments || []),
      {
        id: `c-${Date.now()}`,
        author: profile.displayName || profile.username,
        text: commentText.trim(),
        at: new Date().toISOString(),
      },
    ];
    await updateProject(proj.id, { comments: nextComments });
    setCollabProject((prev) => (prev ? { ...prev, comments: nextComments } : null));
    setCommentText('');
  };

  const handleGitHubSync = async (proj, action) => {
    if (!profile.githubConnected) {
      setGithubStatus('Connect your GitHub account in Coding Profile → GitHub Integration first.');
      return;
    }
    setGithubStatus(`GitHub ${action} requires the backend /api/github-sync OAuth proxy.`);
    await updateProject(proj.id, {
      activity: [
        {
          text: `Requested GitHub ${action}`,
          at: new Date().toISOString(),
          by: profile.displayName,
        },
        ...(proj.activity || []),
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FolderGit2 className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            My Coding Projects &amp; Collaboration
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Private by default. Manage multi-file projects, invite collaborators, or export ZIP/GitHub.
          </p>
        </div>

        <button
          onClick={() => navigate('/codearena/editor')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer self-start"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {githubStatus && (
        <div
          className="p-3 rounded-xl border text-xs flex items-center justify-between"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <span>{githubStatus}</span>
          <button onClick={() => setGithubStatus('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {projects.length === 0 ? (
        <div
          className="rounded-2xl p-10 border text-center space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <p className="text-sm font-semibold">No coding projects yet</p>
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            Create a new project in the Code Workspace to start collaborating.
          </p>
          <button
            onClick={() => navigate('/codearena/editor')}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--ds-primary)' }}
          >
            Go to Workspace
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-2xl p-5 border space-y-3"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    {proj.title}
                    {proj.isPrivate ? (
                      <Lock className="w-3.5 h-3.5 opacity-60" title="Private" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-emerald-400" title="Public" />
                    )}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                    {proj.description || 'No description'}
                  </p>
                </div>
                <span
                  className="text-[11px] px-2 py-0.5 rounded-full border"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  {proj.language}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--ds-border)' }}>
                <button
                  onClick={() => navigate(`/codearena/editor?project=${proj.id}`)}
                  className="px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  Open Editor
                </button>
                <button
                  onClick={() => setCollabProject(proj)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <Users className="w-3.5 h-3.5" />
                  Collaborate ({(proj.collaborators || []).length})
                </button>
                <button
                  onClick={() => downloadProjectAsZip(proj.title, proj.files || [])}
                  className="p-1.5 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                  title="Download ZIP"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleGitHubSync(proj, 'push')}
                  className="p-1.5 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                  title="Push to GitHub"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    updateProject(proj.id, { isPrivate: !proj.isPrivate })
                  }
                  className="px-2 py-1.5 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  {proj.isPrivate ? 'Make Public' : 'Make Private'}
                </button>
                {proj.ownerId === (user?.uid || 'guest') && (
                  <button
                    onClick={() => deleteProject(proj.id)}
                    className="p-1.5 rounded-lg border text-rose-400 cursor-pointer ml-auto"
                    style={{ borderColor: 'var(--ds-border)' }}
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Collaboration & Feedback Modal */}
      {collabProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-2xl rounded-2xl p-6 border space-y-5 max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Collaborate: {collabProject.title}</h3>
              <button onClick={() => setCollabProject(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Invite SkillBridge or Search Students */}
            <div className="space-y-2 text-xs">
              <p className="font-semibold">Invite Collaborator</p>
              <div className="flex flex-wrap gap-2">
                <select
                  value={permRole}
                  onChange={(e) => setPermRole(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                >
                  <option value="view">View</option>
                  <option value="edit">Edit</option>
                  <option value="comment">Comment</option>
                </select>
                <input
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search registered DevSphere students..."
                  className="flex-1 px-3 py-1.5 rounded-lg border"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
                <button
                  onClick={handleSearchStudents}
                  className="px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  Search
                </button>
              </div>

              {searchResults.map((stu) => (
                <div
                  key={stu.id}
                  className="flex items-center justify-between p-2 rounded-lg border"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <span>{stu.displayName || stu.username}</span>
                  <button
                    onClick={() =>
                      handleAddCollaborator(collabProject, {
                        uid: stu.id,
                        name: stu.displayName || stu.username,
                      })
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" /> Invite
                  </button>
                </div>
              ))}

              {skillBridgeConnections.length > 0 && (
                <div className="pt-2">
                  <p className="text-[11px] mb-1" style={{ color: 'var(--ds-text-muted)' }}>
                    SkillBridge Connections:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {skillBridgeConnections.map((conn) => (
                      <button
                        key={conn.id}
                        onClick={() =>
                          handleAddCollaborator(collabProject, {
                            uid: conn.id,
                            name: conn.name,
                          })
                        }
                        className="px-2.5 py-1 rounded-full border text-[11px] cursor-pointer hover:opacity-80"
                        style={{ borderColor: 'var(--ds-border)' }}
                      >
                        + {conn.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Current Collaborators */}
            <div className="space-y-2 text-xs">
              <p className="font-semibold">Current Access</p>
              {(collabProject.collaborators || []).length === 0 ? (
                <p style={{ color: 'var(--ds-text-muted)' }}>Only you have access.</p>
              ) : (
                (collabProject.collaborators || []).map((c) => (
                  <div
                    key={c.uid}
                    className="flex items-center justify-between p-2 rounded-lg border"
                    style={{ borderColor: 'var(--ds-border)' }}
                  >
                    <span>
                      {c.name} · <strong className="uppercase">{c.permission}</strong>
                    </span>
                    <button
                      onClick={() => handleRevokeCollaborator(collabProject, c.uid)}
                      className="text-rose-400 hover:underline cursor-pointer"
                    >
                      Revoke
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Comments & Feedback */}
            <div className="space-y-2 text-xs">
              <p className="font-semibold flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Comments &amp; Feedback
              </p>
              <div className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Leave feedback or review comment..."
                  className="flex-1 px-3 py-1.5 rounded-lg border"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
                <button
                  onClick={() => handleAddComment(collabProject)}
                  className="px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  Post
                </button>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {(collabProject.comments || []).map((cm) => (
                  <div
                    key={cm.id}
                    className="p-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                  >
                    <span className="font-semibold">{cm.author}: </span>
                    <span>{cm.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
