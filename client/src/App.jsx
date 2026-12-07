import { Navigate, Route, Routes } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from './AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import RequestAccess from './pages/RequestAccess';
import ChangePassword from './pages/ChangePassword';
import AdminClients from './pages/AdminClients';
import AdminClientDetail from './pages/AdminClientDetail';
import AdminMessages from './pages/AdminMessages';
import AdminRequests from './pages/AdminRequests';
import ClientHome from './pages/ClientHome';

function Guard({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Box display="grid" height="100vh" sx={{ placeItems: 'center' }}><CircularProgress /></Box>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? (user.role === 'admin' ? '/admin/clients' : '/portal') : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/request-access" element={<RequestAccess />} />
      <Route path="/change-password" element={<ChangePassword />} />
      <Route path="/admin/clients" element={<Guard role="admin"><AdminClients /></Guard>} />
      <Route path="/admin/clients/:id" element={<Guard role="admin"><AdminClientDetail /></Guard>} />
      <Route path="/admin/requests" element={<Guard role="admin"><AdminRequests /></Guard>} />
      <Route path="/admin/messages" element={<Guard role="admin"><AdminMessages /></Guard>} />
      <Route path="/portal" element={<Guard role="client"><ClientHome /></Guard>} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
