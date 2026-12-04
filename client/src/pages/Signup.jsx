import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Name is required');
    if (!EMAIL_RE.test(form.email)) return setError('Enter a valid email address');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/tasks', { replace: true });
    } catch (err) {
      setError(errMsg(err, 'Could not create account'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <h1>Create a workspace</h1>
      {error && <div className="error-banner" role="alert">{error}</div>}

      <label htmlFor="name">Name</label>
      <input id="name" value={form.name} onChange={set('name')} placeholder="Your name" />

      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={form.email} onChange={set('email')} placeholder="name@college.edu" />

      <label htmlFor="password">Password</label>
      <input id="password" type="password" value={form.password} onChange={set('password')} placeholder="At least 6 characters" />

      <button className="btn primary block" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      <p className="auth-link">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
