import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const time = (d) => new Date(d).toLocaleString();

function Chart({ times }) {
  const max = Math.max(...times, 1);
  const points = times.map((t, i) => `${(i / Math.max(times.length - 1, 1)) * 300},${55 - (t / max) * 50}`).join(' ');
  return (
    <figure>
      <svg viewBox="0 0 300 60" role="img" aria-label="Response times"><polyline points={points} /></svg>
      <figcaption>Latest {times.at(-1) ?? 0} ms, slowest {max} ms</figcaption>
    </figure>
  );
}

export default function Dashboard({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const admin = user.role === 'admin';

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

  return (
    <main>
      <header>
        <h1>DeployPulse</h1>
        <span>{user.email} ({user.role})</span>
        <button onClick={onLogout}>Log out</button>
      </header>
      {error && <p className="error">{error}</p>}
      {admin && (
        <form className="row" onSubmit={(e) => send(e, '/services', 'POST')}>
          <input name="name" placeholder="Service name" required />
          <input name="url" type="url" placeholder="https://example.com" required />
          <button>Add service</button>
        </form>
      )}
      {!data && <p>Loading…</p>}
      {data?.services.length === 0 && <p>No services yet. An admin can add one.</p>}
      {data?.services.map((s) => (
        <section key={s._id} className={s.status}>
          <h2>{s.name}: {s.status}</h2>
          <p>{s.url}<br />Uptime: {s.uptime === null ? 'no data' : `${s.uptime.toFixed(1)}%`}</p>
          <Chart times={s.times} />
          {admin && (
            <form className="row" onSubmit={(e) => send(e, `/services/${s._id}/deployments`, 'POST')}>
              <input name="version" placeholder="Version, e.g. v1.2.0" required />
              <button>Log deployment</button>
              <button type="button" className="link" onClick={(e) => window.confirm(`Delete ${s.name}?`) && send(e, `/services/${s._id}`, 'DELETE')}>Delete service</button>
            </form>
          )}
        </section>
      ))}
      <h2>Incidents</h2>
      {data?.incidents.length === 0 && <p>No incidents recorded.</p>}
      {data?.incidents.map((i) => (
        <article key={i._id}>
          <strong>{i.service?.name}</strong> went down {time(i.startedAt)}.{' '}
          {i.resolvedAt ? `Recovered ${time(i.resolvedAt)}.` : 'Still down.'}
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
