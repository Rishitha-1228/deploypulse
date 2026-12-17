import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const time = (d) => new Date(d).toLocaleString();
const minutes = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 60000));

// one bar per check: height is response time, colour is pass or fail
function Heartbeat({ beats }) {
  const max = Math.max(...beats.map((b) => b.ms), 1);
  return (
    <div className="beats" role="img" aria-label={`Last ${beats.length} checks, ${beats.filter((b) => !b.ok).length} failed`}>
      {beats.map((b, i) => (
        <i key={i} className={b.ok ? '' : 'fail'} style={{ height: b.ok ? `${25 + (b.ms / max) * 75}%` : '100%' }}
          title={`${b.ok ? 'Passed' : 'Failed'}, ${b.ms} ms, ${time(b.at)}`} />
      ))}
    </div>
  );
}

export default function Dashboard({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const admin = user.role === 'admin';

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const load = useCallback(async () => {
    try { setData(await api('/dashboard')); setError(''); }
    catch (err) { err.status === 401 ? onLogout() : setError(err.message); }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, [load]);

  async function send(e, path, method) {
    e.preventDefault();
    const form = e.target;
    try {
      await api(path, method, method === 'POST' ? Object.fromEntries(new FormData(form)) : undefined);
      form.reset?.();
      await load();
    } catch (err) { setError(err.message); }
  }

  const services = data?.services ?? [];
  const count = (status) => services.filter((s) => s.status === status).length;
  const open = data?.incidents.filter((i) => !i.resolvedAt).length ?? 0;
  const shown = services.filter((s) => (filter === 'all' || s.status === filter) && s.name.toLowerCase().includes(search.toLowerCase()));
  const headline = !data ? 'Checking your services' : !services.length ? 'Add your first service'
    : count('down') ? `${count('down')} of ${services.length} services down`
    : count('up') === services.length ? 'All services are up' : 'Waiting for check results';

  return (
    <main>
      <header className={`hero ${count('down') ? 'alert' : ''}`}>
        <nav>
          <b>DeployPulse</b>
          <span>{user.email} ({user.role})</span>
          <button onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
          <button onClick={onLogout}>Log out</button>
        </nav>
        <h1>{headline}</h1>
        <p>{services.length} monitored, {count('up')} up, {open} open {open === 1 ? 'incident' : 'incidents'}</p>
      </header>

      {error && <p className="error">{error}</p>}
      {admin && (
        <form className="row panel" onSubmit={(e) => send(e, '/services', 'POST')}>
          <input name="name" placeholder="Service name" required />
          <input name="url" type="url" placeholder="https://example.com" required />
          <button>Add service</button>
        </form>
      )}

      <div className="row tools">
        {['all', 'up', 'down'].map((f) => (
          <button key={f} className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {{ all: 'All', up: 'Up', down: 'Down' }[f]} ({f === 'all' ? services.length : count(f)})
          </button>
        ))}
        <input type="search" placeholder="Search services" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="chip" onClick={load}>Refresh</button>
      </div>

      {data && services.length > 0 && !shown.length && <p>No services match. Try another filter or search.</p>}
      <div className="grid">
        {shown.map((s) => (
          <section key={s._id} className={`card ${s.status}`}>
            <div className="title"><h2>{s.name}</h2><span className="badge">{s.status}</span></div>
            <a href={s.url} target="_blank" rel="noreferrer">{s.url}</a>
            <div className="stats">
              <p><strong>{s.uptime === null ? 'No data' : `${s.uptime.toFixed(1)}%`}</strong>uptime</p>
              <p><strong>{s.beats.at(-1)?.ms ?? 0} ms</strong>latest response</p>
            </div>
            <Heartbeat beats={s.beats} />
            {s.deployments.length > 0 && (
              <ul>{s.deployments.map((d) => <li key={d._id}><b>{d.version}</b><span>{time(d.at)}</span></li>)}</ul>
            )}
            {admin && (
              <form className="row" onSubmit={(e) => send(e, `/services/${s._id}/deployments`, 'POST')}>
                <input name="version" placeholder="Version, e.g. v1.2.0" required />
                <button>Log deployment</button>
                <button type="button" className="danger" onClick={(e) => window.confirm(`Delete ${s.name}?`) && send(e, `/services/${s._id}`, 'DELETE')}>Delete service</button>
              </form>
            )}
          </section>
        ))}
      </div>

      <h2>Incidents</h2>
      {data?.incidents.length === 0 && <p>No incidents recorded.</p>}
      {data?.incidents.map((i) => (
        <article key={i._id} className={i.resolvedAt ? 'fixed' : 'live'}>
          <strong>{i.service?.name}</strong> went down {time(i.startedAt)}.{' '}
          {i.resolvedAt ? `Recovered after ${minutes(i.startedAt, i.resolvedAt)} min.` : 'Still down.'}
          <p className="suspect">
            {i.suspects.length
              ? `Check first: ${i.suspects.map((d) => `${d.version} by ${d.by} at ${time(d.at)}`).join('; ')}`
              : 'No deployment in the 30 minutes before this.'}
          </p>
        </article>
      ))}
    </main>
  );
}
