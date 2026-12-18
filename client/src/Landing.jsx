import './landing-pro.css';
import { useEffect, useRef } from 'react';

// a fixed pattern for the sample "30 days" strip: g = good, w = slow day, b = bad day
const DAYS = 'gggggggwgggggggggbgggggggwggggg'.split('');
const HEIGHTS = [38, 62, 48, 80, 55, 92, 70, 46, 84, 60, 98, 66, 52, 88, 74, 44, 90, 58, 72, 50, 82, 64, 96, 54];

function Logo() {
  return (
    <a className="lp-logo" href="#">
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
        <path d="M2 12h5l2-6 4 12 3-9 2 3h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      DeployPulse
    </a>
  );
}

function Background() {
  const line = 'M0 700 C 120 660, 200 720, 320 650 S 520 560, 640 610 S 860 700, 980 600 S 1200 470, 1320 520 S 1400 560, 1440 540';
  const line2 = 'M0 780 C 160 740, 260 800, 400 750 S 640 690, 780 730 S 1040 790, 1180 700 S 1380 650, 1440 670';
  return (
    <div className="lp-bg" aria-hidden="true">
      <div className="lp-blob b1 lp-layer" style={{ '--d': 40 }} />
      <div className="lp-blob b2 lp-layer" style={{ '--d': -34 }} />
      <svg className="lp-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="lp-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="var(--lp-gridline)" strokeWidth="1" />
          </pattern>
          <radialGradient id="lp-fade" cx="50%" cy="40%" r="70%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="lp-mask"><rect width="1440" height="900" fill="url(#lp-fade)" /></mask>
          <linearGradient id="lp-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--lp-accent)" stopOpacity="0.18" />
            <stop offset="1" stopColor="var(--lp-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#lp-grid)" mask="url(#lp-mask)" />
      </svg>
      <svg className="lp-svg lp-layer" style={{ '--d': 14 }} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <path d={`${line} L1440 900 L0 900 Z`} fill="url(#lp-area)" />
        <path className="draw" d={line} fill="none" stroke="var(--lp-accent)" strokeOpacity="0.45" strokeWidth="2.5" />
        <path className="draw d2" d={line2} fill="none" stroke="var(--lp-cyan)" strokeOpacity="0.45" strokeWidth="2" />
        {[[320, 650], [640, 610], [980, 600], [1320, 520]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5" fill="var(--lp-accent)" fillOpacity="0.55" />
        ))}
      </svg>
      <svg className="lp-svg lp-layer" style={{ '--d': 26 }} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {HEIGHTS.map((h, i) => (
          <rect key={i} x={1000 + i * 17} y={250 - h} width="9" height={h} rx="4.5" fill="var(--lp-cyan)" fillOpacity="0.16" />
        ))}
      </svg>
    </div>
  );
}

export default function Landing({ mode, setMode, error, submit }) {
  const root = useRef(null);

  // mouse movement: moves the background layers, the soft glow, and tilts the cards in 3D
  useEffect(() => {
    const el = root.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;

    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        el.style.setProperty('--px', x);
        el.style.setProperty('--py', y);
        el.style.setProperty('--mx', ((x / r.width) - 0.5) * 2);
        el.style.setProperty('--my', ((y / r.height) - 0.5) * 2);
      });
    };
    const onLeave = () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    const cleanups = [...el.querySelectorAll('[data-tilt]')].map((card) => {
      const max = Number(card.dataset.tilt) || 8;
      const move = (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = 'transform 0.08s linear';
        card.style.transform = `perspective(1000px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max * 1.2).toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
        card.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      };
      const leave = () => { card.style.transition = 'transform 0.5s ease'; card.style.transform = ''; };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', leave);
      return () => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); };
    });

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      cleanups.forEach((c) => c());
    };
  }, []);

  return (
    <div className="lp" ref={root}>
      <Background />
      <div className="lp-glow" aria-hidden="true" />

      <header className="lp-nav">
        <Logo />
        <nav><a href="#status">Public status page</a></nav>
      </header>

      <main className="lp-wrap">
        <section className="lp-card lp-hero" data-tilt="5">
          <span className="lp-badge"><i /> Live monitoring</span>
          <h1>When your app breaks, know which deployment to check first.</h1>
          <p className="lp-sub">DeployPulse watches your services every minute, opens an incident after three failures, and lists the deployments that went out just before it.</p>
          <form className="lp-form" onSubmit={submit}>
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password (8+ characters)" minLength="8" required />
            <button>{mode === 'login' ? 'Log in' : 'Create account'}</button>
          </form>
          {error && <p className="lp-error">{error}</p>}
          <p className="lp-small">
            <button type="button" className="lp-linkbtn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
            </button>
          </p>
        </section>

        <div className="lp-stage">
          <div className="lp-layer lp-chip c1" style={{ '--d': 22 }}>
            <div className="float"><span className="dot up" /> api.shop.com <b>99.98% up</b></div>
          </div>

          <aside className="lp-card lp-timeline" data-tilt="9">
            <p className="lp-tag">Example incident</p>
            <svg viewBox="0 0 360 120" role="img" aria-label="Deployment at 17:02, outage at 17:08">
              <rect x="10" y="64" width="190" height="14" rx="7" className="t-up" />
              <rect x="200" y="64" width="150" height="14" rx="7" className="t-down" />
              <line x1="150" x2="150" y1="30" y2="64" className="t-pin" />
              <circle cx="150" cy="28" r="7" className="t-dot" />
              <text x="150" y="14" textAnchor="middle">Deploy v2.4.1, 17:02</text>
              <text x="200" y="104" textAnchor="middle">Down, 17:08</text>
            </svg>
            <p>Checkout went down at 17:08. <strong>Check first: v2.4.1</strong>, deployed 6 minutes earlier.</p>
          </aside>

          <div className="lp-layer lp-chip c2" style={{ '--d': -26 }}>
            <div className="float f2"><span className="dot down" /> Incident opened <b>3 failed checks</b></div>
          </div>

          <div className="lp-layer lp-chip c3" style={{ '--d': 30 }}>
            <div className="float f3">
              <div className="c3-head">Checkout API <b>30 days</b></div>
              <div className="mini-bars">{DAYS.map((d, i) => <span key={i} className={d} />)}</div>
            </div>
          </div>
        </div>

        <ul className="lp-points">
          <li className="lp-card" data-tilt="10"><span className="ico">🔎</span><b>Suspect deployments</b>Each incident lists releases from the 30 minutes before it.</li>
          <li className="lp-card" data-tilt="10"><span className="ico">📈</span><b>Uptime and speed</b>Charts of response time and uptime for every service.</li>
          <li className="lp-card" data-tilt="10"><span className="ico">🛡️</span><b>Roles and a public page</b>Admins edit, viewers watch, and customers see a status page.</li>
        </ul>
      </main>
    </div>
  );
}
