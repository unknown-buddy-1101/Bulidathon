import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import { PROBLEMS_LIBRARY } from '../data/problemsLibrary';

const CodeArenaContext = createContext(null);

export const CODING_LEVELS = [
  { level: 1, title: 'Syntax Novice', minXp: 0 },
  { level: 2, title: 'Logic Builder', minXp: 100 },
  { level: 3, title: 'Algorithm Explorer', minXp: 300 },
  { level: 4, title: 'Problem Solver', minXp: 650 },
  { level: 5, title: 'Code Architect', minXp: 1200 },
  { level: 6, title: 'DSA Specialist', minXp: 2000 },
  { level: 7, title: 'Arena Master', minXp: 3500 },
];

export function getCodingLevel(xp) {
  let current = CODING_LEVELS[0];
  for (const lvl of CODING_LEVELS) {
    if (xp >= lvl.minXp) current = lvl;
  }
  const next = CODING_LEVELS.find((l) => l.level === current.level + 1) || null;
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { ...current, next, progressPct };
}

export const DIFFICULTY_XP = {
  Easy: 20,
  Medium: 40,
  Hard: 80,
};

function getLocalKey(uid) {
  return `devsphere_codearena_v2_${uid || 'guest'}`;
}

function getDefaultProfile(user) {
  return {
    uid: user?.uid || 'guest',
    username: user?.displayName || user?.email?.split('@')[0] || 'coder',
    displayName: user?.displayName || 'Student Coder',
    bio: '',
    photoURL: user?.photoURL || '',
    isPublic: true,
    showStats: true,
    showSubmissions: true,
    showActivity: true,
    favoriteTopics: [],
    languages: ['Python', 'JavaScript'],
    codingXp: 0,
    codingStreak: 0,
    lastSolvedDate: null,
    solvedIds: [],
    bookmarkedIds: [],
    completedPaths: [],
    pathProgress: {},
    dailyCompletedDates: [],
    achievements: [],
    githubConnected: false,
    githubUsername: '',
    githubRepos: [],
    notificationPrefs: {
      inApp: true,
      email: false,
      submissions: true,
      daily: true,
      community: true,
      achievements: true,
    },
  };
}

export function CodeArenaProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid || null;

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(() => getDefaultProfile(user));
  const [submissions, setSubmissions] = useState([]);
  const [projects, setProjects] = useState([]);
  const [recentPrograms, setRecentPrograms] = useState([]);
  const [xpTransactions, setXpTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [communityChallenges, setCommunityChallenges] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [userRole, setUserRole] = useState('student');

  // Load user's CodeArena state from Firestore (with localStorage fallback for offline/guest)
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const localRaw = localStorage.getItem(getLocalKey(uid));
      const localData = localRaw ? JSON.parse(localRaw) : null;

      if (!uid) {
        setProfile(localData?.profile || getDefaultProfile(null));
        setSubmissions(localData?.submissions || []);
        setProjects(localData?.projects || []);
        setRecentPrograms(localData?.recentPrograms || []);
        setXpTransactions(localData?.xpTransactions || []);
        setNotifications(localData?.notifications || []);
        setCertificates(localData?.certificates || []);
        setUserRole('student');
        setLoading(false);
        return;
      }

      // Fetch user role from users/{uid}
      try {
        const userSnap = await getDoc(doc(db, 'users', uid));
        if (userSnap.exists()) {
          setUserRole(userSnap.data()?.role || 'student');
        }
      } catch {
        setUserRole('student');
      }

      // Fetch or initialize codearena_profiles/{uid}
      const profRef = doc(db, 'codearena_profiles', uid);
      const profSnap = await getDoc(profRef);
      if (profSnap.exists()) {
        setProfile({ ...getDefaultProfile(user), ...profSnap.data(), uid });
      } else {
        const initial = getDefaultProfile(user);
        await setDoc(profRef, { ...initial, createdAt: serverTimestamp() });
        setProfile(initial);
      }

      // Fetch user submissions
      try {
        const subQ = query(
          collection(db, 'codearena_submissions'),
          where('uid', '==', uid),
          orderBy('createdAtMs', 'desc')
        );
        const subSnap = await getDocs(subQ);
        setSubmissions(subSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setSubmissions(localData?.submissions || []);
      }

      // Fetch user projects (owned or collaborated)
      try {
        const projQ = query(
          collection(db, 'codearena_projects'),
          where('memberIds', 'array-contains', uid)
        );
        const projSnap = await getDocs(projQ);
        setProjects(projSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setProjects(localData?.projects || []);
      }

      // Fetch XP transactions
      try {
        const xpQ = query(
          collection(db, 'codearena_xp_transactions'),
          where('uid', '==', uid),
          orderBy('createdAtMs', 'desc'),
          limit(100)
        );
        const xpSnap = await getDocs(xpQ);
        setXpTransactions(xpSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setXpTransactions(localData?.xpTransactions || []);
      }

      // Fetch notifications
      try {
        const notifQ = query(
          collection(db, 'codearena_notifications'),
          where('uid', '==', uid),
          orderBy('createdAtMs', 'desc'),
          limit(50)
        );
        const notifSnap = await getDocs(notifQ);
        setNotifications(notifSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setNotifications(localData?.notifications || []);
      }

      // Fetch certificates
      try {
        const certQ = query(
          collection(db, 'codearena_certificates'),
          where('uid', '==', uid)
        );
        const certSnap = await getDocs(certQ);
        setCertificates(certSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setCertificates(localData?.certificates || []);
      }

      // Fetch public leaderboard
      try {
        const lbQ = query(
          collection(db, 'codearena_profiles'),
          where('isPublic', '==', true),
          orderBy('codingXp', 'desc'),
          limit(50)
        );
        const lbSnap = await getDocs(lbQ);
        setLeaderboard(lbSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setLeaderboard([]);
      }

      // Fetch approved community challenges (and user's own pending ones)
      try {
        const ccSnap = await getDocs(collection(db, 'codearena_community_challenges'));
        setCommunityChallenges(ccSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setCommunityChallenges([]);
      }

      // Fetch community forum posts
      try {
        const postQ = query(
          collection(db, 'codearena_community_posts'),
          orderBy('createdAtMs', 'desc'),
          limit(50)
        );
        const postSnap = await getDocs(postQ);
        setCommunityPosts(postSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setCommunityPosts([]);
      }

      setRecentPrograms(localData?.recentPrograms || []);
    } finally {
      setLoading(false);
    }
  }, [uid, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Persist local cache
  useEffect(() => {
    try {
      localStorage.setItem(
        getLocalKey(uid),
        JSON.stringify({
          profile,
          submissions: submissions.slice(0, 100),
          projects,
          recentPrograms: recentPrograms.slice(0, 15),
          xpTransactions: xpTransactions.slice(0, 50),
          notifications: notifications.slice(0, 50),
          certificates,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [uid, profile, submissions, projects, recentPrograms, xpTransactions, notifications, certificates]);

  const updateProfile = async (updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    if (uid) {
      await setDoc(doc(db, 'codearena_profiles', uid), updates, { merge: true });
    }
  };

  const pushNotification = async ({ category, title, message }) => {
    const notif = {
      uid: uid || 'guest',
      category,
      title,
      message,
      read: false,
      createdAtMs: Date.now(),
      createdAt: new Date().toISOString(),
    };
    if (uid) {
      const ref = await addDoc(collection(db, 'codearena_notifications'), notif);
      setNotifications((prev) => [{ id: ref.id, ...notif }, ...prev]);
    } else {
      setNotifications((prev) => [{ id: `n-${Date.now()}`, ...notif }, ...prev]);
    }
  };

  const markNotificationRead = async (id, read = true) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read } : n)));
    if (uid && !id.startsWith('n-')) {
      await updateDoc(doc(db, 'codearena_notifications', id), { read });
    }
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (uid) {
      await Promise.all(
        notifications
          .filter((n) => !n.read && !n.id.startsWith('n-'))
          .map((n) => updateDoc(doc(db, 'codearena_notifications', n.id), { read: true }))
      );
    }
  };

  const deleteNotification = async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (uid && !id.startsWith('n-')) {
      await deleteDoc(doc(db, 'codearena_notifications', id));
    }
  };

  // Toggle bookmark
  const toggleBookmark = async (challengeId) => {
    const exists = profile.bookmarkedIds.includes(challengeId);
    const next = exists
      ? profile.bookmarkedIds.filter((id) => id !== challengeId)
      : [...profile.bookmarkedIds, challengeId];
    await updateProfile({ bookmarkedIds: next });
  };

  // Record a verified Judge0 submission and award Coding XP (anti-duplicate check)
  const recordSubmission = async ({
    problem,
    language,
    code,
    verdict,
    passed,
    passedCount,
    totalCount,
    time,
    memory,
    errorInfo,
    isDaily = false,
  }) => {
    const nowMs = Date.now();
    const todayStr = new Date().toISOString().split('T')[0];

    const subData = {
      uid: uid || 'guest',
      challengeId: problem.id,
      title: problem.title,
      topic: problem.topic || 'General',
      difficulty: problem.difficulty || 'Easy',
      language,
      code,
      verdict,
      passed,
      passedCount,
      totalCount,
      time: time || null,
      memory: memory || null,
      errorInfo: errorInfo || '',
      createdAtMs: nowMs,
      createdAt: new Date().toISOString(),
    };

    let subId = `sub-${nowMs}`;
    if (uid) {
      const ref = await addDoc(collection(db, 'codearena_submissions'), subData);
      subId = ref.id;
    }
    setSubmissions((prev) => [{ id: subId, ...subData }, ...prev]);

    // Award Coding XP only if passed and not previously solved (verified via deterministic transaction doc ID)
    if (passed) {
      const alreadySolved = profile.solvedIds.includes(problem.id);
      let xpEarned = 0;
      const newTransactions = [];

      if (!alreadySolved) {
        const baseXp = DIFFICULTY_XP[problem.difficulty] || 20;
        xpEarned += baseXp;
        const txId = uid ? `${uid}_solve_${problem.id}` : `tx-${nowMs}`;
        const tx = {
          uid: uid || 'guest',
          type: 'challenge_solve',
          referenceId: problem.id,
          description: `Solved "${problem.title}" (${problem.difficulty})`,
          amount: baseXp,
          createdAtMs: nowMs,
          createdAt: new Date().toISOString(),
        };
        if (uid) {
          const txRef = doc(db, 'codearena_xp_transactions', txId);
          const existingTx = await getDoc(txRef);
          if (!existingTx.exists()) {
            await setDoc(txRef, tx);
            newTransactions.push({ id: txId, ...tx });
          } else {
            xpEarned -= baseXp;
          }
        } else {
          newTransactions.push({ id: txId, ...tx });
        }
      }

      if (isDaily && !profile.dailyCompletedDates.includes(todayStr)) {
        const dailyBonus = 30;
        xpEarned += dailyBonus;
        const dTxId = uid ? `${uid}_daily_${todayStr}` : `tx-d-${nowMs}`;
        const dTx = {
          uid: uid || 'guest',
          type: 'daily_challenge',
          referenceId: todayStr,
          description: `Daily Challenge Bonus (${todayStr})`,
          amount: dailyBonus,
          createdAtMs: nowMs + 1,
          createdAt: new Date().toISOString(),
        };
        if (uid) {
          const dRef = doc(db, 'codearena_xp_transactions', dTxId);
          const existingD = await getDoc(dRef);
          if (!existingD.exists()) {
            await setDoc(dRef, dTx);
            newTransactions.push({ id: dTxId, ...dTx });
          } else {
            xpEarned -= dailyBonus;
          }
        } else {
          newTransactions.push({ id: dTxId, ...dTx });
        }
      }

      // Streak calculation
      let nextStreak = profile.codingStreak || 0;
      if (profile.lastSolvedDate !== todayStr) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        nextStreak = profile.lastSolvedDate === yesterday ? nextStreak + 1 : 1;
      }

      const nextSolved = alreadySolved ? profile.solvedIds : [...profile.solvedIds, problem.id];
      const nextDailyDates =
        isDaily && !profile.dailyCompletedDates.includes(todayStr)
          ? [...profile.dailyCompletedDates, todayStr]
          : profile.dailyCompletedDates;

      await updateProfile({
        codingXp: (profile.codingXp || 0) + xpEarned,
        codingStreak: nextStreak,
        lastSolvedDate: todayStr,
        solvedIds: nextSolved,
        dailyCompletedDates: nextDailyDates,
      });

      if (newTransactions.length > 0) {
        setXpTransactions((prev) => [...newTransactions, ...prev]);
        await pushNotification({
          category: 'xp',
          title: `+${xpEarned} Coding XP Earned`,
          message: `Verified solution for "${problem.title}".`,
        });
      }
    }
  };

  // Track recently opened program
  const trackRecentProgram = (item) => {
    setRecentPrograms((prev) => {
      const filtered = prev.filter((p) => p.id !== item.id);
      return [{ ...item, openedAt: new Date().toISOString() }, ...filtered].slice(0, 12);
    });
  };

  // Project CRUD
  const createProject = async (projectData) => {
    const now = new Date().toISOString();
    const proj = {
      ownerId: uid || 'guest',
      ownerName: profile.displayName || profile.username,
      memberIds: [uid || 'guest'],
      collaborators: [],
      title: projectData.title || 'Untitled Project',
      description: projectData.description || '',
      language: projectData.language || 'Python',
      isPrivate: projectData.isPrivate !== undefined ? projectData.isPrivate : true,
      files: projectData.files || [
        {
          id: `file-${Date.now()}`,
          name: 'main.py',
          folder: '',
          language: projectData.language || 'Python',
          content: '# Start coding here\nprint("Hello, CodeArena!")\n',
        },
      ],
      folders: projectData.folders || [],
      comments: [],
      activity: [{ text: 'Project created', at: now, by: profile.displayName }],
      createdAt: now,
      updatedAt: now,
    };

    if (uid) {
      const ref = await addDoc(collection(db, 'codearena_projects'), proj);
      const created = { id: ref.id, ...proj };
      setProjects((prev) => [created, ...prev]);
      return created;
    }
    const created = { id: `proj-${Date.now()}`, ...proj };
    setProjects((prev) => [created, ...prev]);
    return created;
  };

  const updateProject = async (projectId, updates) => {
    const nextUpdates = { ...updates, updatedAt: new Date().toISOString() };
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, ...nextUpdates } : p)));
    if (uid && !projectId.startsWith('proj-')) {
      await updateDoc(doc(db, 'codearena_projects', projectId), nextUpdates);
    }
  };

  const deleteProject = async (projectId) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (uid && !projectId.startsWith('proj-')) {
      await deleteDoc(doc(db, 'codearena_projects', projectId));
    }
  };

  // Derived analytics from real submissions & solved problems
  const stats = useMemo(() => {
    const totalSubmissions = submissions.length;
    const acceptedSubmissions = submissions.filter((s) => s.passed).length;
    const acceptanceRate =
      totalSubmissions > 0 ? Math.round((acceptedSubmissions / totalSubmissions) * 100) : 0;

    const allProblems = [
      ...PROBLEMS_LIBRARY,
      ...communityChallenges.filter((c) => c.status === 'approved'),
    ];
    const solvedSet = new Set(profile.solvedIds || []);
    const solvedByDiff = { Easy: 0, Medium: 0, Hard: 0 };
    for (const p of allProblems) {
      if (solvedSet.has(p.id) && solvedByDiff[p.difficulty] !== undefined) {
        solvedByDiff[p.difficulty]++;
      }
    }

    const levelInfo = getCodingLevel(profile.codingXp || 0);
    const unreadNotifications = notifications.filter((n) => !n.read).length;

    return {
      totalSubmissions,
      acceptedSubmissions,
      acceptanceRate,
      solvedCount: solvedSet.size,
      solvedByDiff,
      levelInfo,
      unreadNotifications,
      allProblems,
    };
  }, [submissions, profile.solvedIds, profile.codingXp, notifications, communityChallenges]);

  return (
    <CodeArenaContext.Provider
      value={{
        loading,
        userRole,
        profile,
        updateProfile,
        submissions,
        recordSubmission,
        projects,
        createProject,
        updateProject,
        deleteProject,
        recentPrograms,
        trackRecentProgram,
        xpTransactions,
        notifications,
        pushNotification,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        communityChallenges,
        setCommunityChallenges,
        communityPosts,
        setCommunityPosts,
        leaderboard,
        certificates,
        setCertificates,
        toggleBookmark,
        stats,
        reloadData: loadData,
      }}
    >
      {children}
    </CodeArenaContext.Provider>
  );
}

export function useCodeArena() {
  const ctx = useContext(CodeArenaContext);
  if (!ctx) throw new Error('useCodeArena must be used inside CodeArenaProvider');
  return ctx;
}
