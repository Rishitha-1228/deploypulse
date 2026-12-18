const HEIGHTS = [38, 62, 48, 80, 55, 92, 70, 46, 84, 60, 98, 66, 52, 88, 74, 44, 90, 58, 72, 50, 82, 64, 96, 54];

export default function Backdrop() {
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

