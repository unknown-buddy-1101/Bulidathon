import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StudySphere from './pages/StudySphere';
import SkillBridge from './pages/SkillBridge';
import CodeArenaShell from './pages/codearena/CodeArenaShell';
import CodeArenaOverview from './pages/codearena/CodeArenaOverview';
import CodeArenaWorkspace from './pages/codearena/CodeArenaWorkspace';
import CodeArenaChallenges from './pages/codearena/CodeArenaChallenges';
import CodeArenaSubmissions from './pages/codearena/CodeArenaSubmissions';
import CodeArenaPaths from './pages/codearena/CodeArenaPaths';
import CodeArenaDaily from './pages/codearena/CodeArenaDaily';
import CodeArenaProjects from './pages/codearena/CodeArenaProjects';
import CodeArenaCommunity from './pages/codearena/CodeArenaCommunity';
import CodeArenaAnalytics from './pages/codearena/CodeArenaAnalytics';
import CodeArenaLeaderboard from './pages/codearena/CodeArenaLeaderboard';
import CodeArenaAI from './pages/codearena/CodeArenaAI';
import CodeArenaProfile from './pages/codearena/CodeArenaProfile';
import CodeArenaCertificates from './pages/codearena/CodeArenaCertificates';
import CodeArenaNotifications from './pages/codearena/CodeArenaNotifications';
import CodeArenaAdmin from './pages/codearena/CodeArenaAdmin';
import GrowthEngine from './pages/GrowthEngine';
import ProjectHub from './pages/ProjectHub';
import Achievements from './pages/Achievements';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import AdminDashboard from './pages/AdminDashboard';

function AdminRoute({ children }) {
  const { role } = useAuth();
  if (role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/signin" element={<AuthPage mode="signin" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="study" element={<StudySphere />} />
              <Route path="skillbridge" element={<SkillBridge />} />
              <Route path="codearena" element={<CodeArenaShell />}>
                <Route index element={<CodeArenaOverview />} />
                <Route path="editor" element={<CodeArenaWorkspace />} />
                <Route path="challenges" element={<CodeArenaChallenges />} />
                <Route path="submissions" element={<CodeArenaSubmissions />} />
                <Route path="paths" element={<CodeArenaPaths />} />
                <Route path="daily" element={<CodeArenaDaily />} />
                <Route path="projects" element={<CodeArenaProjects />} />
                <Route path="community" element={<CodeArenaCommunity />} />
                <Route path="analytics" element={<CodeArenaAnalytics />} />
                <Route path="leaderboard" element={<CodeArenaLeaderboard />} />
                <Route path="ai" element={<CodeArenaAI />} />
                <Route path="profile" element={<CodeArenaProfile />} />
                <Route path="certificates" element={<CodeArenaCertificates />} />
                <Route path="notifications" element={<CodeArenaNotifications />} />
                <Route path="admin" element={<CodeArenaAdmin />} />
              </Route>
              <Route path="growth" element={<GrowthEngine />} />
              <Route path="projects" element={<ProjectHub />} />
              <Route path="achievements" element={<Achievements />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              <Route
                path="admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
