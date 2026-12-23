Project Analysis: DevSphere – The Student Growth Ecosystem

Architecture & Stack

Built with React 19 (react, react-dom) and React Router v7 (react-router-dom) on Vite 8 (package.json, vite.config.js).
Styled with Tailwind CSS v4 (@tailwindcss/vite) and Lucide React icons.
Uses Oxlint (npm run lint) for linting.

Backend & Data

Firebase (src/firebase.js) provides Authentication (getAuth), Cloud Firestore (getFirestore), and Analytics (getAnalytics).
State Management is handled via React Context in src/context/AuthContext.jsx (user auth and role for admin gating) and src/context/AppContext.jsx.
Utilities: src/utils/judge0.js for code execution and src/utils/notesDb.js for notes persistence.

Routing & Pages (src/App.jsx)

Auth: /signin and /signup (AuthPage).
Core Workspace (wrapped in Layout):
/ — Dashboard
/study — StudySphere
/skillbridge — SkillBridge
/codearena — CodeArena (with @monaco-editor/react and src/data/problemsLibrary.js)
/growth — GrowthEngine (with recharts visualizations)
/projects — ProjectHub
/achievements — Achievements
/profile & /settings — Profile & Settings (with src/data/themes.js and BrightnessMenu.jsx)
/admin — AdminDashboard (protected by AdminRoute checking role === 'admin').
