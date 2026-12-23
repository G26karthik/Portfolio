// A ribbon of aurora light that trails the mouse pointer. It opens out on a turn and folds away when the pointer rests.
export type Node = { x: number; y: number; vx: number; vy: number };

/** One step at 60 Hz: the first node is the pointer, and every next node is pulled to the one ahead of it. */
export function pull(line: Node[], x: number, y: number, k: number) {
  line[0].x = x; line[0].y = y;
  for (let i = 1; i < line.length; i++) {
    const n = line[i], to = line[i - 1];
    n.vx = (n.vx + (to.x - n.x) * k) * 0.4;
    n.vy = (n.vy + (to.y - n.y) * k) * 0.4;
    n.x += n.vx; n.y += n.vy;
  }
}

/** How hard each thread is pulled. Much tighter than this and a fast flick swells down the line instead of dying out. */
export const PULLS = [0.34, 0.42, 0.5, 0.58, 0.66, 0.74];
const NODES = 24;
// pointer to tail, dark page then light page
const INKS = {
  dark: [[214, 255, 236], [38, 222, 150], [255, 132, 48]],
  light: [[14, 92, 66], [10, 122, 86], [196, 34, 52]],
};

export function ribbon() {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  if (!g) return;
  canvas.className = 'ribbon';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const lines = PULLS.map(() => Array.from({ length: NODES }, (): Node => ({ x: 0, y: 0, vx: 0, vy: 0 })));
  let x = 0, y = 0, inside = false, frame = 0, last = 0, due = 0;

  const size = () => {
    const d = Math.min(devicePixelRatio, 1.5);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  };

  const draw = () => {
    const light = document.documentElement.dataset.theme === 'light';
    const inks = light ? INKS.light : INKS.dark;
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.globalCompositeOperation = light ? 'source-over' : 'lighter';
    // curves through the midpoints, so a bend shows no corners
    const mid = (l: Node[], i: number) => (i ? { x: (l[i].x + l[i + 1].x) / 2, y: (l[i].y + l[i + 1].y) / 2 } : l[0]);
    for (let i = 1; i < NODES - 1; i++) {
      const t = i / (NODES - 2), [a, b] = t < 0.4 ? [inks[0], inks[1]] : [inks[1], inks[2]], m = t < 0.4 ? t / 0.4 : (t - 0.4) / 0.6;
      const rgb = a.map((v, c) => Math.round(v + (b[c] - v) * m)).join(' ');
      const fade = (1 - t ** 3) * Math.min(1, i / 3);
      lines.forEach((l, j) => {
        const p = mid(l, i - 1), q = mid(l, i), up = lines[j - 1];
        if (up) {
          const r = mid(up, i - 1), s = mid(up, i);
          g.fillStyle = `rgb(${rgb} / ${(light ? 0.2 : 0.26) * fade})`;
          g.beginPath(); g.moveTo(r.x, r.y); g.quadraticCurveTo(up[i].x, up[i].y, s.x, s.y); g.lineTo(q.x, q.y); g.quadraticCurveTo(l[i].x, l[i].y, p.x, p.y); g.fill();
        }
        g.strokeStyle = `rgb(${rgb} / ${(light ? 0.6 : 0.9) * fade})`;
        g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(l[i].x, l[i].y, q.x, q.y); g.stroke();
      });
    }
  };

  const tick = (now: number) => {
    due += Math.min(now - last, 50); last = now;
    // a step is due a little early, so a 60 Hz screen never skips one
    while (due >= 12) { lines.forEach((l, j) => pull(l, x, y, PULLS[j])); due = Math.max(0, due - 16.7); }
    const moving = lines.some((l) => l.some((n) => Math.hypot(n.x - x, n.y - y) > 0.5));
    if (moving) { draw(); frame = requestAnimationFrame(tick); }
    else { g.clearRect(0, 0, innerWidth, innerHeight); frame = 0; }
  };

  size();
  addEventListener('resize', size);
  document.documentElement.addEventListener('pointerleave', () => { inside = false; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    // back from outside the window: start here, without a streak across the page
    if (!inside) { inside = true; for (const l of lines) for (const n of l) { n.x = x; n.y = y; n.vx = n.vy = 0; } }
    if (!frame) { last = performance.now(); due = 0; frame = requestAnimationFrame(tick); }
  }, { passive: true });
}
