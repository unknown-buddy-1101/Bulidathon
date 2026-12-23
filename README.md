# DevSphere – The Student Growth Ecosystem

## Architecture & Stack

Built with React 19 (react, react-dom) and React Router v7 (react-router-dom) on Vite 8 (package.json, vite.config.js).

Styled with Tailwind CSS v4 (@tailwindcss/vite) and Lucide React icons.

Uses Oxlint (npm run lint) for linting.

## Backend & Data

Firebase (src/firebase.js) provides Authentication (getAuth), Cloud Firestore (getFirestore), and Analytics (getAnalytics).

State Management is handled via React Context in src/context/AuthContext.jsx (user auth and role for admin gating) and src/context/AppContext.jsx.

Utilities: src/utils/judge0.js for code execution and src/utils/notesDb.js for notes persistence.

## Routing & Pages (src/App.jsx)

Auth: /signin and /signup (AuthPage).

Core Workspace (wrapped in Layout):

- / — Dashboard
- /study — StudySphere
- /skillbridge — SkillBridge
- /codearena — CodeArena
- /growth — GrowthEngine
- /projects — ProjectHub
- /achievements — Achievements
- /profile & /settings — Profile & Settings
- /admin — AdminDashboard (protected by AdminRoute)

A full-featured student learning, coding, and career-growth platform built with **React 19**, **Vite 8**, **Tailwind CSS v4**, and **Firebase**.

---

## Tech Stack

- **Frontend:** React (`^19.3.1`), React Router (`^7.18.8`)
- **Build Tool:** Vite (`^8.4.5`) with `@vitejs/plugin-react`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Code Editor:** Monaco Editor (`@monaco-editor/react`)
- **Charts & Analytics:** Recharts (`^3.11.3`)
- **Icons:** Lucide React (`^1.96.0`)
- **Backend / Auth / Database:** Firebase (`firebase` — Auth, Firestore, Analytics)
- **Linting:** Oxlint (`oxlint`)

---

## Key Features & Modules

- **Dashboard (`/`)** — Central overview of student progress, activity, and quick navigation.
- **StudySphere (`/study`)** — Study workspace with notes management (`src/utils/notesDb.js`).
- **SkillBridge (`/skillbridge`)** — Skill-building tracks and learning resources.
- **CodeArena (`/codearena`)** — Interactive coding environment powered by Monaco Editor and Judge0 (`src/utils/judge0.js`), backed by a curated problem library (`src/data/problemsLibrary.js`).
- **GrowthEngine (`/growth`)** — Personal growth tracking and analytics visualizations.
- **ProjectHub (`/projects`)** — Showcase and manage student projects.
- **Achievements (`/achievements`)** — Milestones, badges, and accomplishment tracking.
- **Profile (`/profile`) & Settings (`/settings`)** — User profile management, theme customization (`src/data/themes.js`), and brightness controls (`src/components/BrightnessMenu.jsx`).
- **Authentication (`/signin`, `/signup`)** — Firebase Authentication with role-based access (`AuthContext.jsx`).
- **Admin Dashboard (`/admin`)** — Protected admin-only route (`AdminRoute`).
- **AI Chatbot (`src/components/Chatbot.jsx`)** — Built-in assistant accessible across the app.

---

## Project Structure

```text
├── index.html                  # App entry HTML (DevSphere)
├── package.json                # Dependencies & scripts
├── vite.config.js              # Vite + React + Tailwind v4 config
└── src/
    ├── App.jsx                 # Router & route definitions
    ├── main.jsx                # React DOM root
    ├── firebase.js             # Firebase app, Auth, Firestore & Analytics setup
    ├── components/             # Shared UI (Layout, Logo, Chatbot, BrightnessMenu)
    ├── context/                # AuthContext & AppContext
    ├── data/                   # problemsLibrary.js, seedData.js, themes.js
    ├── pages/                  # All route pages (Dashboard, CodeArena, StudySphere, etc.)
    └── utils/                  # judge0.js, notesDb.js
```

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

