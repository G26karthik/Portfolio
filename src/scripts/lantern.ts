// A small lantern that hangs from the mouse pointer: it swings as the pointer moves and fades out when it rests.
const LENGTH = 76; // px from the pointer to the middle of the lantern
const LIMIT = 1.1; // radians either side of straight down, so it never tips over
const STEP = 1000 / 120;

type Weight = [x: number, y: number, lastX: number, lastY: number];

/** One step of a weight on a stiff string tied at (ax, ay). */
export function swing([x, y, lastX, lastY]: Weight, ax: number, ay: number): Weight {
  const dx = x + (x - lastX) * 0.985 - ax, dy = y + (y - lastY) * 0.985 + 0.18 - ay; // air, then gravity
  const angle = Math.max(-LIMIT, Math.min(LIMIT, Math.atan2(dx, dy)));
  return [ax + LENGTH * Math.sin(angle), ay + LENGTH * Math.cos(angle), x, y];
}

export function lantern() {
  const el = document.createElement('div');
  el.className = 'lamp';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 40 74" width="54" height="100" fill="none">
    <defs><radialGradient id="lamp-glass" cy="0.6" r="0.7"><stop stop-color="#fff2bf"/><stop offset="0.5" stop-color="#ffbd55"/><stop offset="1" stop-color="#ee6f1e"/></radialGradient></defs>
    <path d="M20 0V36" stroke="currentColor" stroke-width="1.3"/>
    <circle cx="20" cy="38" r="2.6" stroke="#0f7a57" stroke-width="1.6"/>
    <rect x="12.5" y="48" width="15" height="19" rx="3" fill="url(#lamp-glass)"/>
    <path class="lamp-flame" d="M20 52.5C24 57.5 23.6 64 20 64.4C16.4 64 16 57.5 20 52.5Z" fill="#fffbe8"/>
    <path d="M13 48V67M27 48V67" stroke="#0f7a57" stroke-width="2"/>
    <path d="M9.5 49.5C12 43 16 40.4 20 40.4S28 43 30.5 49.5Z" fill="#0f7a57"/>
    <path d="M11 46.8C13 42.4 16.4 39.6 20 39.6S27 42.4 29 46.8C27.4 47.8 26 45.4 24 46.4S20.4 47.6 18.6 46.2S13 48 11 46.8Z" fill="#fbfdff"/>
    <rect x="10" y="66" width="20" height="4.4" rx="1.6" fill="#0f7a57"/>
  </svg>`;
  document.body.append(el);

  let from = [0, 0], to = [0, 0], weight: Weight = [0, 0, 0, 0], last = 0, moved = 0, frame = 0;
  const draw = (now: number) => {
    const resting = now - moved > 2500, steps = Math.min(12, Math.floor((now - last) / STEP));
    if (steps > 0) {
      // the string is pulled along the pointer's path, not thrown from one point to the next
      for (let i = 1; i <= steps; i++) weight = swing(weight, from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps);
      from = to;
      last = steps < 12 ? last + steps * STEP : now;
      el.style.transform = `translate(${to[0]}px, ${to[1]}px) rotate(${Math.atan2(to[0] - weight[0], weight[1] - to[1])}rad)`;
    }
    el.classList.toggle('on', !resting);
    frame = resting ? 0 : requestAnimationFrame(draw);
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    to = [e.clientX + 6, e.clientY + 17]; // the tail of the arrow
    moved = performance.now();
    if (frame) return;
    from = to;
    weight = [to[0], to[1] + LENGTH, to[0], to[1] + LENGTH];
    last = moved;
    frame = requestAnimationFrame(draw);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { moved = -Infinity; });
}
