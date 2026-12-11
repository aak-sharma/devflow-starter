import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from './UI';
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loader label="Preparing your workspace" />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
