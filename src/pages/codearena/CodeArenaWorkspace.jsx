import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Play,
  Square,
  Send,
  Plus,
  FolderPlus,
  FileCode2,
  Trash2,
  Copy,
  Edit3,
  Download,
  Upload,
  Maximize2,
  Minimize2,
  Save,
  Bot,
  Sparkles,
  Check,
  X,
  ArrowLeft,
  Settings2,
  Lightbulb,
} from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';
import {
  SUPPORTED_LANGUAGES,
  fetchJudge0Languages,
  executeWithJudge0,
  normalizeOutput,
} from '../../utils/judge0';
import { downloadProjectAsZip } from '../../utils/zipExport';
import { askCodeArenaAI } from '../../utils/aiClient';

const CORE_LANG_KEYS = ['Python', 'C', 'C++', 'Java', 'JavaScript'];
const EXT_TO_LANG = {
  py: 'Python',
  c: 'C',
  cpp: 'C++',
  cc: 'C++',
  java: 'Java',
  js: 'JavaScript',
};
const LANG_TO_EXT = {
  Python: 'py',
  C: 'c',
  'C++': 'cpp',
  Java: 'java',
  JavaScript: 'js',
};

export default function CodeArenaWorkspace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    projects,
    createProject,
    updateProject,
    recentPrograms,
    trackRecentProgram,
    recordSubmission,
    stats,
  } = useCodeArena();

  const problemId = searchParams.get('problem');
  const projectId = searchParams.get('project');
  const isQuick = searchParams.get('quick') === '1';
  const isDaily = searchParams.get('daily') === '1';

  const inEditorMode = Boolean(problemId || projectId || isQuick);

  // Workspace Home State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjLang, setNewProjLang] = useState('Python');
  const fileImportRef = useRef(null);

  // Editor State
  const [languages, setLanguages] = useState(
    SUPPORTED_LANGUAGES.filter((l) => CORE_LANG_KEYS.includes(l.key))
  );
  const [selectedLangKey, setSelectedLangKey] = useState('Python');
  const [files, setFiles] = useState([
    {
      id: 'f-main',
      name: 'main.py',
      folder: '',
      language: 'Python',
      content: SUPPORTED_LANGUAGES.find((l) => l.key === 'Python').starter,
    },
  ]);
  const [folders, setFolders] = useState([]);
  const [activeFileId, setActiveFileId] = useState('f-main');
  const [renamingId, setRenamingId] = useState(null);
  const [renameVal, setRenameVal] = useState('');

  // Editor preferences
  const [fontSize, setFontSize] = useState(14);
  const [editorTheme, setEditorTheme] = useState('vs-dark');
  const [fullScreen, setFullScreen] = useState(false);
  const [leftTab, setLeftTab] = useState('files'); // 'files' | 'problem'
  const [bottomTab, setBottomTab] = useState('output'); // 'input' | 'output' | 'tests' | 'ai'
  const [showSettings, setShowSettings] = useState(false);
  const [editorWidthPct, setEditorWidthPct] = useState(66);
  const [saving, setSaving] = useState(false);

  // Execution State
  const [customInput, setCustomInput] = useState('');
  const [running, setRunning] = useState(false);
  const [outputPanel, setOutputPanel] = useState(null);
  const abortRef = useRef(null);
  const editorInstanceRef = useRef(null);

  // AI Assistant State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [aiError, setAiError] = useState('');

  const activeProblem = useMemo(
    () => (problemId ? stats.allProblems.find((p) => p.id === problemId) || null : null),
    [problemId, stats.allProblems]
  );

  const activeProject = useMemo(
    () => (projectId ? projects.find((p) => p.id === projectId) || null : null),
    [projectId, projects]
  );

  // Load Judge0 languages
  useEffect(() => {
    let active = true;
    fetchJudge0Languages()
      .then((mapped) => {
        if (active && mapped.length > 0) {
          const core = mapped.filter((l) => CORE_LANG_KEYS.includes(l.key));
          if (core.length > 0) setLanguages(core);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Sync problem or project into editor
  useEffect(() => {
    if (activeProblem) {
      setLeftTab('problem');
      setCustomInput(activeProblem.sampleTests?.[0]?.input || '');
      setOutputPanel(null);
      trackRecentProgram({
        id: activeProblem.id,
        type: 'problem',
        title: activeProblem.title,
        language: selectedLangKey,
      });
    } else if (activeProject) {
      setLeftTab('files');
      const projFiles = activeProject.files?.length
        ? activeProject.files
        : [
            {
              id: 'f-main',
              name: `main.${LANG_TO_EXT[activeProject.language] || 'py'}`,
              folder: '',
              language: activeProject.language || 'Python',
              content:
                SUPPORTED_LANGUAGES.find((l) => l.key === activeProject.language)?.starter || '',
            },
          ];
      setFiles(projFiles);
      setFolders(activeProject.folders || []);
      setActiveFileId(projFiles[0].id);
      setSelectedLangKey(activeProject.language || 'Python');
      trackRecentProgram({
        id: activeProject.id,
        type: 'project',
        title: activeProject.title,
        language: activeProject.language,
      });
    } else if (isQuick) {
      setLeftTab('files');
      const starter = SUPPORTED_LANGUAGES.find((l) => l.key === 'Python')?.starter || '';
      setFiles([
        { id: 'f-quick', name: 'main.py', folder: '', language: 'Python', content: starter },
      ]);
      setFolders([]);
      setActiveFileId('f-quick');
      setSelectedLangKey('Python');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemId, projectId, isQuick]);

  const activeFile = files.find((f) => f.id === activeFileId) || files[0];
  const activeLang = languages.find((l) => l.key === selectedLangKey) || languages[0];

  const updateActiveFileContent = (val) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFile?.id ? { ...f, content: val ?? '' } : f))
    );
  };

  const handleLanguageChange = (key) => {
    setSelectedLangKey(key);
    const starter = SUPPORTED_LANGUAGES.find((l) => l.key === key)?.starter || '';
    if (activeFile) {
      const ext = LANG_TO_EXT[key] || 'txt';
      const baseName = activeFile.name.split('.')[0] || 'main';
      setFiles((prev) =>
        prev.map((f) =>
          f.id === activeFile.id
            ? {
                ...f,
                language: key,
                name: `${baseName}.${ext}`,
                content: f.content.trim() ? f.content : starter,
              }
            : f
        )
      );
    }
  };

  // File & Folder operations
  const handleAddFile = (folder = '') => {
    const ext = LANG_TO_EXT[selectedLangKey] || 'py';
    const newFile = {
      id: `f-${Date.now()}`,
      name: `file_${files.length + 1}.${ext}`,
      folder,
      language: selectedLangKey,
      content: '',
    };
    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newFile.id);
  };

  const handleDuplicateFile = (file) => {
    const copy = {
      ...file,
      id: `f-${Date.now()}`,
      name: `copy_${file.name}`,
    };
    setFiles((prev) => [...prev, copy]);
    setActiveFileId(copy.id);
  };

  const handleDeleteFile = (id) => {
    if (files.length <= 1) return;
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    if (activeFileId === id) setActiveFileId(next[0].id);
  };

  const handleAddFolder = () => {
    const name = `folder_${folders.length + 1}`;
    setFolders((prev) => [...prev, name]);
  };

  const handleSaveProject = async () => {
    setSaving(true);
    try {
      if (activeProject) {
        await updateProject(activeProject.id, {
          files,
          folders,
          language: selectedLangKey,
        });
      } else {
        const created = await createProject({
          title: activeProblem ? `${activeProblem.title} Solution` : `Program (${selectedLangKey})`,
          description: activeProblem ? activeProblem.description : 'Saved from CodeArena Editor',
          language: selectedLangKey,
          isPrivate: true,
          files,
          folders,
        });
        setSearchParams({ project: created.id });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjTitle.trim()) return;
    const ext = LANG_TO_EXT[newProjLang] || 'py';
    const starter = SUPPORTED_LANGUAGES.find((l) => l.key === newProjLang)?.starter || '';
    const created = await createProject({
      title: newProjTitle.trim(),
      description: newProjDesc.trim(),
      language: newProjLang,
      isPrivate: true,
      files: [
        {
          id: `f-${Date.now()}`,
          name: `main.${ext}`,
          folder: '',
          language: newProjLang,
          content: starter,
        },
      ],
    });
    setShowCreateModal(false);
    setNewProjTitle('');
    setNewProjDesc('');
    setSearchParams({ project: created.id });
  };

  const handleImportFiles = async (e) => {
    const uploaded = Array.from(e.target.files || []);
    if (uploaded.length === 0) return;
    const importedFiles = [];
    for (const file of uploaded) {
      const text = await file.text();
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const lang = EXT_TO_LANG[ext] || 'Python';
      importedFiles.push({
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        folder: '',
        language: lang,
        content: text,
      });
    }
    const created = await createProject({
      title: importedFiles[0].name.replace(/\.[^.]+$/, ''),
      description: 'Imported code project',
      language: importedFiles[0].language,
      isPrivate: true,
      files: importedFiles,
    });
    setSearchParams({ project: created.id });
    e.target.value = '';
  };

  // Run Mode
  const handleRunCode = async () => {
    if (!activeLang?.id) {
      setBottomTab('output');
      setOutputPanel({
        type: 'error',
        title: 'Execution Service Unavailable',
        message: 'Judge0 language ID is not loaded yet. Please check your internet connection.',
      });
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setBottomTab('output');
    setOutputPanel(null);
    try {
      const res = await executeWithJudge0({
        sourceCode: activeFile?.content || '',
        languageId: activeLang.id,
        languageKey: activeLang.key,
        stdin: customInput,
        signal: controller.signal,
      });
      setOutputPanel({
        type: res.status?.id === 3 ? 'success' : 'error',
        title: res.status?.description || 'Executed',
        stdout: res.stdout || '',
        stderr: res.stderr || '',
        compileOutput: res.compile_output || '',
        time: res.time,
        memory: res.memory,
      });
    } catch (err) {
      setOutputPanel({
        type: 'error',
        title: err.name === 'AbortError' ? 'Execution Stopped' : 'Execution Error',
        message: err.message,
      });
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const handleStopExecution = () => {
    abortRef.current?.abort();
    setRunning(false);
  };

  // Online Judge Mode
  const handleSubmitSolution = async () => {
    if (!activeProblem) return;
    if (!activeLang?.id) {
      setBottomTab('output');
      setOutputPanel({
        type: 'error',
        title: 'Execution Service Unavailable',
        message: 'Judge0 language ID is not loaded yet.',
      });
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setBottomTab('output');
    setOutputPanel(null);

    const allTests = [
      ...(activeProblem.sampleTests || []),
      ...(activeProblem.hiddenTests || []),
    ];

    let passedCount = 0;
    let firstFailure = null;
    let lastTime = null;
    let lastMem = null;

    try {
      for (let i = 0; i < allTests.length; i++) {
        const tc = allTests[i];
        const res = await executeWithJudge0({
          sourceCode: activeFile?.content || '',
          languageId: activeLang.id,
          languageKey: activeLang.key,
          stdin: tc.input,
          signal: controller.signal,
        });
        lastTime = res.time;
        lastMem = res.memory;

        if (res.status?.id !== 3) {
          firstFailure = {
            index: i + 1,
            status: res.status?.description || 'Runtime Error',
            compileOutput: res.compile_output,
            stderr: res.stderr,
          };
          break;
        }

        const actual = normalizeOutput(res.stdout);
        const expected = normalizeOutput(tc.output);
        if (actual === expected) {
          passedCount++;
        } else {
          firstFailure = {
            index: i + 1,
            status: 'Wrong Answer',
            expected,
            actual,
          };
          break;
        }
      }

      const allPassed = passedCount === allTests.length && !firstFailure;
      const verdict = allPassed ? 'Accepted' : firstFailure?.status || 'Wrong Answer';

      await recordSubmission({
        problem: activeProblem,
        language: selectedLangKey,
        code: activeFile?.content || '',
        verdict,
        passed: allPassed,
        passedCount,
        totalCount: allTests.length,
        time: lastTime,
        memory: lastMem,
        errorInfo: firstFailure?.compileOutput || firstFailure?.stderr || '',
        isDaily,
      });

      setOutputPanel({
        type: allPassed ? 'success' : 'error',
        title: verdict,
        message: allPassed
          ? `Accepted! Passed ${passedCount}/${allTests.length} test cases.`
          : `Failed on test case #${firstFailure?.index} (${passedCount}/${allTests.length} passed).`,
        stdout:
          firstFailure?.actual !== undefined
            ? `Actual:\n${firstFailure.actual}\n\nExpected:\n${firstFailure.expected}`
            : '',
        stderr: firstFailure?.stderr || '',
        compileOutput: firstFailure?.compileOutput || '',
        time: lastTime,
        memory: lastMem,
      });
    } catch (err) {
      setOutputPanel({
        type: 'error',
        title: err.name === 'AbortError' ? 'Submission Stopped' : 'Submission Error',
        message: err.message,
      });
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  // Integrated AI Assistant
  const handleAskAI = async (mode, customPromptText) => {
    setAiLoading(true);
    setAiError('');
    setAiResponse(null);
    setBottomTab('ai');
    try {
      const result = await askCodeArenaAI({
        mode,
        prompt: customPromptText || aiPrompt || `Please ${mode} this ${selectedLangKey} code.`,
        codeContext: activeFile?.content || '',
        language: selectedLangKey,
        problemContext: activeProblem
          ? { title: activeProblem.title, description: activeProblem.description }
          : null,
      });
      setAiResponse(result);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAISuggestion = () => {
    if (aiResponse?.suggestedCode) {
      updateActiveFileContent(aiResponse.suggestedCode);
      setAiResponse((prev) => (prev ? { ...prev, applied: true } : null));
    }
  };

  // --- WORKSPACE HOME ---
  if (!inEditorMode) {
    return (
      <div className="space-y-6">
        <div
          className="rounded-2xl p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <div>
            <h1 className="text-xl font-bold">Code Workspace</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
              Launch a quick blank editor, manage multi-file coding projects, or import existing code.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSearchParams({ quick: '1' })}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              <Play className="w-4 h-4" />
              Start Coding
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              <Plus className="w-4 h-4" />
              Create New Project
            </button>
            <button
              onClick={() => fileImportRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              <Upload className="w-4 h-4" />
              Import Code
            </button>
            <input
              ref={fileImportRef}
              type="file"
              multiple
              accept=".py,.c,.cpp,.cc,.java,.js,.txt"
              className="hidden"
              onChange={handleImportFiles}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recently Opened Programs */}
          <div
            className="rounded-2xl p-5 border"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <h2 className="text-sm font-bold mb-3">Recently Opened Programs</h2>
            {recentPrograms.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--ds-text-muted)' }}>
                No recently opened programs yet.
              </p>
            ) : (
              <div className="space-y-2">
                {recentPrograms.map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      setSearchParams(
                        item.type === 'project' ? { project: item.id } : { problem: item.id }
                      )
                    }
                    className="w-full text-left p-3 rounded-xl border flex items-center justify-between text-xs hover:opacity-85 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ds-surface-alt)',
                      borderColor: 'var(--ds-border)',
                    }}
                  >
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                        {item.type === 'project' ? 'Project' : 'Challenge'} · {item.language}
                      </p>
                    </div>
                    <span className="text-[11px]" style={{ color: 'var(--ds-primary)' }}>
                      Open →
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Saved Programs & Coding Projects */}
          <div
            className="rounded-2xl p-5 border"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <h2 className="text-sm font-bold mb-3">Saved Programs & Projects ({projects.length})</h2>
            {projects.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--ds-text-muted)' }}>
                No saved projects yet. Click &ldquo;Create New Project&rdquo; or save from the editor.
              </p>
            ) : (
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-3 rounded-xl border flex items-center justify-between text-xs"
                    style={{
                      backgroundColor: 'var(--ds-surface-alt)',
                      borderColor: 'var(--ds-border)',
                    }}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{proj.title}</p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--ds-text-muted)' }}>
                        {proj.language} · {proj.files?.length || 1} file(s) ·{' '}
                        {proj.isPrivate ? 'Private' : 'Public'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => downloadProjectAsZip(proj.title, proj.files || [])}
                        className="p-1.5 rounded-lg border hover:opacity-80 cursor-pointer"
                        style={{ borderColor: 'var(--ds-border)' }}
                        title="Download ZIP"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSearchParams({ project: proj.id })}
                        className="px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                        style={{ backgroundColor: 'var(--ds-primary)' }}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateProject}
              className="w-full max-w-md rounded-2xl p-6 border space-y-4 shadow-xl"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Create New Coding Project</h3>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 rounded-lg hover:opacity-80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Project Name</label>
                <input
                  required
                  value={newProjTitle}
                  onChange={(e) => setNewProjTitle(e.target.value)}
                  placeholder="e.g. Binary Search Visualizer"
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  placeholder="Optional project description"
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Primary Language</label>
                <select
                  value={newProjLang}
                  onChange={(e) => setNewProjLang(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                >
                  {CORE_LANG_KEYS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                Projects are private by default. You can collaborate or export anytime.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  Create & Open
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // --- EDITOR VIEW ---
  return (
    <div
      className={`flex flex-col gap-3 ${
        fullScreen ? 'fixed inset-0 z-50 p-4' : 'min-h-[75vh]'
      }`}
      style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
    >
      {/* Top Toolbar */}
      <div
        className="rounded-xl px-3 py-2 border flex flex-wrap items-center justify-between gap-2"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/codearena/editor')}
            className="p-1.5 rounded-lg border hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
            title="Back to Workspace Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold truncate max-w-[180px] sm:max-w-xs">
            {activeProblem
              ? activeProblem.title
              : activeProject
              ? activeProject.title
              : 'Quick Editor'}
          </span>

          <select
            value={selectedLangKey}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-2.5 py-1 rounded-lg border text-xs font-medium"
            style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
          >
            {CORE_LANG_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => editorInstanceRef.current?.getAction('editor.action.formatDocument')?.run()}
            className="px-2.5 py-1.5 rounded-lg border text-xs hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
            title="Format Code"
          >
            Format
          </button>

          <button
            onClick={handleSaveProject}
            disabled={saving}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>

          <button
            onClick={() =>
              downloadProjectAsZip(
                activeProject?.title || activeProblem?.title || 'codearena-program',
                files
              )
            }
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
            title="Download ZIP"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ZIP</span>
          </button>

          <button
            onClick={() => setShowSettings((s) => !s)}
            className="p-1.5 rounded-lg border hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
            title="Editor Settings"
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setFullScreen((f) => !f)}
            className="p-1.5 rounded-lg border hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
            title={fullScreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {fullScreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {running ? (
            <button
              onClick={handleStopExecution}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              Stop
            </button>
          ) : (
            <button
              onClick={handleRunCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
              }}
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              Run
            </button>
          )}

          {activeProblem && (
            <button
              onClick={handleSubmitSolution}
              disabled={running}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--ds-primary)' }}
            >
              <Send className="w-3.5 h-3.5" />
              Submit
            </button>
          )}
        </div>
      </div>

      {/* Inline Editor Settings */}
      {showSettings && (
        <div
          className="rounded-xl p-3 border flex flex-wrap items-center gap-4 text-xs"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <label className="flex items-center gap-2">
            Font Size:
            <input
              type="range"
              min={12}
              max={22}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
            <span>{fontSize}px</span>
          </label>
          <label className="flex items-center gap-2">
            Editor Theme:
            <select
              value={editorTheme}
              onChange={(e) => setEditorTheme(e.target.value)}
              className="px-2 py-1 rounded border"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              <option value="vs-dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            Editor Width:
            <input
              type="range"
              min={45}
              max={80}
              value={editorWidthPct}
              onChange={(e) => setEditorWidthPct(Number(e.target.value))}
            />
            <span>{editorWidthPct}%</span>
          </label>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-[540px]">
        {/* Left Panel: Files or Problem Description */}
        <div
          className="rounded-xl border flex flex-col overflow-hidden shrink-0"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            width: window.innerWidth >= 1024 ? `${100 - editorWidthPct}%` : '100%',
          }}
        >
          <div
            className="flex border-b text-xs font-semibold"
            style={{ borderColor: 'var(--ds-border)' }}
          >
            <button
              onClick={() => setLeftTab('files')}
              className={`flex-1 py-2 px-3 cursor-pointer ${
                leftTab === 'files' ? 'border-b-2' : 'opacity-65'
              }`}
              style={leftTab === 'files' ? { borderColor: 'var(--ds-primary)' } : undefined}
            >
              Files ({files.length})
            </button>
            {activeProblem && (
              <button
                onClick={() => setLeftTab('problem')}
                className={`flex-1 py-2 px-3 cursor-pointer ${
                  leftTab === 'problem' ? 'border-b-2' : 'opacity-65'
                }`}
                style={leftTab === 'problem' ? { borderColor: 'var(--ds-primary)' } : undefined}
              >
                Problem
              </button>
            )}
          </div>

          <div className="flex-1 p-3 overflow-y-auto text-xs space-y-3">
            {leftTab === 'files' ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-semibold opacity-75">Project Files</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleAddFile('')}
                      className="p-1 rounded hover:opacity-80 cursor-pointer"
                      title="New File"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleAddFolder}
                      className="p-1 rounded hover:opacity-80 cursor-pointer"
                      title="New Folder"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {folders.map((folder) => (
                  <div key={folder} className="space-y-1">
                    <div className="flex items-center justify-between px-2 py-1 rounded bg-black/10 font-semibold">
                      <span>📁 {folder}</span>
                      <button
                        onClick={() => handleAddFile(folder)}
                        className="p-0.5 cursor-pointer"
                        title="Add file in folder"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="space-y-1">
                  {files.map((f) => (
                    <div
                      key={f.id}
                      className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                        f.id === activeFileId ? 'font-semibold' : 'opacity-80'
                      }`}
                      style={{
                        backgroundColor:
                          f.id === activeFileId ? 'var(--ds-surface-alt)' : 'transparent',
                        borderColor:
                          f.id === activeFileId ? 'var(--ds-primary)' : 'transparent',
                      }}
                      onClick={() => setActiveFileId(f.id)}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                        {renamingId === f.id ? (
                          <input
                            autoFocus
                            value={renameVal}
                            onChange={(e) => setRenameVal(e.target.value)}
                            onBlur={() => {
                              if (renameVal.trim()) {
                                setFiles((prev) =>
                                  prev.map((x) =>
                                    x.id === f.id ? { ...x, name: renameVal.trim() } : x
                                  )
                                );
                              }
                              setRenamingId(null);
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                            className="bg-transparent border-b outline-none w-28"
                          />
                        ) : (
                          <span className="truncate">
                            {f.folder ? `${f.folder}/${f.name}` : f.name}
                          </span>
                        )}
                      </div>

                      <div
                        className="hidden group-hover:flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            setRenamingId(f.id);
                            setRenameVal(f.name);
                          }}
                          title="Rename"
                          className="p-0.5 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDuplicateFile(f)}
                          title="Duplicate"
                          className="p-0.5 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {files.length > 1 && (
                          <button
                            onClick={() => handleDeleteFile(f.id)}
                            title="Delete"
                            className="p-0.5 text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              activeProblem && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-400">
                      {activeProblem.difficulty}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                      {activeProblem.topic}
                    </span>
                  </div>
                  <p className="leading-relaxed">{activeProblem.description}</p>
                  {activeProblem.inputFormat && (
                    <div>
                      <p className="font-semibold mb-0.5">Input Format</p>
                      <p style={{ color: 'var(--ds-text-muted)' }}>{activeProblem.inputFormat}</p>
                    </div>
                  )}
                  {activeProblem.outputFormat && (
                    <div>
                      <p className="font-semibold mb-0.5">Output Format</p>
                      <p style={{ color: 'var(--ds-text-muted)' }}>{activeProblem.outputFormat}</p>
                    </div>
                  )}
                  {activeProblem.constraints && (
                    <div>
                      <p className="font-semibold mb-0.5">Constraints</p>
                      <code className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                        {activeProblem.constraints}
                      </code>
                    </div>
                  )}
                  {activeProblem.hint && (
                    <details className="p-2.5 rounded-lg border" style={{ borderColor: 'var(--ds-border)' }}>
                      <summary className="cursor-pointer font-semibold flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                        Show Hint
                      </summary>
                      <p className="mt-2" style={{ color: 'var(--ds-text-muted)' }}>
                        {activeProblem.hint}
                      </p>
                    </details>
                  )}
                </div>
              )
            )}
          </div>
        </div>

        {/* Right Panel: Monaco Editor + Bottom Console / AI */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div
            className="flex-1 min-h-[340px] rounded-xl border overflow-hidden"
            style={{ borderColor: 'var(--ds-border)' }}
          >
            <Editor
              height="100%"
              language={activeLang?.monaco || 'python'}
              theme={editorTheme}
              value={activeFile?.content || ''}
              onChange={updateActiveFileContent}
              onMount={(editor) => {
                editorInstanceRef.current = editor;
              }}
              options={{
                fontSize,
                minimap: { enabled: false },
                automaticLayout: true,
                autoIndent: 'full',
                autoClosingBrackets: 'always',
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                tabSize: 2,
              }}
            />
          </div>

          {/* Bottom Console & AI Panel */}
          <div
            className="h-56 rounded-xl border flex flex-col overflow-hidden"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div
              className="flex items-center justify-between border-b px-2 text-xs font-semibold"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              <div className="flex">
                {[
                  { id: 'output', label: 'Output' },
                  { id: 'input', label: 'Custom Input' },
                  ...(activeProblem ? [{ id: 'tests', label: 'Sample Tests' }] : []),
                  { id: 'ai', label: 'AI Assistant' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setBottomTab(t.id)}
                    className={`px-3 py-2 cursor-pointer ${
                      bottomTab === t.id ? 'border-b-2' : 'opacity-65'
                    }`}
                    style={bottomTab === t.id ? { borderColor: 'var(--ds-primary)' } : undefined}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 pr-1">
                <button
                  onClick={() => handleAskAI('explain')}
                  className="px-2 py-1 rounded text-[11px] border hover:opacity-80 cursor-pointer flex items-center gap-1"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <Sparkles className="w-3 h-3" style={{ color: 'var(--ds-primary)' }} />
                  Explain
                </button>
                <button
                  onClick={() => handleAskAI('fix')}
                  className="px-2 py-1 rounded text-[11px] border hover:opacity-80 cursor-pointer flex items-center gap-1"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <Bot className="w-3 h-3" style={{ color: 'var(--ds-primary)' }} />
                  Debug
                </button>
              </div>
            </div>

            <div className="flex-1 p-3 overflow-y-auto text-xs">
              {bottomTab === 'input' && (
                <textarea
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Enter custom stdin here..."
                  className="w-full h-full bg-transparent outline-none font-mono resize-none"
                />
              )}

              {bottomTab === 'tests' && activeProblem && (
                <div className="space-y-2">
                  {(activeProblem.sampleTests || []).map((tc, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg border font-mono grid grid-cols-2 gap-2"
                      style={{
                        backgroundColor: 'var(--ds-surface-alt)',
                        borderColor: 'var(--ds-border)',
                      }}
                    >
                      <div>
                        <span className="opacity-60 block">Input #{i + 1}</span>
                        <pre className="whitespace-pre-wrap">{tc.input}</pre>
                      </div>
                      <div>
                        <span className="opacity-60 block">Expected Output</span>
                        <pre className="whitespace-pre-wrap">{tc.output}</pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {bottomTab === 'output' && (
                <div>
                  {running ? (
                    <p style={{ color: 'var(--ds-text-muted)' }}>
                      Running code in isolated Judge0 sandbox...
                    </p>
                  ) : !outputPanel ? (
                    <p style={{ color: 'var(--ds-text-muted)' }}>
                      Click <strong>Run</strong> to test with custom input, or{' '}
                      <strong>Submit</strong> to evaluate against all test cases.
                    </p>
                  ) : (
                    <div className="space-y-2 font-mono">
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-bold ${
                            outputPanel.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {outputPanel.title}
                        </span>
                        {(outputPanel.time || outputPanel.memory) && (
                          <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                            {outputPanel.time ? `${outputPanel.time}s` : ''}{' '}
                            {outputPanel.memory ? `· ${outputPanel.memory} KB` : ''}
                          </span>
                        )}
                      </div>
                      {outputPanel.message && <p>{outputPanel.message}</p>}
                      {outputPanel.stdout && (
                        <pre className="p-2 rounded bg-black/20 whitespace-pre-wrap">
                          {outputPanel.stdout}
                        </pre>
                      )}
                      {outputPanel.compileOutput && (
                        <pre className="p-2 rounded bg-rose-500/10 text-rose-300 whitespace-pre-wrap">
                          {outputPanel.compileOutput}
                        </pre>
                      )}
                      {outputPanel.stderr && (
                        <pre className="p-2 rounded bg-rose-500/10 text-rose-300 whitespace-pre-wrap">
                          {outputPanel.stderr}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}

              {bottomTab === 'ai' && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAskAI('chat', aiPrompt)}
                      placeholder="Ask AI about your code, errors, or hints..."
                      className="flex-1 px-3 py-1.5 rounded-lg border text-xs"
                      style={{
                        backgroundColor: 'var(--ds-surface-alt)',
                        borderColor: 'var(--ds-border)',
                      }}
                    />
                    <button
                      onClick={() => handleAskAI('chat', aiPrompt)}
                      disabled={aiLoading}
                      className="px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer disabled:opacity-50"
                      style={{ backgroundColor: 'var(--ds-primary)' }}
                    >
                      {aiLoading ? 'Thinking...' : 'Ask'}
                    </button>
                  </div>

                  {aiError && (
                    <p className="text-rose-400 p-2 rounded bg-rose-500/10">{aiError}</p>
                  )}

                  {aiResponse && (
                    <div
                      className="p-2.5 rounded-lg border space-y-2"
                      style={{
                        backgroundColor: 'var(--ds-surface-alt)',
                        borderColor: 'var(--ds-border)',
                      }}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{aiResponse.reply}</p>
                      {aiResponse.suggestedCode && !aiResponse.applied && (
                        <div className="space-y-1.5">
                          <pre className="p-2 rounded bg-black/25 font-mono text-[11px] overflow-x-auto">
                            {aiResponse.suggestedCode}
                          </pre>
                          <button
                            onClick={handleApplyAISuggestion}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve & Apply Code
                          </button>
                        </div>
                      )}
                      {aiResponse.applied && (
                        <p className="text-emerald-400 font-semibold">
                          ✓ Approved changes applied to editor.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
