import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { applyTheme, getTheme } from '../theme';

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(getTheme());

  const choose = (t) => {
    applyTheme(t);
    setTheme(t);
  };

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <div className="page-head"><h2>Settings</h2></div>
      <div className="settings-grid">
        <div className="panel">
          <h4>Profile</h4>
          <div className="kv"><span>Name</span><div>{user.name}</div></div>
          <div className="kv"><span>Email</span><div>{user.email}</div></div>
          <div className="kv"><span>Role</span><div><span className="role-tag">{user.role}</span></div></div>
        </div>

        <div className="panel">
          <h4>Appearance</h4>
          <div className="theme-options">
            <button className={`theme-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => choose('light')}>Light</button>
            <button className={`theme-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => choose('dark')}>Dark</button>
          </div>
        </div>

        <div className="panel">
          <h4>Session</h4>
          <p className="muted" style={{ marginTop: 0 }}>Log out of PulseWorks on this device.</p>
          <button className="btn danger" onClick={onLogout}>Log out</button>
        </div>
      </div>
    </div>
  );
}