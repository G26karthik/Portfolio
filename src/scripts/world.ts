// Runs the 3D world behind the home page: scrolling moves the camera, the pointer looks around, spins and shakes.
import { createWorld, type World } from '../three/world';
import { calendar } from '../data/github.json';

export async function mount(host: HTMLElement, still: boolean) {
  const root = document.documentElement;
  const canvas = document.createElement('canvas');
  const small = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  const marks = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
  let world: World;
  try { world = createWorld(canvas, calendar, marks.map((el) => el.dataset.stop!).filter((id) => !['hero', 'year', 'end'].includes(id)), { small }); } catch { return; } // no WebGL: the still picture stays
  host.append(canvas);

  // ── Which stop the page is at ──────────────────────────────────────────
  const stops = marks.map((el) => ({ el, i: world.order.indexOf(el.dataset.stop!), a: 0, b: 0 }));
  const covers = [...document.querySelectorAll<HTMLElement>('[data-cover]')].map((el) => ({ el, a: 0, b: 0 }));
  let width = 0, height = 0;
  const measure = () => {
    const vh = innerHeight;
    for (const s of stops) {
      const r = s.el.getBoundingClientRect();
      s.a = r.top + scrollY + 0.35 * vh;
      s.b = r.bottom + scrollY - 0.35 * vh;
      if (s.a > s.b) s.a = s.b = (s.a + s.b) / 2;
    }
    stops[0].a = -Infinity;
    stops[stops.length - 1].b = Infinity;
    for (const c of covers) {
      const r = c.el.getBoundingClientRect();
      c.a = r.top + scrollY;
      c.b = r.bottom + scrollY - vh;
    }
    if (width !== host.clientWidth || height !== host.clientHeight) world.resize(width = host.clientWidth, height = host.clientHeight);
  };
  // the camera holds still while a stop is on screen and flies between them
  const goal = () => {
    const c = scrollY + innerHeight / 2;
    let k = 0;
    while (k < stops.length - 1 && c > stops[k + 1].a) k++;
    const s = stops[k], n = stops[k + 1];
    if (!n || c <= s.b) return s.i;
    const t = (c - s.b) / (n.a - s.b);
    return s.i + (n.i - s.i) * t * t * (3 - 2 * t);
  };
  const isDay = () => root.dataset.theme === 'light';

  measure();
  world.setDay(isDay(), true);
  await world.ready();
  world.jump(goal());
  world.frame(0, true);
  host.classList.add('on');

  if (still) {
    let queued = 0;
    const draw = () => { queued ||= requestAnimationFrame(() => { queued = 0; world.go(goal()); world.frame(0, true); }); };
    addEventListener('scroll', draw, { passive: true });
    new ResizeObserver(() => { measure(); draw(); }).observe(document.body);
    new MutationObserver(() => { world.setDay(isDay(), true); draw(); }).observe(root, { attributeFilter: ['data-theme'] });
    return;
  }

  let last = performance.now();
  const tick = (now: number) => {
    requestAnimationFrame(tick);
    const dt = (now - last) / 1000;
    last = now;
    if (covers.some((c) => scrollY >= c.a && scrollY <= c.b)) return; // nothing of it can be seen
    world.go(goal());
    world.frame(dt);
  };
  requestAnimationFrame(tick);
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  new MutationObserver(() => world.setDay(isDay())).observe(root, { attributeFilter: ['data-theme'] });

  // ── Hands on ───────────────────────────────────────────────────────────
  const hint = document.querySelector<HTMLElement>('[data-hint]');
  if (hint) hint.hidden = false;

  const out = document.querySelector<HTMLElement>('[data-year-day]');
  const year = world.order.indexOf('year');
  if (out && !small) out.hidden = false;
  const day = (i: number) => {
    const at = new Date(Date.parse(calendar.start) + i * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const n = calendar.counts[i];
    return `${n} contribution${n === 1 ? '' : 's'} on ${at}`;
  };

  let drag: { x: number; far: number } | null = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') world.point(e.clientX, e.clientY);
    if (drag) {
      const dx = e.clientX - drag.x;
      drag.x = e.clientX;
      drag.far += Math.abs(dx);
      world.spin(dx * 0.05);
    } else if (e.target === canvas) {
      const atYear = Math.abs(goal() - year) < 0.4;
      const i = atYear ? world.dayAt(e.clientX, e.clientY) : -1;
      if (out && i >= 0) out.textContent = day(i);
      canvas.style.cursor = !atYear && world.touches(e.clientX, e.clientY) ? 'grab' : '';
    }
  }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => {
    if (goal() >= 0.4 && !world.touches(e.clientX, e.clientY)) return;
    drag = { x: e.clientX, far: 0 };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  const drop = (e: PointerEvent) => {
    if (!drag) return;
    if (e.type === 'pointerup' && drag.far < 6) world.shake();
    drag = null;
    canvas.style.cursor = '';
  };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
}
