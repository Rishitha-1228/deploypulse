import { useState } from 'react';
import { api } from './api.js';
import Dashboard from './Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api(`/auth/${mode}`, 'POST', Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    } catch (err) { setError(err.message); }
  }

  function logout() {
    localStorage.clear();
    setUser(null);
  }

  if (user) return <Dashboard user={user} onLogout={logout} />;
  return (
    <main className="auth">
      <h1>DeployPulse</h1>
      <p>Find out when your app breaks, and which deployment to check first.</p>
      <form onSubmit={submit}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password (8+ characters)" minLength="8" required />
        <button>{mode === 'login' ? 'Log in' : 'Sign up'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Create an account' : 'I already have an account'}
      </button>
    </main>
  );
}
