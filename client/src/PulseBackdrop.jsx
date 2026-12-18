// A classic chart-recorder sheet: millimetre grid, drafting rulers, a pen trace that keeps scrolling,
// a crosshair that follows the cursor, and a small title block in the corner.
const W = 1200; // one full repeat of the trace, in px

function heartbeat(x0, amp) {
  const B = 0;
  return [
    `L${x0 + 70} ${B}`,
    `Q${x0 + 80} ${B - 9 * amp} ${x0 + 92} ${B}`,
    `L${x0 + 104} ${B + 9 * amp}`,
    `L${x0 + 117} ${B - 78 * amp}`,
    `L${x0 + 132} ${B + 26 * amp}`,
    `L${x0 + 144} ${B}`,
    `C${x0 + 170} ${B - 20 * amp} ${x0 + 196} ${B - 20 * amp} ${x0 + 218} ${B}`,
  ].join(' ');
}

function buildPulse(copies) {
  // five beats per repeat with different strengths, so it reads as a real recording
  const amps = [1, 0.62, 1.15, 0.8, 0.95];
  const step = W / amps.length;
  let d = 'M0 0';
  for (let c = 0; c < copies; c++) {
    amps.forEach((a, i) => {
      const x0 = c * W + i * step;
      d += ` ${heartbeat(x0, a)} L${x0 + step} 0`;
    });
  }
  return d;
}

function buildWave(copies) {
  let d = '';
  for (let x = 0; x <= W * copies; x += 20) {
    const y = 34 * Math.sin((2 * Math.PI * x) / W) + 12 * Math.sin((2 * Math.PI * x * 4) / W + 1);
    d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)} `;
  }
  return d;
}

const COPIES = 4;
const PULSE = buildPulse(COPIES);
const WAVE = buildWave(COPIES);

export default function PulseBackdrop() {
  return (
    <div className="pv" aria-hidden="true">
      <div className="pv-grid" />
      <div className="pv-ruler pv-ruler-y" />
      <div className="pv-ruler pv-ruler-x" />

      <div className="pv-tracks">
        <svg className="pv-trace pv-wave" width={W * COPIES} height="120" viewBox={`0 -60 ${W * COPIES} 120`}>
          <path d={WAVE} fill="none" />
        </svg>
        <svg className="pv-trace pv-pulse" width={W * COPIES} height="180" viewBox={`0 -110 ${W * COPIES} 180`}>
          <path d={PULSE} fill="none" />
        </svg>
      </div>

      <div className="pv-hair pv-hair-x" />
      <div className="pv-hair pv-hair-y" />
      <div className="pv-needle pv-needle-x" />
      <div className="pv-needle pv-needle-y" />

      <i className="pv-mark m1" /><i className="pv-mark m2" /><i className="pv-mark m3" /><i className="pv-mark m4" />

      <div className="pv-title">
        <b>DeployPulse</b>
        <span>Service health record</span>
        <span>Sheet 1 of 1</span>
      </div>
    </div>
  );
}
