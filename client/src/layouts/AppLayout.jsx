import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/tasks?q=${encodeURIComponent(q)}`);
  };

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <SystemBanner />
      <header className="navbar">
        <span className="brand">PulseWorks</span>
        <form onSubmit={onSearch} className="search-form">
          <input
            className="search"
            placeholder="Search"
            aria-label="Search tasks"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>
        <div className="avatar-wrap">
          <button className="avatar" onClick={() => setMenu((m) => !m)} aria-label="User menu">
            {user.name?.[0]?.toUpperCase() || 'U'}
          </button>
          {menu && (
            <div className="menu">
              <div className="menu-info">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
                <span className="role-tag">{user.role}</span>
              </div>
              <button className="menu-item" onClick={onLogout}>Log out</button>
            </div>
          )}
        </div>
      </header>

      <div className="app-body">
        <nav className="sidebar">
          <NavLink to="/tasks">Tasks</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/settings">Settings</NavLink>
          {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
