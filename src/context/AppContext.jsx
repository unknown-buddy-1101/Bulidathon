import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import {
  INITIAL_PROFILE,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  INITIAL_NOTES,
  INITIAL_DEMO_STUDENTS,
  INITIAL_PROJECTS,
  INITIAL_WEEKLY_ACTIVITY,
  INITIAL_ACTIVITY_LOG,
  INITIAL_SETTINGS,
  CODING_CHALLENGES,
} from '../data/seedData';
import { applyTheme } from '../data/themes';

const THEME_STORAGE_KEY = 'devsphere_theme_v1';

function getStorageKey(uid) {
  return `devsphere_state_v2_${uid || 'guest'}`;
}

function getGlobalTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) || INITIAL_SETTINGS.theme;
  } catch {
    return INITIAL_SETTINGS.theme;
  }
}

const AppContext = createContext(null);

function createFreshState(user) {
  const displayName = user?.displayName || user?.email?.split('@')[0] || INITIAL_PROFILE.name;
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'DS';

  return {
    profile: {
      ...INITIAL_PROFILE,
      name: displayName,
      avatar: initials,
      email: user?.email || '',
      photoURL: user?.photoURL || '',
    },
    subjects: INITIAL_SUBJECTS,
    tasks: INITIAL_TASKS,
    notes: INITIAL_NOTES,
    students: INITIAL_DEMO_STUDENTS,
    solvedChallenges: [],
    submissions: [],
    projects: INITIAL_PROJECTS,
    xp: 0,
    streak: 0,
    weeklyActivity: INITIAL_WEEKLY_ACTIVITY,
    activityLog: INITIAL_ACTIVITY_LOG,
    settings: {
      ...INITIAL_SETTINGS,
      theme: getGlobalTheme(),
    },
  };
}

function loadUserState(user) {
  const key = getStorageKey(user?.uid);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        settings: {
          ...INITIAL_SETTINGS,
          ...(parsed.settings || {}),
          theme: getGlobalTheme(),
        },
      };
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
  return createFreshState(user);
}

export function AppProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid || null;
  const [state, setState] = useState(() => loadUserState(user));

  // Immediately switch/reset in-memory state when authenticated UID changes
  useEffect(() => {
    let active = true;
    const nextState = loadUserState(user);
    setState(nextState);

    if (uid) {
      getDoc(doc(db, 'users', uid))
        .then((snap) => {
          if (!active || !snap.exists()) return;
          const data = snap.data();
          const ext = data?.extendedProfile || {};
          setState((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              ...ext,
              name: ext.name || data?.name || prev.profile.name,
              email: ext.email || data?.email || user?.email || prev.profile.email,
            },
          }));
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [uid, user]);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(uid), JSON.stringify(state));
      if (state.settings?.theme) {
        localStorage.setItem(THEME_STORAGE_KEY, state.settings.theme);
      }
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  }, [state, uid]);

  useEffect(() => {
    applyTheme(state.settings?.theme || 'midnight-violet');
  }, [state.settings?.theme]);

  const addActivity = (prev, type, title, xpDelta) => {
    const todayLabel = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
    const updatedWeekly = prev.weeklyActivity.map((d) =>
      d.day === todayLabel
        ? { ...d, xp: d.xp + xpDelta, tasks: d.tasks + (xpDelta > 0 ? 1 : 0) }
        : d
    );
    const newEntry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      xp: xpDelta,
      timestamp: new Date().toISOString().split('T')[0],
    };
    return {
      xp: prev.xp + xpDelta,
      weeklyActivity: updatedWeekly,
      activityLog: [newEntry, ...prev.activityLog].slice(0, 30),
    };
  };

  // --- Profile ---
  const updateProfile = (updates) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  };

  // --- StudySphere: Subjects ---
  const addSubject = (subject) => {
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { ...subject, id: `sub-${Date.now()}` }],
    }));
  };

  const updateSubject = (id, updates) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const deleteSubject = (id) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      tasks: prev.tasks.filter((t) => t.subjectId !== id),
      notes: prev.notes.filter((n) => n.subjectId !== id),
    }));
  };

  // --- StudySphere: Tasks ---
  const addTask = (task) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          ...task,
          id: `task-${Date.now()}`,
          completed: false,
          xpAwarded: false,
          completedAt: null,
        },
        ...prev.tasks,
      ],
    }));
  };

  const updateTask = (id, updates) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  };

  const toggleTaskComplete = (id) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      if (!target) return prev;
      const nowCompleted = !target.completed;
      const shouldAwardXp = nowCompleted && !target.xpAwarded;

      const updatedTasks = prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: nowCompleted,
              xpAwarded: t.xpAwarded || nowCompleted,
              completedAt: nowCompleted ? new Date().toISOString().split('T')[0] : null,
            }
          : t
      );

      const act = shouldAwardXp
        ? addActivity(prev, 'study', `Completed "${target.title}"`, 10)
        : {};

      return {
        ...prev,
        tasks: updatedTasks,
        ...act,
      };
    });
  };

  const deleteTask = (id) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  // --- StudySphere: Notes ---
  const addNote = (note) => {
    setState((prev) => ({
      ...prev,
      notes: [
        {
          ...note,
          id: `note-${Date.now()}`,
          updatedAt: new Date().toISOString().split('T')[0],
        },
        ...prev.notes,
      ],
    }));
  };

  const updateNote = (id, updates) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id
          ? { ...n, ...updates, updatedAt: new Date().toISOString().split('T')[0] }
          : n
      ),
    }));
  };

  const deleteNote = (id) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  // --- SkillBridge ---
  const sendConnectionRequest = (studentId) => {
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      const act = stu
        ? addActivity(prev, 'skillbridge', `Sent connection request to ${stu.name}`, 0)
        : {};
      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, status: 'pending_sent' } : s
        ),
        ...act,
      };
    });
  };

  const acceptConnectionRequest = (studentId) => {
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      const act = stu
        ? addActivity(prev, 'skillbridge', `Connected with ${stu.name} on SkillBridge`, 0)
        : {};
      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, status: 'connected' } : s
        ),
        ...act,
      };
    });
  };

  const rejectConnectionRequest = (studentId) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, status: 'none' } : s
      ),
    }));
  };

  // --- CodeArena (Real Judge0 Submission Recording) ---
  const recordCodeSubmission = (problem, language, code, passed, feedback) => {
    setState((prev) => {
      const alreadySolved = prev.solvedChallenges.includes(problem.id);
      const shouldAwardXp = passed && !alreadySolved;
      const act = shouldAwardXp
        ? addActivity(prev, 'code', `Solved "${problem.title}" (${problem.difficulty})`, 20)
        : {};

      const submission = {
        id: `subm-${Date.now()}`,
        challengeId: problem.id,
        title: problem.title,
        topic: problem.topic || 'General',
        difficulty: problem.difficulty || 'Easy',
        language,
        code,
        passed,
        feedback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      return {
        ...prev,
        solvedChallenges:
          passed && !alreadySolved
            ? [...prev.solvedChallenges, problem.id]
            : prev.solvedChallenges,
        submissions: [submission, ...prev.submissions].slice(0, 50),
        ...act,
      };
    });
  };

  // --- CodeArena ---
  const submitCodeChallenge = (challengeId, code, language) => {
    const challenge = CODING_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) return { passed: false, feedback: 'Challenge not found.' };

    const trimmed = code.trim();
    if (!trimmed || trimmed === challenge.starterCode.trim()) {
      return {
        passed: false,
        feedback: 'Please write your solution before submitting.',
      };
    }

    const missingTokens = challenge.requiredTokens.filter(
      (tok) => !trimmed.includes(tok)
    );
    const hasLogic =
      trimmed.length > challenge.starterCode.length + 12 ||
      (trimmed.includes('return') && !trimmed.includes('pass'));

    const passed = missingTokens.length === 0 && hasLogic;
    const feedback = passed
      ? `All structured checks passed! Great job solving "${challenge.title}".`
      : missingTokens.length > 0
      ? `Check failed: expected "${missingTokens[0]}" in your ${language} solution. Hint: ${challenge.hint}`
      : `Solution looks incomplete. Hint: ${challenge.hint}`;

    setState((prev) => {
      const alreadySolved = prev.solvedChallenges.includes(challengeId);
      const shouldAwardXp = passed && !alreadySolved;
      const act = shouldAwardXp
        ? addActivity(prev, 'code', `Solved "${challenge.title}" (${challenge.difficulty})`, 20)
        : {};

      const submission = {
        id: `subm-${Date.now()}`,
        challengeId,
        title: challenge.title,
        language,
        code,
        passed,
        feedback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      return {
        ...prev,
        solvedChallenges:
          passed && !alreadySolved
            ? [...prev.solvedChallenges, challengeId]
            : prev.solvedChallenges,
        submissions: [submission, ...prev.submissions].slice(0, 25),
        ...act,
      };
    });

    return { passed, feedback };
  };

  // --- ProjectHub ---
  const addProject = (project) => {
    setState((prev) => {
      const newProj = {
        ...project,
        id: `proj-${Date.now()}`,
        teamMembers: [
          { name: prev.profile.name, role: 'Project Lead', avatar: prev.profile.avatar },
        ],
        tasks: (project.tasks || []).map((t, idx) => ({
          id: `pt-${Date.now()}-${idx}`,
          title: t,
          completed: false,
          xpAwarded: false,
        })),
      };
      const act = addActivity(prev, 'project', `Created project "${project.title}"`, 0);
      return {
        ...prev,
        projects: [newProj, ...prev.projects],
        ...act,
      };
    });
  };

  const updateProject = (id, updates) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  };

  const deleteProject = (id) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const addProjectTask = (projectId, title) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: [
                ...p.tasks,
                { id: `pt-${Date.now()}`, title, completed: false, xpAwarded: false },
              ],
            }
          : p
      ),
    }));
  };

  const toggleProjectTask = (projectId, taskId) => {
    setState((prev) => {
      const proj = prev.projects.find((p) => p.id === projectId);
      const task = proj?.tasks.find((t) => t.id === taskId);
      if (!proj || !task) return prev;

      const nowCompleted = !task.completed;
      const shouldAwardXp = nowCompleted && !task.xpAwarded;

      const updatedProjects = prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId
                  ? { ...t, completed: nowCompleted, xpAwarded: t.xpAwarded || nowCompleted }
                  : t
              ),
            }
          : p
      );

      const act = shouldAwardXp
        ? addActivity(prev, 'project', `Completed milestone "${task.title}" in ${proj.title}`, 50)
        : {};

      return {
        ...prev,
        projects: updatedProjects,
        ...act,
      };
    });
  };

  // --- Settings ---
  const updateSettings = (updates) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(getStorageKey(uid));
    setState(createFreshState(user));
  };

  const toggleDemoSession = (active) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, sessionActive: active },
    }));
  };

  // --- Derived Metrics & Achievements ---
  const derived = useMemo(() => {
    const completedTasksCount = state.tasks.filter((t) => t.completed).length;
    const totalTasksCount = state.tasks.length;
    const solvedCount = state.solvedChallenges.length;
    const connectedCount = state.students.filter((s) => s.status === 'connected').length;
    const completedMilestones = state.projects.reduce(
      (acc, p) => acc + p.tasks.filter((t) => t.completed).length,
      0
    );

    const growthScore = Math.min(
      100,
      Math.round(
        completedTasksCount * 8 +
          solvedCount * 10 +
          connectedCount * 8 +
          completedMilestones * 10 +
          Math.min(state.xp / 10, 20)
      )
    );

    const achievements = [
      {
        id: 'ach-1',
        title: 'First Step',
        description: 'Complete your first StudySphere task',
        unlocked: completedTasksCount >= 1,
        xp: 10,
      },
      {
        id: 'ach-2',
        title: 'Study Master',
        description: 'Complete 3 or more StudySphere tasks',
        unlocked: completedTasksCount >= 3,
        xp: 30,
      },
      {
        id: 'ach-3',
        title: 'Code Starter',
        description: 'Solve your first CodeArena challenge',
        unlocked: solvedCount >= 1,
        xp: 20,
      },
      {
        id: 'ach-4',
        title: 'Algorithm Ace',
        description: 'Solve 3 or more CodeArena challenges',
        unlocked: solvedCount >= 3,
        xp: 60,
      },
      {
        id: 'ach-5',
        title: 'Peer Connector',
        description: 'Connect with 2+ students on SkillBridge',
        unlocked: connectedCount >= 2,
        xp: 25,
      },
      {
        id: 'ach-6',
        title: 'Project Builder',
        description: 'Complete a ProjectHub milestone',
        unlocked: completedMilestones >= 1,
        xp: 50,
      },
      {
        id: 'ach-7',
        title: 'Century Club',
        description: 'Reach 100+ Total XP',
        unlocked: state.xp >= 100,
        xp: 100,
      },
    ];

    return {
      completedTasksCount,
      totalTasksCount,
      solvedCount,
      connectedCount,
      completedMilestones,
      growthScore,
      achievements,
    };
  }, [state]);

  return (
    <AppContext.Provider
      value={{
        state,
        derived,
        updateProfile,
        addSubject,
        updateSubject,
        deleteSubject,
        addTask,
        updateTask,
        toggleTaskComplete,
        deleteTask,
        addNote,
        updateNote,
        deleteNote,
        sendConnectionRequest,
        acceptConnectionRequest,
        rejectConnectionRequest,
        submitCodeChallenge,
        recordCodeSubmission,
        addProject,
        updateProject,
        deleteProject,
        addProjectTask,
        toggleProjectTask,
        updateSettings,
        resetDemoData,
        toggleDemoSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
