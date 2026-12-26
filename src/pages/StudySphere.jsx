import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Edit3,
  Calendar,
  BookOpen,
  FileText,
  Search,
  AlertTriangle,
  Upload,
  Download,
  Eye,
  X,
  File,
  Users,
  UserPlus,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  getUploadedNotes,
  saveUploadedNote,
  deleteUploadedNote,
} from '../utils/notesDb';

export default function StudySphere() {
  const {
    state,
    addSubject,
    deleteSubject,
    addTask,
    updateTask,
    toggleTaskComplete,
    deleteTask,
    addNote,
    updateNote,
    deleteNote,
  } = useApp();
  const { user, demoMode } = useAuth();
  const isDemoLimited = demoMode && !user;

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'tasks';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['tasks', 'calendar', 'notes', 'friends', 'groups'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const switchTab = (id) => {
    setActiveTab(id);
    setSearchParams({ tab: id });
  };

  const [taskFilter, setTaskFilter] = useState('All'); // 'All' | 'Pending' | 'Completed' | 'Overdue'

  // Friends & Study Groups (local demo state persisted in localStorage)
  const [friendSearch, setFriendSearch] = useState('');
  const [friendsList, setFriendsList] = useState(() => {
    try {
      const saved = localStorage.getItem('devsphere_study_friends_v1');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return [
      { id: 'fr-1', name: 'Ananya Gupta', email: 'ananya@devsphere.edu', status: 'connected' },
      { id: 'fr-2', name: 'Rohan Verma', email: 'rohan@devsphere.edu', status: 'pending_received' },
      { id: 'fr-3', name: 'Priya Nair', email: 'priya@devsphere.edu', status: 'none' },
    ];
  });

  const [groupsList, setGroupsList] = useState(() => {
    try {
      const saved = localStorage.getItem('devsphere_study_groups_v1');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return [
      {
        id: 'grp-1',
        name: 'CS301 Algorithms Circle',
        description: 'Weekly DSA & graph theory practice group.',
        owner: 'You',
        members: ['You', 'Ananya Gupta'],
        status: 'joined',
      },
    ];
  });
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  useEffect(() => {
    localStorage.setItem('devsphere_study_friends_v1', JSON.stringify(friendsList));
  }, [friendsList]);

  useEffect(() => {
    localStorage.setItem('devsphere_study_groups_v1', JSON.stringify(groupsList));
  }, [groupsList]);

  // Subject form
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subColor, setSubColor] = useState('#6D5CE8');

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubject, setTaskSubject] = useState(state.subjects[0]?.id || '');
  const [taskDeadline, setTaskDeadline] = useState(new Date().toISOString().split('T')[0]);
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [editingTaskId, setEditingTaskId] = useState(null);

  // Note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState(state.subjects[0]?.id || '');
  const [noteContent, setNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteSearch, setNoteSearch] = useState('');

  // Uploaded file notes (IndexedDB)
  const profileKey = state.profile.email || state.profile.name || 'default';
  const [uploadedNotes, setUploadedNotes] = useState([]);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState(state.subjects[0]?.id || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadSearch, setUploadSearch] = useState('');
  const [uploadSubjectFilter, setUploadSubjectFilter] = useState('All');
  const [previewNote, setPreviewNote] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewText, setPreviewText] = useState('');
  const fileInputRef = useRef(null);

  const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'pptx', 'txt', 'png', 'jpg', 'jpeg'];

  useEffect(() => {
    let active = true;
    getUploadedNotes(profileKey)
      .then((items) => {
        if (active) {
          setUploadedNotes(
            items.sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''))
          );
        }
      })
      .catch((err) => {
        if (active) setUploadError(err.message || 'Failed to load uploaded notes.');
      });
    return () => {
      active = false;
    };
  }, [profileKey]);

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFileSelect = (file) => {
    setUploadError('');
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadError(
        `Unsupported file type ".${ext}". Allowed: PDF, DOCX, PPTX, TXT, PNG, JPG.`
      );
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadError('');
    if (!selectedFile) {
      setUploadError('Please select or drop a file to upload.');
      return;
    }
    if (!uploadTitle.trim()) {
      setUploadError('Please enter a note title.');
      return;
    }

    try {
      setUploadProgress(25);
      const buffer = await selectedFile.arrayBuffer();
      setUploadProgress(65);
      const ext = selectedFile.name.split('.').pop()?.toLowerCase() || '';
      const record = {
        id: `upnote-${Date.now()}`,
        profileKey,
        title: uploadTitle.trim(),
        subjectId: uploadSubject || state.subjects[0]?.id || '',
        fileName: selectedFile.name,
        fileType: ext.toUpperCase(),
        mimeType: selectedFile.type || 'application/octet-stream',
        size: selectedFile.size,
        uploadedAt: new Date().toISOString().split('T')[0],
        data: buffer,
      };
      await saveUploadedNote(record);
      setUploadProgress(100);
      setUploadedNotes((prev) => [record, ...prev]);
      setUploadTitle('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setTimeout(() => setUploadProgress(0), 600);
    } catch (err) {
      setUploadProgress(0);
      setUploadError(err.message || 'Storage error while saving note.');
    }
  };

  const handleDeleteUploaded = async (id) => {
    try {
      await deleteUploadedNote(id);
      setUploadedNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setUploadError(err.message || 'Failed to delete note.');
    }
  };

  const handleDownloadUploaded = (note) => {
    const blob = new Blob([note.data], { type: note.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = note.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePreviewUploaded = (note) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewText('');
    setPreviewUrl('');
    setPreviewNote(note);

    const blob = new Blob([note.data], { type: note.mimeType });
    if (note.fileType === 'TXT') {
      const decoder = new TextDecoder();
      setPreviewText(decoder.decode(note.data));
    } else if (['PDF', 'PNG', 'JPG', 'JPEG'].includes(note.fileType)) {
      setPreviewUrl(URL.createObjectURL(blob));
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewNote(null);
    setPreviewUrl('');
    setPreviewText('');
  };

  const filteredUploadedNotes = useMemo(() => {
    const q = uploadSearch.toLowerCase();
    return uploadedNotes.filter((n) => {
      if (uploadSubjectFilter !== 'All' && n.subjectId !== uploadSubjectFilter) {
        return false;
      }
      return (
        n.title.toLowerCase().includes(q) ||
        n.fileName.toLowerCase().includes(q)
      );
    });
  }, [uploadedNotes, uploadSearch, uploadSubjectFilter]);

  const todayStr = new Date().toISOString().split('T')[0];

  const isOverdue = (task) => !task.completed && task.deadline && task.deadline < todayStr;

  const filteredTasks = useMemo(() => {
    return state.tasks.filter((t) => {
      if (taskFilter === 'Pending') return !t.completed;
      if (taskFilter === 'Completed') return t.completed;
      if (taskFilter === 'Overdue') return !t.completed && t.deadline && t.deadline < todayStr;
      return true;
    });
  }, [state.tasks, taskFilter, todayStr]);

  const filteredNotes = useMemo(() => {
    const q = noteSearch.toLowerCase();
    return state.notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [state.notes, noteSearch]);

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!subName.trim()) return;
    addSubject({
      name: subName.trim(),
      code: subCode.trim() || 'GEN101',
      color: subColor,
    });
    setSubName('');
    setSubCode('');
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const subjectId = taskSubject || state.subjects[0]?.id || '';
    if (editingTaskId) {
      updateTask(editingTaskId, {
        title: taskTitle.trim(),
        subjectId,
        deadline: taskDeadline,
        priority: taskPriority,
      });
      setEditingTaskId(null);
    } else {
      addTask({
        title: taskTitle.trim(),
        subjectId,
        deadline: taskDeadline,
        priority: taskPriority,
      });
    }
    setTaskTitle('');
  };

  const startEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskTitle(task.title);
    setTaskSubject(task.subjectId);
    setTaskDeadline(task.deadline);
    setTaskPriority(task.priority);
    setActiveTab('tasks');
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const subjectId = noteSubject || state.subjects[0]?.id || '';
    if (editingNoteId) {
      updateNote(editingNoteId, {
        title: noteTitle.trim(),
        subjectId,
        content: noteContent.trim(),
      });
      setEditingNoteId(null);
    } else {
      addNote({
        title: noteTitle.trim(),
        subjectId,
        content: noteContent.trim(),
      });
    }
    setNoteTitle('');
    setNoteContent('');
  };

  const startEditNote = (note) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteSubject(note.subjectId);
    setNoteContent(note.content);
  };

  const getSubject = (id) => state.subjects.find((s) => s.id === id);

  // Group tasks by deadline for calendar view
  const calendarGroups = useMemo(() => {
    const groups = {};
    [...state.tasks]
      .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))
      .forEach((t) => {
        const key = t.deadline || 'No Deadline';
        if (!groups[key]) groups[key] = [];
        groups[key].push(t);
      });
    return Object.entries(groups);
  }, [state.tasks]);

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      {isDemoLimited && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
          Demo Mode (Read-Only Preview): Sign in to add/edit tasks, write notes, upload files, or use Friends & Study Groups.
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">StudySphere</h2>
          <p className="text-sm text-slate-500">
            Manage subjects, tasks, deadlines, and notes. Earn +10 XP per completed task.
          </p>
        </div>
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start">
          {[
            { id: 'tasks', label: 'Tasks & Subjects', icon: BookOpen },
            { id: 'calendar', label: 'Study Calendar', icon: Calendar },
            { id: 'notes', label: 'Notes', icon: FileText },
            ...(!isDemoLimited
              ? [
                  { id: 'friends', label: 'Friends', icon: UserPlus },
                  { id: 'groups', label: 'Study Groups', icon: Users },
                ]
              : []),
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => switchTab(id)}
              title={label}
              aria-label={label}
              className={`group relative flex items-center justify-center p-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === id
                  ? 'bg-[#6D5CE8] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span
                className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-lg px-2 py-0.5 text-[11px] font-medium opacity-0 shadow-md transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Subject-wise Progress */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {state.subjects.map((sub) => {
          const subTasks = state.tasks.filter((t) => t.subjectId === sub.id);
          const done = subTasks.filter((t) => t.completed).length;
          const pct = subTasks.length ? Math.round((done / subTasks.length) * 100) : 0;
          return (
            <div
              key={sub.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold text-white mb-1.5"
                    style={{ backgroundColor: sub.color }}
                  >
                    {sub.code}
                  </span>
                  <h3 className="font-semibold text-slate-900 text-sm leading-snug">
                    {sub.name}
                  </h3>
                </div>
                <button
                  onClick={() => deleteSubject(sub.id)}
                  className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                  title="Delete subject"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>
                    {done}/{subTasks.length} tasks
                  </span>
                  <span className="font-semibold text-slate-700">{pct}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: sub.color }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Add Task & Add Subject */}
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isDemoLimited) handleSaveTask(e);
              }}
              className={`bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 ${
                isDemoLimited ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <h3 className="font-semibold text-slate-900">
                {editingTaskId ? 'Edit Study Task' : 'Add Study Task'}
              </h3>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g., Solve 5 Graph Problems"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D5CE8]"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Subject
                  </label>
                  <select
                    value={taskSubject}
                    onChange={(e) => setTaskSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {state.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Priority
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Deadline
                </label>
                <input
                  type="date"
                  value={taskDeadline}
                  onChange={(e) => setTaskDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#6D5CE8] hover:bg-[#5b4bc4] text-white text-sm font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingTaskId ? 'Update Task' : 'Add Task'}</span>
                </button>
                {editingTaskId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTaskId(null);
                      setTaskTitle('');
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <form
              onSubmit={handleAddSubject}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3"
            >
              <h3 className="font-semibold text-slate-900">Add Subject</h3>
              <input
                type="text"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="Subject Name (e.g., Machine Learning)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subCode}
                  onChange={(e) => setSubCode(e.target.value)}
                  placeholder="Code (CS401)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="color"
                  value={subColor}
                  onChange={(e) => setSubColor(e.target.value)}
                  className="w-11 h-9 rounded-lg border border-slate-200 cursor-pointer"
                  title="Subject Color"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition cursor-pointer"
              >
                Add Subject
              </button>
            </form>
          </div>

          {/* Right Column: Task List */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-slate-900">Study Tasks</h3>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Pending', 'Completed', 'Overdue'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setTaskFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      taskFilter === f
                        ? 'bg-[#6D5CE8] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                No tasks match the "{taskFilter}" filter.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredTasks.map((task) => {
                  const sub = getSubject(task.subjectId);
                  const overdue = isOverdue(task);
                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                        task.completed
                          ? 'bg-slate-50 border-slate-200 opacity-75'
                          : overdue
                          ? 'bg-red-50/50 border-red-200'
                          : 'bg-white border-slate-200 hover:border-[#6D5CE8]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          onClick={() => toggleTaskComplete(task.id)}
                          className="mt-0.5 text-[#6D5CE8] hover:scale-110 transition cursor-pointer"
                          title={task.completed ? 'Mark pending' : 'Mark complete (+10 XP)'}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                            {sub && (
                              <span
                                className="px-2 py-0.5 rounded text-[11px] font-medium text-white"
                                style={{ backgroundColor: sub.color }}
                              >
                                {sub.code}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                task.priority === 'High'
                                  ? 'bg-red-100 text-red-700'
                                  : task.priority === 'Medium'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {task.priority}
                            </span>
                            <span className="flex items-center gap-1">
                              {overdue && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                              Due: {task.deadline}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startEditTask(task)}
                          className="p-1.5 text-slate-400 hover:text-[#6D5CE8] cursor-pointer"
                          title="Edit task"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-900">Study Calendar (By Deadline)</h3>
          {calendarGroups.length === 0 ? (
            <p className="text-sm text-slate-500">No scheduled tasks yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {calendarGroups.map(([date, tasks]) => (
                <div key={date} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-sm text-slate-900">{date}</span>
                    <span className="text-xs text-slate-500">{tasks.length} task(s)</span>
                  </div>
                  <div className="space-y-2">
                    {tasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs flex items-center justify-between gap-2"
                      >
                        <span className={t.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>
                          {t.title}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {t.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notes' && (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSaveNote}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 self-start"
          >
            <h3 className="font-semibold text-slate-900">
              {editingNoteId ? 'Edit Note' : 'Create Note'}
            </h3>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note Title"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              required
            />
            <select
              value={noteSubject}
              onChange={(e) => setNoteSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {state.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
            <textarea
              rows={5}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your study notes..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              required
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#6D5CE8] hover:bg-[#5b4bc4] text-white text-sm font-medium cursor-pointer"
              >
                {editingNoteId ? 'Update Note' : 'Save Note'}
              </button>
              {editingNoteId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoteId(null);
                    setNoteTitle('');
                    setNoteContent('');
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-2 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={noteSearch}
                onChange={(e) => setNoteSearch(e.target.value)}
                placeholder="Search notes by title or content..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotes.map((note) => {
                const sub = getSubject(note.subjectId);
                return (
                  <div
                    key={note.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-semibold text-slate-900 text-sm">{note.title}</h4>
                        <div className="flex gap-1">
                          <button
                            onClick={() => startEditNote(note)}
                            className="p-1 text-slate-400 hover:text-[#6D5CE8] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteNote(note.id)}
                            className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{sub ? sub.code : 'General'}</span>
                      <span>Updated {note.updatedAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Uploaded File Notes Section (IndexedDB) */}
        <div className="mt-8 pt-8 border-t border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Uploaded Study Files</h3>
              <p className="text-xs text-slate-500">
                Upload PDF, DOCX, PPTX, TXT, PNG, or JPG files. Stored locally in IndexedDB (browser/device-specific).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upload Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isDemoLimited) handleUploadSubmit(e);
              }}
              className={`bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 self-start ${
                isDemoLimited ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#6D5CE8]" />
                Upload Note File
              </h4>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files?.[0]) {
                    handleFileSelect(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${
                  isDragging
                    ? 'border-[#6D5CE8] bg-violet-50'
                    : 'border-slate-300 hover:border-[#6D5CE8] bg-slate-50'
                }`}
              >
                <Upload className="w-6 h-6 text-[#6D5CE8] mx-auto mb-2" />
                <p className="text-xs font-medium text-slate-700">
                  {selectedFile ? selectedFile.name : 'Drag & drop file here, or click to browse'}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  PDF, DOCX, PPTX, TXT, PNG, JPG
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.pptx,.txt,.png,.jpg,.jpeg"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  className="hidden"
                />
              </div>

              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Note Title"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />

              <select
                value={uploadSubject}
                onChange={(e) => setUploadSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>

              {uploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#6D5CE8] transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-2.5">
                  {uploadError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#6D5CE8] hover:bg-[#5b4bc4] text-white text-sm font-medium cursor-pointer"
              >
                Upload & Save Note
              </button>
            </form>

            {/* Uploaded Notes Library */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={uploadSearch}
                    onChange={(e) => setUploadSearch(e.target.value)}
                    placeholder="Search uploaded files by title or filename..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  />
                </div>
                <select
                  value={uploadSubjectFilter}
                  onChange={(e) => setUploadSubjectFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                >
                  <option value="All">All Subjects</option>
                  {state.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {filteredUploadedNotes.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-sm text-slate-400">
                  No uploaded files yet. Upload your first PDF, DOCX, PPTX, TXT, PNG, or JPG!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredUploadedNotes.map((note) => {
                    const sub = getSubject(note.subjectId);
                    return (
                      <div
                        key={note.id}
                        className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="p-2 rounded-xl bg-violet-50 text-[#6D5CE8] shrink-0">
                              <File className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-semibold text-slate-900 text-sm truncate">
                                {note.title}
                              </h4>
                              <p className="text-xs text-slate-500 truncate">
                                {note.fileName}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                            {note.fileType}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                          <span>{sub ? sub.code : 'General'} • {formatBytes(note.size)}</span>
                          <span>{note.uploadedAt}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handlePreviewUploaded(note)}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                          <button
                            onClick={() => handleDownloadUploaded(note)}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                          <button
                            onClick={() => handleDeleteUploaded(note.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                            title="Delete uploaded note"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preview Modal */}
        {previewNote && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{previewNote.title}</h4>
                  <p className="text-xs text-slate-500">{previewNote.fileName}</p>
                </div>
                <button
                  onClick={closePreview}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 flex-1 overflow-auto bg-slate-50">
                {previewNote.fileType === 'TXT' && (
                  <pre className="text-xs text-slate-800 whitespace-pre-wrap font-mono bg-white p-4 rounded-xl border border-slate-200">
                    {previewText}
                  </pre>
                )}
                {['PNG', 'JPG', 'JPEG'].includes(previewNote.fileType) && previewUrl && (
                  <img
                    src={previewUrl}
                    alt={previewNote.title}
                    className="max-w-full max-h-[65vh] mx-auto rounded-xl"
                  />
                )}
                {previewNote.fileType === 'PDF' && previewUrl && (
                  <iframe
                    src={previewUrl}
                    title={previewNote.title}
                    className="w-full h-[65vh] rounded-xl border border-slate-200"
                  />
                )}
                {['DOCX', 'PPTX'].includes(previewNote.fileType) && (
                  <div className="text-center py-12 space-y-3">
                    <p className="text-sm text-slate-600">
                      In-browser preview is not supported for {previewNote.fileType} files.
                    </p>
                    <button
                      onClick={() => handleDownloadUploaded(previewNote)}
                      className="px-4 py-2 rounded-xl bg-[#6D5CE8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download {previewNote.fileName}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
      )}

      {activeTab === 'friends' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={friendSearch}
              onChange={(e) => setFriendSearch(e.target.value)}
              placeholder="Search students by name or email..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {friendsList
              .filter(
                (f) =>
                  f.name.toLowerCase().includes(friendSearch.toLowerCase()) ||
                  f.email.toLowerCase().includes(friendSearch.toLowerCase())
              )
              .map((f) => (
                <div
                  key={f.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">{f.name}</h4>
                    <p className="text-xs text-slate-500">{f.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {f.status === 'none' && (
                      <button
                        onClick={() =>
                          setFriendsList((prev) =>
                            prev.map((x) => (x.id === f.id ? { ...x, status: 'pending_sent' } : x))
                          )
                        }
                        className="flex-1 py-1.5 px-3 rounded-xl bg-[#6D5CE8] text-white text-xs font-medium cursor-pointer"
                      >
                        Add Friend
                      </button>
                    )}
                    {f.status === 'pending_sent' && (
                      <span className="text-xs text-amber-600 font-medium">Request Sent</span>
                    )}
                    {f.status === 'pending_received' && (
                      <>
                        <button
                          onClick={() =>
                            setFriendsList((prev) =>
                              prev.map((x) => (x.id === f.id ? { ...x, status: 'connected' } : x))
                            )
                          }
                          className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-medium cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() =>
                            setFriendsList((prev) =>
                              prev.map((x) => (x.id === f.id ? { ...x, status: 'none' } : x))
                            )
                          }
                          className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {f.status === 'connected' && (
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs text-emerald-600 font-semibold">Connected</span>
                        <button
                          onClick={() =>
                            setFriendsList((prev) =>
                              prev.map((x) => (x.id === f.id ? { ...x, status: 'none' } : x))
                            )
                          }
                          className="text-xs text-red-500 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {activeTab === 'groups' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGroupName.trim()) return;
              setGroupsList((prev) => [
                {
                  id: `grp-${Date.now()}`,
                  name: newGroupName.trim(),
                  description: newGroupDesc.trim() || 'Student study group',
                  owner: 'You',
                  members: ['You'],
                  status: 'joined',
                },
                ...prev,
              ]);
              setNewGroupName('');
              setNewGroupDesc('');
            }}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 self-start"
          >
            <h4 className="font-semibold text-sm text-slate-900">Create Study Group</h4>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group Name"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              required
            />
            <textarea
              rows={3}
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              placeholder="Group description..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#6D5CE8] text-white text-sm font-medium cursor-pointer"
            >
              Create Group
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {groupsList.map((g) => (
              <div
                key={g.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">{g.name}</h4>
                    <p className="text-xs text-slate-500">{g.description}</p>
                  </div>
                  <button
                    onClick={() =>
                      setGroupsList((prev) => prev.filter((x) => x.id !== g.id))
                    }
                    className="text-xs text-red-500 hover:underline cursor-pointer"
                  >
                    Leave Group
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {g.members.map((m, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
