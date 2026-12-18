import { useEffect, useState } from 'react';

function Bars({ bars }) {
  return (
    <div className="uptime-bars" aria-label="Uptime for the last 30 days">
      {bars.map((b) => (
        <span key={b.day}
          className={b.pct === null ? 'nodata' : b.pct >= 99 ? 'good' : b.pct >= 90 ? 'warn' : 'bad'}
          title={`${b.day}: ${b.pct === null ? 'no data' : b.pct.toFixed(1) + '%'}`} />
      ))}
    </div>
  );
}

export default function Status() {
  const [services, setServices] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => fetch('/api/public/status').then((r) => r.json())
      .then((d) => { setServices(d.services); setUpdatedAt(new Date(d.updatedAt)); setError(''); })
      .catch(() => setError('Cannot load status right now'));
    load();
    const timer = setInterval(load, 10000); // live: refreshes by itself every 10 seconds
    return () => clearInterval(timer);
  }, []);

  const down = services?.filter((s) => s.status === 'down').length;
  return (
    <main className="status-page">
      <a href="#">Back to DeployPulse</a>
      <h1>Service status</h1>
      {error && <p className="error">{error}</p>}
      {services && (
        <p className={`banner ${down ? 'down' : 'up'}`}>
          <span className="pulse" />
          {down ? `${down} service${down > 1 ? 's are' : ' is'} down` : 'All systems working'}
        </p>
      )}
      {updatedAt && <p className="small">Live. Last updated {updatedAt.toLocaleTimeString()}</p>}
      {services?.length === 0 && <p>No services are being monitored yet.</p>}
      {services?.map((s) => (
        <section key={s.name} className={s.status}>
          <h2>{s.name}: {s.status}</h2>
          <p>Uptime (30 days): {s.uptime === null ? 'no data' : `${s.uptime.toFixed(1)}%`}</p>
          <Bars bars={s.bars} />
          <p className="small bars-note"><span>30 days ago</span><span>Today</span></p>
        </section>
      ))}
    </main>
  );
}
