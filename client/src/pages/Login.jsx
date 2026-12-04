import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!EMAIL_RE.test(email)) return setEmailErr('Enter a valid email address');
    setBusy(true);
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname || '/tasks', { replace: true });
    } catch (err) {
      setError(err.response?.status === 401 ? 'Invalid email or password' : 'Could not reach the server');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <h1>PulseWorks AI</h1>
      {error && <div className="error-banner" role="alert">{error}</div>}

      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        placeholder="name@college.edu"
        value={email}
        onChange={(e) => { setEmail(e.target.value); setEmailErr(''); }}
        onBlur={() => email && !EMAIL_RE.test(email) && setEmailErr('Enter a valid email address')}
        className={emailErr ? 'invalid' : ''}
      />
      {emailErr && <p className="field-error">{emailErr}</p>}

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button className="btn primary block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <p className="auth-link">
        New here? <Link to="/signup">Create a workspace</Link>
      </p>
    </form>
  );
}
