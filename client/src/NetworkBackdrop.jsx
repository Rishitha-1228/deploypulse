import { useEffect, useRef } from 'react';
import { startNetwork } from './networkEngine.js';

export default function NetworkBackdrop() {
  const ref = useRef(null);
  useEffect(() => startNetwork(ref.current), []);
  return (
    <div className="nb" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
