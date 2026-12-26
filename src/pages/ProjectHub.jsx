import { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  FolderKanban,
  Users,
  LayoutGrid,
  List,
  Bot,
  Sparkles,
  Check,
  X,
  Paperclip,
  UserPlus,
  BarChart3,
  Briefcase,
} from 'lucide-react';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { askCodeArenaAI } from '../utils/aiClient';

const STATUS_COLUMNS = ['Planning', 'In Progress', 'Completed'];

export default function ProjectHub() {
  const { user } = useAuth();
  const {
    state,
    addProject,
    updateProject,
    deleteProject,
    addProjectTask,
    toggleProjectTask,
  } = useApp();

  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [status, setStatus] = useState('Planning');
  const [newTaskInputs, setNewTaskInputs] = useState({});

  // Collaboration & Detail Modal
  const [activeProjId, setActiveProjId] = useState(null);
  const [studentQuery, setStudentQuery] = useState('');
  const [studentResults, setStudentResults] = useState([]);
  const [fileInput, setFileInput] = useState({ name: '', url: '' });

  // AI Project Assistant
  const [showAI, setShowAI] = useState(false);
  const [aiMode, setAiMode] = useState('project'); // 'project' | 'standalone'
  const [aiTargetId, setAiTargetId] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState('');
  const [aiSuggestedTasks, setAiSuggestedTasks] = useState([]);
  const [aiError, setAiError] = useState('');

  const activeProj = useMemo(
    () => state.projects.find((p) => p.id === activeProjId) || null,
    [state.projects, activeProjId]
  );

  const skillBridgePeers = (state.students || []).filter((s) => s.status === 'connected');

  const analytics = useMemo(() => {
    const total = state.projects.length;
    const completed = state.projects.filter((p) => p.status === 'Completed').length;
    const totalTasks = state.projects.reduce((a, p) => a + (p.tasks?.length || 0), 0);
    const doneTasks = state.projects.reduce(
      (a, p) => a + (p.tasks?.filter((t) => t.completed).length || 0),
      0
    );
    return {
      total,
      completed,
      inProgress: state.projects.filter((p) => p.status === 'In Progress').length,
      taskPct: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
    };
  }, [state.projects]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addProject({
      title: title.trim(),
      description: description.trim() || 'Student hackathon project',
      category,
      status,
      tasks: ['Define project scope & architecture'],
    });
    setTitle('');
    setDescription('');
    setShowCreate(false);
  };

  const handleAddTask = (projectId) => {
    const val = (newTaskInputs[projectId] || '').trim();
    if (!val) return;
    addProjectTask(projectId, val);
    setNewTaskInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  const handleSearchStudents = async () => {
    if (!studentQuery.trim()) return;
    try {
      const snap = await getDocs(query(collection(db, 'users'), limit(25)));
      const q = studentQuery.toLowerCase();
      setStudentResults(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter(
            (u) =>
              u.id !== user?.uid &&
              ((u.name || '').toLowerCase().includes(q) ||
                (u.email || '').toLowerCase().includes(q))
          )
      );
    } catch {
      setStudentResults([]);
    }
  };

  const handleInviteMember = (proj, member) => {
    const existing = proj.teamMembers || [];
    if (existing.some((m) => m.name === member.name)) return;
    const nextMembers = [
      ...existing,
      {
        name: member.name,
        role: 'Collaborator',
        avatar: member.avatar || member.name.slice(0, 2).toUpperCase(),
      },
    ];
    const nextActivity = [
      { text: `Invited ${member.name} to project`, at: new Date().toISOString().split('T')[0] },
      ...(proj.projectActivity || []),
    ];
    updateProject(proj.id, { teamMembers: nextMembers, projectActivity: nextActivity });
  };

  const handleAddFile = (proj) => {
    if (!fileInput.name.trim()) return;
    const nextFiles = [
      ...(proj.sharedFiles || []),
      {
        id: `pf-${Date.now()}`,
        name: fileInput.name.trim(),
        url: fileInput.url.trim() || '#',
        addedBy: state.profile.name,
      },
    ];
    updateProject(proj.id, { sharedFiles: nextFiles });
    setFileInput({ name: '', url: '' });
  };

  const handleAskAI = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError('');
    setAiReply('');
    setAiSuggestedTasks([]);

    const targetProj = state.projects.find((p) => p.id === (aiTargetId || state.projects[0]?.id));
    const contextPrompt =
      aiMode === 'project' && targetProj
        ? `Project: "${targetProj.title}" (${targetProj.category}, Status: ${targetProj.status}). Description: ${targetProj.description}. Current milestones: ${targetProj.tasks.map((t) => t.title).join('; ')}. User request: ${aiPrompt}. If suggesting milestones, list up to 3 concise milestone lines starting with "- ".`
        : aiPrompt;

    try {
      const res = await askCodeArenaAI({
        mode: 'project_assistant',
        prompt: contextPrompt,
        language: 'General',
      });
      const text = res.reply || '';
      setAiReply(text);
      const lines = text
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.startsWith('- '))
        .map((l) => l.slice(2).trim())
        .slice(0, 3);
      if (aiMode === 'project' && lines.length > 0) {
        setAiSuggestedTasks(lines);
      }
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleApproveAITasks = () => {
    const targetId = aiTargetId || state.projects[0]?.id;
    if (!targetId || aiSuggestedTasks.length === 0) return;
    aiSuggestedTasks.forEach((t) => addProjectTask(targetId, t));
    setAiSuggestedTasks([]);
  };

  const renderProjectCard = (proj) => {
    const done = proj.tasks.filter((t) => t.completed).length;
    const pct = proj.tasks.length ? Math.round((done / proj.tasks.length) * 100) : 0;

    return (
      <div
        key={proj.id}
        className="rounded-2xl p-4 border shadow-sm space-y-3 transition"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
                {proj.category}
              </span>
              {proj.inPortfolio && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                  Portfolio
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold truncate">{proj.title}</h3>
            <p className="text-xs line-clamp-2 mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
              {proj.description}
            </p>
          </div>
          <button
            onClick={() => deleteProject(proj.id)}
            className="p-1 text-rose-400 hover:opacity-80 cursor-pointer shrink-0"
            title="Delete project"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-[11px] mb-1" style={{ color: 'var(--ds-text-muted)' }}>
            <span>
              Milestones ({done}/{proj.tasks.length})
            </span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--ds-surface-alt)' }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: 'var(--ds-primary)' }}
            />
          </div>
        </div>

        {/* Milestones */}
        <div className="space-y-1.5 max-h-32 overflow-y-auto">
          {proj.tasks.map((t) => (
            <button
              key={t.id}
              onClick={() => toggleProjectTask(proj.id, t.id)}
              className="w-full text-left flex items-center gap-2 text-xs py-1 px-2 rounded-lg border cursor-pointer hover:opacity-85"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              {t.completed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 opacity-50 shrink-0" />
              )}
              <span className={`truncate ${t.completed ? 'line-through opacity-60' : ''}`}>
                {t.title}
              </span>
            </button>
          ))}
        </div>

        {/* Add Milestone */}
        <div className="flex gap-1.5">
          <input
            value={newTaskInputs[proj.id] || ''}
            onChange={(e) =>
              setNewTaskInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))
            }
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask(proj.id)}
            placeholder="Add milestone (+50 XP)..."
            className="flex-1 px-2.5 py-1.5 rounded-lg border text-xs"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          />
          <button
            onClick={() => handleAddTask(proj.id)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--ds-primary)' }}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t text-xs" style={{ borderColor: 'var(--ds-border)' }}>
          <select
            value={proj.status}
            onChange={(e) => updateProject(proj.id, { status: e.target.value })}
            className="px-2 py-1 rounded-lg border text-[11px] font-semibold"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          >
            {STATUS_COLUMNS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => updateProject(proj.id, { inPortfolio: !proj.inPortfolio })}
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--ds-border)' }}
              title="Toggle Portfolio Showcase"
            >
              <Briefcase className={`w-3.5 h-3.5 ${proj.inPortfolio ? 'text-emerald-400' : ''}`} />
            </button>
            <button
              onClick={() => setActiveProjId(proj.id)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg border font-medium cursor-pointer"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Team &amp; Files</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FolderKanban className="w-6 h-6" style={{ color: 'var(--ds-primary)' }} />
            ProjectHub
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Kanban &amp; List views synchronized · Invite SkillBridge peers · +50 XP per completed milestone.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex rounded-xl border p-0.5"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <button
              onClick={() => setViewMode('kanban')}
              title="Kanban View"
              aria-label="Kanban View"
              className={`group relative flex items-center justify-center p-2 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'kanban' ? 'text-white' : ''
              }`}
              style={viewMode === 'kanban' ? { backgroundColor: 'var(--ds-primary)' } : undefined}
            >
              <LayoutGrid className="w-4 h-4" />
              <span
                className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-lg px-2 py-0.5 text-[11px] font-medium opacity-0 shadow-md transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                Kanban
              </span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              title="List View"
              aria-label="List View"
              className={`group relative flex items-center justify-center p-2 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'list' ? 'text-white' : ''
              }`}
              style={viewMode === 'list' ? { backgroundColor: 'var(--ds-primary)' } : undefined}
            >
              <List className="w-4 h-4" />
              <span
                className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-lg px-2 py-0.5 text-[11px] font-medium opacity-0 shadow-md transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                List
              </span>
            </button>
          </div>

          <button
            onClick={() => setShowAI((s) => !s)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <Bot className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
            AI Assistant
          </button>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--ds-primary)' }}
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Projects', val: analytics.total },
          { label: 'In Progress', val: analytics.inProgress },
          { label: 'Completed', val: analytics.completed },
          { label: 'Milestone Completion', val: `${analytics.taskPct}%` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl p-4 border flex items-center justify-between"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div>
              <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                {item.label}
              </p>
              <p className="text-xl font-bold mt-0.5">{item.val}</p>
            </div>
            <BarChart3 className="w-4 h-4 opacity-50" />
          </div>
        ))}
      </div>

      {/* AI Project Assistant Drawer */}
      {showAI && (
        <div
          className="rounded-2xl p-5 border space-y-3"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-primary)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
              AI Project Assistant
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setAiMode('project')}
                className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                  aiMode === 'project' ? 'text-white' : ''
                }`}
                style={
                  aiMode === 'project'
                    ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                    : { borderColor: 'var(--ds-border)' }
                }
              >
                Integrated with Project
              </button>
              <button
                onClick={() => setAiMode('standalone')}
                className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                  aiMode === 'standalone' ? 'text-white' : ''
                }`}
                style={
                  aiMode === 'standalone'
                    ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                    : { borderColor: 'var(--ds-border)' }
                }
              >
                Standalone Chat
              </button>
            </div>
          </div>

          <form onSubmit={handleAskAI} className="flex flex-col sm:flex-row gap-2">
            {aiMode === 'project' && state.projects.length > 0 && (
              <select
                value={aiTargetId || state.projects[0]?.id}
                onChange={(e) => setAiTargetId(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            )}
            <input
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ask for architecture advice, milestone breakdown, or tech stack tips..."
              className="flex-1 px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              {aiLoading ? 'Thinking...' : 'Ask AI'}
            </button>
          </form>

          {aiError && <p className="text-xs text-rose-400">{aiError}</p>}
          {aiReply && (
            <div
              className="p-3 rounded-xl border text-xs whitespace-pre-wrap space-y-2"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              <p>{aiReply}</p>
              {aiSuggestedTasks.length > 0 && (
                <button
                  onClick={handleApproveAITasks}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve &amp; Add {aiSuggestedTasks.length} Suggested Milestones
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Kanban or List View */}
      {state.projects.length === 0 ? (
        <div
          className="rounded-2xl p-10 border text-center text-xs"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text-muted)',
          }}
        >
          No projects yet. Click &ldquo;New Project&rdquo; to create your first project.
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {STATUS_COLUMNS.map((col) => {
            const items = state.projects.filter((p) => p.status === col);
            return (
              <div
                key={col}
                className="rounded-2xl p-4 border space-y-3"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider">{col}</h3>
                  <span className="text-xs font-semibold opacity-70">{items.length}</span>
                </div>
                <div className="space-y-3">
                  {items.length === 0 ? (
                    <p className="text-xs py-6 text-center opacity-50">No projects in {col}</p>
                  ) : (
                    items.map(renderProjectCard)
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.projects.map(renderProjectCard)}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl p-6 border space-y-4 shadow-xl"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Create Project</h3>
              <button type="button" onClick={() => setShowCreate(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project Title"
              className="w-full px-3 py-2 rounded-xl border text-sm"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="w-full px-3 py-2 rounded-xl border text-sm"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <option>Web Development</option>
                <option>AI &amp; ML</option>
                <option>Mobile App</option>
                <option>Systems / IoT</option>
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                {STATUS_COLUMNS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl border text-xs cursor-pointer"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Team, Invitations, File Sharing & Activity Modal */}
      {activeProj && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-2xl rounded-2xl p-6 border space-y-5 max-h-[90vh] overflow-y-auto shadow-xl"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{activeProj.title} — Collaboration &amp; Files</h3>
              <button onClick={() => setActiveProjId(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Team Members */}
            <div className="space-y-2 text-xs">
              <p className="font-bold">Team Members</p>
              <div className="flex flex-wrap gap-2">
                {(activeProj.teamMembers || []).map((m, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full border flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                  >
                    <strong>{m.avatar}</strong> {m.name} ({m.role})
                  </span>
                ))}
              </div>
            </div>

            {/* Invite via SkillBridge or Student Search */}
            <div className="space-y-2 text-xs">
              <p className="font-bold">Invite DevSphere Students</p>
              {skillBridgePeers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {skillBridgePeers.map((peer) => (
                    <button
                      key={peer.id}
                      onClick={() => handleInviteMember(activeProj, peer)}
                      className="px-2.5 py-1 rounded-full border hover:opacity-80 cursor-pointer"
                      style={{ borderColor: 'var(--ds-border)' }}
                    >
                      + {peer.name} (SkillBridge)
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search registered DevSphere students..."
                  className="flex-1 px-3 py-1.5 rounded-xl border"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
                <button
                  onClick={handleSearchStudents}
                  className="px-3 py-1.5 rounded-xl text-white font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  Search
                </button>
              </div>
              {studentResults.map((stu) => (
                <div
                  key={stu.id}
                  className="flex items-center justify-between p-2 rounded-lg border"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <span>{stu.name || stu.email}</span>
                  <button
                    onClick={() =>
                      handleInviteMember(activeProj, { name: stu.name || stu.email })
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" /> Invite
                  </button>
                </div>
              ))}
            </div>

            {/* File Sharing */}
            <div className="space-y-2 text-xs">
              <p className="font-bold flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5" /> Shared Files &amp; Links
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={fileInput.name}
                  onChange={(e) => setFileInput((f) => ({ ...f, name: e.target.value }))}
                  placeholder="File / Doc Title"
                  className="flex-1 px-3 py-1.5 rounded-xl border"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
                <input
                  value={fileInput.url}
                  onChange={(e) => setFileInput((f) => ({ ...f, url: e.target.value }))}
                  placeholder="URL (Drive, Figma, GitHub...)"
                  className="flex-1 px-3 py-1.5 rounded-xl border"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
                <button
                  onClick={() => handleAddFile(activeProj)}
                  className="px-3 py-1.5 rounded-xl text-white font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  Share
                </button>
              </div>
              {(activeProj.sharedFiles || []).map((f) => (
                <a
                  key={f.id}
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-2 rounded-lg border hover:underline"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                >
                  {f.name} · <span className="opacity-65">shared by {f.addedBy}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
