import './dash-skin.css';
import { useEffect, useRef } from 'react';
import NetworkBackdrop from './NetworkBackdrop.jsx';

const CARD = '[class*="card" i], [class*="incident" i], [class*="service" i], [class*="panel" i]';

// walk up from what the mouse is over and find the nearest card-sized box
function findCard(target, root) {
  for (let el = target; el && el !== root; el = el.parentElement) {
    if (!el.matches?.(CARD)) continue;
    const r = el.getBoundingClientRect();
    if (r.width >= 200 && r.width <= 560 && r.height >= 90 && r.height <= 520) return el;
  }
  return null;
}

// wraps the dashboard: animated 3D network background and a gentle 3D tilt on cards
export default function DashSkin({ children }) {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;

    let raf = 0;
    let current = null;
    const reset = (c) => { if (c) { c.style.transition = 'transform 0.4s ease'; c.style.transform = ''; c.classList.remove('ds-hot'); } };

    const onMove = (e) => {
      const target = e.target;
      const { clientX, clientY } = e;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const card = findCard(target, el);
        if (card !== current) { reset(current); current = card; }
        if (card) {
          const b = card.getBoundingClientRect();
          const cx = (clientX - b.left) / b.width - 0.5;
          const cy = (clientY - b.top) / b.height - 0.5;
          card.style.transition = 'transform 0.08s linear';
          card.style.transform = `perspective(1000px) rotateX(${(-cy * 4).toFixed(2)}deg) rotateY(${(cx * 5).toFixed(2)}deg) translateY(-2px)`;
          card.classList.add('ds-hot');
        }
      });
    };
    const onLeave = () => { reset(current); current = null; };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      reset(current);
    };
  }, []);

  return (
    <div className="ds" ref={root}>
      <NetworkBackdrop />
      <div className="ds-content">{children}</div>
    </div>
  );
}
