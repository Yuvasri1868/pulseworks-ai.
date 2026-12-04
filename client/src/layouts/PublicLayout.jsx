import { Navigate, Outlet } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/tasks" replace />;
  return (
    <div className="public-shell">
      <SystemBanner />
      <main className="public-main">
        <Outlet />
      </main>
    </div>
  );
}
