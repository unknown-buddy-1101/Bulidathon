import { useState, useMemo, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  CheckCircle2,
  Code2,
  Copy,
  RotateCcw,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
  History,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import { PROBLEMS_LIBRARY, PROBLEM_TOPICS } from '../data/problemsLibrary';
import {
  SUPPORTED_LANGUAGES,
  fetchJudge0Languages,
  executeWithJudge0,
  normalizeOutput,
} from '../utils/judge0';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export default function CodeArena() {
  const { state, recordCodeSubmission } = useApp();
  const { user, demoMode } = useAuth();
  const isDemoLimited = demoMode && !user;
  const availableProblems = useMemo(
    () => (isDemoLimited ? PROBLEMS_LIBRARY.slice(0, 5) : PROBLEMS_LIBRARY),
    [isDemoLimited]
  );

  // Filters
  const [topicFilter, setTopicFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Solved' | 'Unsolved'
  const [search, setSearch] = useState('');

  // Problem & Language
  const [selectedId, setSelectedId] = useState(PROBLEMS_LIBRARY[0].id);
  const [languages, setLanguages] = useState(SUPPORTED_LANGUAGES);
  const [langError, setLangError] = useState('');
  const [selectedLangKey, setSelectedLangKey] = useState('Python');
  const [codeByLang, setCodeByLang] = useState(() => ({
    Python: SUPPORTED_LANGUAGES.find((l) => l.key === 'Python').starter,
  }));

  // Execution state
  const [customInput, setCustomInput] = useState(
    PROBLEMS_LIBRARY[0].sampleTests[0]?.input || ''
  );
  const [running, setRunning] = useState(false);
  const [outputPanel, setOutputPanel] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetchJudge0Languages()
      .then((mapped) => {
        if (active && mapped.length > 0) {
          setLanguages(mapped);
        }
      })
      .catch((err) => {
        if (active) {
          setLangError(
            `Could not fetch live Judge0 languages (${err.message}). Using default list.`
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProblems = useMemo(() => {
    const q = search.toLowerCase();
    return availableProblems.filter((p) => {
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      const isSolved = state.solvedChallenges.includes(p.id);
      if (statusFilter === 'Solved' && !isSolved) return false;
      if (statusFilter === 'Unsolved' && isSolved) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.topic.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [topicFilter, diffFilter, statusFilter, search, state.solvedChallenges, availableProblems]);

  const activeProblem =
    availableProblems.find((p) => p.id === selectedId) || availableProblems[0];

  const activeIndex = filteredProblems.findIndex((p) => p.id === activeProblem.id);

  const activeLang =
    languages.find((l) => l.key === selectedLangKey) || languages[0];

  const currentCode =
    codeByLang[selectedLangKey] ?? activeLang?.starter ?? '';

  const handleSelectProblem = (p) => {
    setSelectedId(p.id);
    setCustomInput(p.sampleTests[0]?.input || '');
    setOutputPanel(null);
  };

  const handleLanguageChange = (key) => {
    setSelectedLangKey(key);
    if (!codeByLang[key]) {
      const langObj = languages.find((l) => l.key === key);
      if (langObj) {
        setCodeByLang((prev) => ({ ...prev, [key]: langObj.starter }));
      }
    }
  };

  const handleRunCode = async () => {
    if (!activeLang?.id) {
      setOutputPanel({
        type: 'error',
        title: 'Judge0 Language Unavailable',
        message: 'Language ID not loaded from Judge0. Check your network connection.',
      });
      return;
    }
    setRunning(true);
    setOutputPanel(null);
    try {
      const res = await executeWithJudge0({
        sourceCode: currentCode,
        languageId: activeLang.id,
        stdin: customInput,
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
        title: 'Execution Error',
        message: err.message,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!activeLang?.id) {
      setOutputPanel({
        type: 'error',
        title: 'Judge0 Language Unavailable',
        message: 'Language ID not loaded from Judge0. Check your network connection.',
      });
      return;
    }
    setRunning(true);
    setOutputPanel(null);

    const allTests = [
      ...(activeProblem.sampleTests || []),
      ...(activeProblem.hiddenTests || []),
    ];

    let passedCount = 0;
    let firstFailure = null;

    try {
      for (let i = 0; i < allTests.length; i++) {
        const tc = allTests[i];
        const res = await executeWithJudge0({
          sourceCode: currentCode,
          languageId: activeLang.id,
          stdin: tc.input,
        });

        if (res.status?.id !== 3) {
          firstFailure = {
            index: i + 1,
            status: res.status?.description || 'Error',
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
        }
      }

      const allPassed = passedCount === allTests.length && !firstFailure;
      const feedback = allPassed
        ? `Accepted! Passed ${passedCount}/${allTests.length} test cases.`
        : `Failed (${passedCount}/${allTests.length} passed): ${firstFailure?.status || 'Wrong Answer'}`;

      recordCodeSubmission(
        activeProblem,
        selectedLangKey,
        currentCode,
        allPassed,
        feedback
      );

      setOutputPanel({
        type: allPassed ? 'success' : 'error',
        title: allPassed ? 'Accepted' : firstFailure?.status || 'Failed',
        message: feedback,
        stdout: firstFailure?.actual !== undefined ? `Actual:\n${firstFailure.actual}\n\nExpected:\n${firstFailure.expected}` : '',
        stderr: firstFailure?.stderr || '',
        compileOutput: firstFailure?.compileOutput || '',
      });
    } catch (err) {
      setOutputPanel({
        type: 'error',
        title: 'Submission Error',
        message: err.message,
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">CodeArena</h2>
          <p className="text-sm opacity-75">
            {isDemoLimited
              ? 'Demo Mode: 5 example problems • Sign in to unlock all 420 problems'
              : `${PROBLEMS_LIBRARY.length} problems across ${PROBLEM_TOPICS.length} topics • Powered by Judge0 CE`}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-slate-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>
            {state.solvedChallenges.length} / {availableProblems.length} Solved
          </span>
        </div>
      </div>

      {langError && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{langError}</span>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
          />
        </div>
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
        >
          <option value="All">All Topics ({PROBLEMS_LIBRARY.length})</option>
          {PROBLEM_TOPICS.map((t) => (
            <option key={t} value={t}>
              {t} (30)
            </option>
          ))}
        </select>
        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
        >
          <option value="All">All Status</option>
          <option value="Solved">Solved</option>
          <option value="Unsolved">Unsolved</option>
        </select>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Problem List */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2 max-h-[680px] overflow-y-auto text-slate-900">
          <div className="flex items-center justify-between px-1 mb-2">
            <h3 className="font-semibold text-sm">
              Problems ({filteredProblems.length})
            </h3>
          </div>
          {filteredProblems.slice(0, 100).map((p) => {
            const solved = state.solvedChallenges.includes(p.id);
            const active = p.id === activeProblem.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectProblem(p)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'border-[var(--ds-primary)] bg-slate-50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-slate-900 truncate">
                    {p.title}
                  </span>
                  {solved && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {p.topic}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                      p.difficulty === 'Easy'
                        ? 'bg-emerald-50 text-emerald-700'
                        : p.difficulty === 'Medium'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {p.difficulty}
                  </span>
                </div>
              </button>
            );
          })}
          {filteredProblems.length > 100 && (
            <p className="text-[11px] text-center text-slate-400 pt-2">
              Showing first 100 of {filteredProblems.length} matching problems. Use filters to narrow down.
            </p>
          )}
        </div>

        {/* Problem Detail + Monaco Editor */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3 text-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Code2 className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
                {activeProblem.title}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  disabled={activeIndex <= 0}
                  onClick={() => handleSelectProblem(filteredProblems[activeIndex - 1])}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 cursor-pointer"
                  title="Previous Problem"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={activeIndex === -1 || activeIndex >= filteredProblems.length - 1}
                  onClick={() => handleSelectProblem(filteredProblems[activeIndex + 1])}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 cursor-pointer"
                  title="Next Problem"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-600">{activeProblem.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <span className="font-semibold text-slate-500 block">Input</span>
                <span>{activeProblem.inputFormat}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500 block">Output</span>
                <span>{activeProblem.outputFormat}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500 block">Constraints</span>
                <span>{activeProblem.constraints}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeProblem.sampleTests.map((tc, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="font-semibold text-slate-500 block mb-1">
                    Sample #{i + 1}
                  </span>
                  <div>
                    <span className="text-slate-400">In: </span>
                    <code>{tc.input}</code>
                  </div>
                  <div>
                    <span className="text-slate-400">Out: </span>
                    <code>{tc.output}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monaco Editor */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3 text-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={selectedLangKey}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white"
              >
                {languages.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.key}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(currentCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCodeByLang((prev) => ({
                      ...prev,
                      [selectedLangKey]: activeLang?.starter || '',
                    }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200">
              <Editor
                height="280px"
                language={activeLang?.monaco || 'python'}
                theme="vs-dark"
                value={currentCode}
                onChange={(val) =>
                  setCodeByLang((prev) => ({ ...prev, [selectedLangKey]: val || '' }))
                }
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  tabSize: 4,
                  insertSpaces: true,
                  automaticLayout: true,
                }}
              />
            </div>

            {/* Custom Input + Run / Submit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Standard Input (stdin)
                </label>
                <textarea
                  rows={2}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 font-mono text-xs"
                  placeholder="Custom input..."
                />
              </div>
              <div className="flex items-end justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOutputPanel(null)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={handleRunCode}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{running ? 'Running...' : 'Run Code'}</span>
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={handleSubmitSolution}
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                  className="px-4 py-2.5 rounded-xl text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 hover:opacity-90"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit</span>
                </button>
              </div>
            </div>
          </div>

          {/* Output Panel */}
          {outputPanel && (
            <div
              className={`p-4 rounded-2xl border space-y-2 ${
                outputPanel.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  {outputPanel.title}
                </span>
                {outputPanel.time && (
                  <span className="text-xs opacity-75">
                    {outputPanel.time}s • {outputPanel.memory} KB
                  </span>
                )}
              </div>
              {outputPanel.message && <p className="text-xs">{outputPanel.message}</p>}
              {outputPanel.compileOutput && (
                <pre className="text-xs bg-white/80 p-2.5 rounded-lg overflow-x-auto font-mono">
                  {outputPanel.compileOutput}
                </pre>
              )}
              {outputPanel.stderr && (
                <pre className="text-xs bg-white/80 p-2.5 rounded-lg overflow-x-auto font-mono">
                  {outputPanel.stderr}
                </pre>
              )}
              {outputPanel.stdout && (
                <pre className="text-xs bg-white/80 p-2.5 rounded-lg overflow-x-auto font-mono">
                  {outputPanel.stdout}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Submission History */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm text-slate-900">
        <h3 className="font-semibold text-sm flex items-center gap-2 mb-3">
          <History className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
          Submission History
        </h3>
        {state.submissions.length === 0 ? (
          <p className="text-xs text-slate-500">No submissions yet.</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {state.submissions.map((s) => (
              <div
                key={s.id}
                className="p-2.5 rounded-xl bg-slate-50 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold">{s.title}</span>
                  <span className="text-slate-400 ml-2">
                    {s.language} • {s.timestamp}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-medium ${
                    s.passed
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {s.passed ? 'Accepted' : 'Failed'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
