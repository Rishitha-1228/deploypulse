import './landing.css';
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Dashboard from './Dashboard.jsx';
import Status from './Status.jsx';
import DarkToggle from './DarkToggle.jsx';
import Landing from './Landing.jsx';
import DashSkin from './DashSkin.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [page, setPage] = useState(location.hash);

  useEffect(() => {
    const onHash = () => setPage(location.hash);
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  let content;
  if (page === '#status') content = <Status />;
  else if (user) content = <DashSkin><Dashboard user={user} onLogout={logout} /></DashSkin>;
  else content = <Landing mode={mode} setMode={setMode} error={error} submit={submit} />;

  return (
    <>
      <DarkToggle />
      {content}
    </>
  );
}
