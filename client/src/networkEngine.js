// 3D connected-dots network (plexus) with pentagon tunnels, drawn on a canvas.
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const D = 900; // camera distance (perspective)

export function startNetwork(canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, raf = 0;
  let pts = [], structs = [];
  const mouse = { x: -9999, y: -9999, tx: 0, ty: 0, nx: 0, ny: 0 };

  function build() {
    const n = Math.round(Math.min(120, Math.max(45, (W * H) / 15000)));
    pts = Array.from({ length: n }, () => ({
      x: rand(-W * 0.7, W * 0.7), y: rand(-H * 0.7, H * 0.7), z: rand(-350, 350),
      vx: rand(-0.14, 0.14), vy: rand(-0.14, 0.14), vz: rand(-0.1, 0.1),
    }));
    const R = Math.min(W, H) * 0.34;
    structs = [
      { cx: -W * 0.33, cy: H * 0.14, R, dir: 1, face: 0.5 },
      { cx: W * 0.35, cy: -H * 0.16, R: R * 0.78, dir: -1, face: -0.5 },
    ];
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    if (reduce) draw(0);
  }

  function onMove(e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.tx = (e.clientX / W - 0.5) * 2; mouse.ty = (e.clientY / H - 0.5) * 2;
  }
  function onLeave() { mouse.x = mouse.y = -9999; mouse.tx = mouse.ty = 0; }

  function draw(t) {
    mouse.nx += (mouse.tx - mouse.nx) * 0.05;
    mouse.ny += (mouse.ty - mouse.ny) * 0.05;
    const yaw = 0.1 * Math.sin(t * 0.17) + mouse.nx * 0.3;
    const pitch = 0.06 * Math.sin(t * 0.13 + 1) - mouse.ny * 0.2;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);

    const dark = document.documentElement.dataset.theme === 'dark';
    const line = dark ? '140,170,255' : '67,56,202';
    const node = dark ? '125,211,252' : '79,70,229';
    const accent = dark ? '94,234,212' : '8,145,178';
    const k = dark ? 1.0 : 1.25; // lines need a bit more weight on a light page

    // rotate a world point with the camera, then project it
    const proj = (x, y, z) => {
      const rx = x * cy + z * sy;
      const rz = -x * sy + z * cy;
      const ry = y * cx - rz * sx;
      const rz2 = y * sx + rz * cx;
      const s = D / (D + rz2);
      return { x: W / 2 + rx * s, y: H / 2 + ry * s, s, z: rz2 };
    };
    const seg = (a, b, alpha, w, col = line) => {
      ctx.strokeStyle = `rgba(${col},${Math.min(alpha, 0.9).toFixed(3)})`;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    };
    const dot = (p, r, alpha, col = node) => {
      ctx.fillStyle = `rgba(${col},${(alpha * 0.14).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 3, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(${col},${Math.min(alpha, 1).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
    };

    ctx.clearRect(0, 0, W, H);

    // floating network
    const P = pts.map((p) => {
      if (!reduce) {
        p.x += p.vx; p.y += p.vy; p.z += p.vz;
        if (Math.abs(p.x) > W * 0.7) p.vx *= -1;
        if (Math.abs(p.y) > H * 0.7) p.vy *= -1;
        if (Math.abs(p.z) > 350) p.vz *= -1;
      }
      return proj(p.x, p.y, p.z);
    });
    const L = Math.min(270, Math.max(190, W * 0.15));
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, dz = pts[i].z - pts[j].z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < L) seg(P[i], P[j], (1 - d / L) * 0.34 * k * Math.min(P[i].s, P[j].s), 1);
      }
      const mdx = P[i].x - mouse.x, mdy = P[i].y - mouse.y, md = Math.hypot(mdx, mdy);
      if (md < 190) seg(P[i], { x: mouse.x, y: mouse.y }, (1 - md / 190) * 0.55, 1.2, accent);
    }
    P.forEach((p) => dot(p, 1.6 * p.s, 0.55 * Math.min(p.s, 1.2)));

    // pentagon tunnels
    const RINGS = 8;
    for (const s of structs) {
      const ring = [];
      for (let r = 0; r < RINGS; r++) {
        const rad = s.R * (1 - r * 0.105);
        const a0 = r * 0.2 * s.dir + t * 0.14 * s.dir;
        const zr = 160 - r * 85;
        const vs = [];
        for (let i = 0; i < 5; i++) {
          const a = a0 + (i * TAU) / 5;
          let lx = rad * Math.cos(a), ly = rad * Math.sin(a), lz = zr;
          const fx = lx * Math.cos(s.face) + lz * Math.sin(s.face);
          lz = -lx * Math.sin(s.face) + lz * Math.cos(s.face); lx = fx;
          vs.push(proj(s.cx + lx, s.cy + ly, lz));
        }
        ring.push(vs);
      }
      for (let r = 0; r < RINGS; r++) {
        const fade = 1 - r * 0.09;
        const vs = ring[r];
        for (let i = 0; i < 5; i++) {
          seg(vs[i], vs[(i + 1) % 5], 0.5 * fade * k, r === 0 ? 1.6 : 1.2);
          if (r === 0) seg(vs[i], vs[(i + 2) % 5], 0.16 * k, 0.8); // pentagram diagonals on the outer ring
          if (r < RINGS - 1) {
            const nx = ring[r + 1][i];
            seg(vs[i], nx, 0.4 * fade * k, 1);
            if (!reduce) { // a small data pulse travels along each spoke
              const u = (t * 0.35 + i * 0.21 + r * 0.13) % 1;
              dot({ x: vs[i].x + (nx.x - vs[i].x) * u, y: vs[i].y + (nx.y - vs[i].y) * u }, 1.5, 0.9, accent);
            }
          }
        }
      }
      for (let r = 0; r < RINGS; r++) for (let i = 0; i < 5; i++) dot(ring[r][i], (r === 0 ? 3.4 : 2.4) * ring[r][i].s, 0.85 - r * 0.06);
    }
  }

  function loop(ms) { draw(ms / 1000); raf = requestAnimationFrame(loop); }

  resize();
  addEventListener('resize', resize);
  if (!reduce) {
    addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(loop);
  }
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
  };
}
