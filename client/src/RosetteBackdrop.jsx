// Engraved guilloche rosettes (the interlaced line work on certificates and banknotes) behind the dashboard.
function rosette({ from, to, step, k, ampBase, ampGrow, phaseGrow }) {
  const paths = [];
  for (let b = from; b <= to; b += step) {
    const amp = ampBase + b * ampGrow;
    const ph = b * phaseGrow;
    let d = '';
    for (let i = 0; i <= 240; i++) {
      const t = (i / 240) * Math.PI * 2;
      const r = b + amp * Math.sin(k * t + ph);
      d += `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
    }
    paths.push(d + 'Z');
  }
  return paths;
}

const NAVY = rosette({ from: 40, to: 300, step: 7.5, k: 14, ampBase: 5, ampGrow: 0.07, phaseGrow: 0.045 });
const GOLD = rosette({ from: 30, to: 220, step: 8, k: 9, ampBase: 4, ampGrow: 0.09, phaseGrow: 0.06 });

export default function RosetteBackdrop() {
  return (
    <div className="rb" aria-hidden="true">
      <div className="rb-wash" />

      <div className="rb-layer rb-a" style={{ '--d': 26 }}>
        <svg viewBox="-320 -320 640 640" className="rb-spin rb-cw">
          <g className="rb-navy">{NAVY.map((d, i) => <path key={i} d={d} />)}</g>
        </svg>
      </div>

      <div className="rb-layer rb-b" style={{ '--d': -18 }}>
        <svg viewBox="-320 -320 640 640" className="rb-spin rb-ccw">
          <g className="rb-gold">{GOLD.map((d, i) => <path key={i} d={d} />)}</g>
        </svg>
      </div>

      <div className="rb-glow" />
      <div className="rb-frame" />
      <div className="rb-frame rb-frame-in" />
    </div>
  );
}
