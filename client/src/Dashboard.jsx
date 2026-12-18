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

// a time-based rule: the closer a deployment is to the first failure, the stronger the suspicion
const level = (gap) => (gap <= 5 ? 'High' : gap <= 15 ? 'Medium' : 'Low');

function Story({ incident: i, admin, onSave }) {
  const [copied, setCopied] = useState('');
  const d = i.suspects[0];
  const gap = d && minutes(d.at, i.startedAt);
  const steps = [
    d && ['deploy', `${d.version} deployed`, d.at],
    ['fail', 'First failed check', i.startedAt],
    i.resolvedAt ? ['ok', 'Recovered', i.resolvedAt] : ['wait', 'Still down', null],
  ].filter(Boolean);

  async function copy() {
    const report = [
      `Incident report: ${i.service?.name}`,
      ...steps.map(([, label, at]) => (at ? `${time(at)}: ${label}` : label)),
      d ? `Suspect: ${d.version} by ${d.by}, ${level(gap)} suspicion (about ${gap} min before the failure). Not proven.` : 'No deployment in the 30 minutes before.',
      i.note ? `Notes: ${i.note}` : 'Notes: none yet.',
    ].join('\n');
    try { await navigator.clipboard.writeText(report); setCopied('Report copied'); }
    catch { setCopied('Could not copy'); }
  }

  return (
    <article className={i.resolvedAt ? 'fixed' : 'live'}>
      <strong>{i.service?.name}</strong>{' '}
      {i.resolvedAt ? `was down for ${minutes(i.startedAt, i.resolvedAt)} min` : 'is down now'}
      <ol className="story">
        {steps.map(([kind, label, at]) => (
          <li key={kind} className={kind}><b>{label}</b><span>{at ? time(at) : 'Waiting for recovery'}</span></li>
        ))}
      </ol>
      <p className="suspect">
        {d ? `${level(gap)} suspicion: ${d.version} by ${d.by} went out about ${gap} min before the failure.`
          : 'No deployment in the 30 minutes before this.'}
      </p>
      {admin ? (
        <form className="row note" onSubmit={onSave}>
          <input name="note" defaultValue={i.note} maxLength="300" placeholder="What caused it and how was it fixed?" />
          <button>Save note</button>
        </form>
      ) : i.note && <p>Note: {i.note}</p>}
      {i.note && <p className="saved">Note saved</p>}
      <button className="chip" onClick={copy}>{copied || 'Copy incident report'}</button>
    </article>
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
      await api(path, method, method !== 'DELETE' ? Object.fromEntries(new FormData(form)) : undefined);
      if (method === 'POST') form.reset();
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
              <ul>{s.deployments.map((d) => {
                const suspected = data.incidents.some((i) => i.suspects.some((x) => x._id === d._id));
                const watching = Date.now() - new Date(d.at) < 30 * 60000;
                const [tone, verdict] = suspected ? ['bad', 'Suspect'] : watching ? ['watch', 'Watching'] : ['', 'No incident linked'];
                return <li key={d._id}><b>{d.version}</b><span>{time(d.at)}</span><em className={tone}>{verdict}</em></li>;
              })}</ul>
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
      {data?.incidents.map((i) => <Story key={i._id} incident={i} admin={admin} onSave={(e) => send(e, `/incidents/${i._id}`, 'PATCH')} />)}
    </main>
  );
}
