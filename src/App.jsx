import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Mfa from '@/pages/Mfa';
import Home from '@/pages/Home';
import Dashboard from '@/pages/Dashboard';
import Activity from '@/pages/Activity';
import Messages from '@/pages/Messages';
import SettingsPage from '@/pages/Settings';
import AdminStats from '@/pages/AdminStats';
import AdminPlayer from '@/pages/AdminPlayer';
import AdminActivity from '@/pages/AdminActivity';
import AdminBackup from '@/pages/AdminBackup';
import AdminDatabase from '@/pages/AdminDatabase';
import Project from '@/pages/Project';
import Shop from '@/pages/Shop';
import Leaderboard from '@/pages/Leaderboard';
import RootHome from '@/components/player/RootHome';
import PlayerLayout from '@/components/player/PlayerLayout';
import { PlayerProvider } from '@/lib/PlayerContext';

const AuthenticatedApp = () => {
  const { isLoadingAuth, authError, navigateToLogin } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#efe0c8]">
        <div className="w-8 h-8 border-4 border-[#3a2a24]/15 border-t-[#e85d4c] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError?.type === 'auth_required') {
    navigateToLogin();
    return null;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route path="/" element={<RootHome />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route
          path="/play"
          element={
            <PlayerProvider>
              <Home />
            </PlayerProvider>
          }
        />
        <Route element={<PlayerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminStats />} />
          <Route path="/admin/activity" element={<AdminActivity />} />
          <Route path="/admin/database" element={<AdminDatabase />} />
          <Route path="/admin/backup" element={<AdminBackup />} />
          <Route path="/project" element={<Project />} />
          <Route path="/admin/player/:id" element={<AdminPlayer />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
