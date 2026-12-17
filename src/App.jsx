import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './auth/AuthContext';
import Layout from './components/Layout';
import Setup from './pages/Setup';
import Login from './pages/Login';
import Attendance from './pages/Attendance';
import Leave from './pages/Leave';
import Permission from './pages/Permission';
import Approvals from './pages/Approvals';
import Team from './pages/Team';
import Reports from './pages/Reports';
import Employees from './pages/Employees';
import SettingsPage from './pages/Settings';
import Profile from './pages/Profile';

const MGR = ['MANAGER', 'HR', 'ADMIN'];
const OWNER = ['HR', 'ADMIN'];

function Guard({ roles, children }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword && loc.pathname !== '/profile') return <Navigate to="/profile" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { status } = useAuth();
  if (!status) return <Box sx={{ display: 'grid', placeItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  // First run: CEO / MD registers the company
  if (!status.initialized) return <Routes><Route path="*" element={<Setup />} /></Routes>;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/setup" element={<Navigate to="/login" replace />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route index element={<Attendance />} />
        <Route path="profile" element={<Profile />} />
        <Route path="leave" element={<Guard roles={['EMPLOYEE', 'MANAGER']}><Leave /></Guard>} />
        <Route path="permission" element={<Guard roles={['EMPLOYEE', 'MANAGER']}><Permission /></Guard>} />
        <Route path="approvals" element={<Guard roles={MGR}><Approvals /></Guard>} />
        <Route path="team" element={<Guard roles={MGR}><Team /></Guard>} />
        <Route path="reports" element={<Guard roles={MGR}><Reports /></Guard>} />
        <Route path="employees" element={<Guard roles={OWNER}><Employees /></Guard>} />
        <Route path="settings" element={<Guard roles={OWNER}><SettingsPage /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
