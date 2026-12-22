// All page behaviour. Content is complete HTML without this; everything here is enhancement.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// One line to the private visit counter (src/views.ts): this page, and the ?from= name or the site that linked here.
const ref = document.referrer && new URL(document.referrer).host;
navigator.sendBeacon('/api/hit', JSON.stringify({ path: location.pathname, from: new URLSearchParams(location.search).get('from') || (ref === location.host ? '' : ref) }));

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const root = document.documentElement;

// ── Theme ─────────────────────────────────────────────────────────────────
const themeBtn = document.querySelector('[data-theme-toggle]');
const isDark = () => root.dataset.theme !== 'light';
themeBtn?.addEventListener('click', () => {
  const turn = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('look', root.dataset.theme); } catch { /* not remembered */ }
  };
  if (reduced || !document.startViewTransition) return turn();
  // the new colours open out of the button
  const b = themeBtn.getBoundingClientRect();
  root.style.setProperty('--tx', `${b.x + b.width / 2}px`);
  root.style.setProperty('--ty', `${b.y + b.height / 2}px`);
  root.classList.add('vt-theme');
  document.startViewTransition(turn).finished.finally(() => root.classList.remove('vt-theme'));
});

// ── The 3D world behind the home page ─────────────────────────────────────
const host = document.querySelector<HTMLElement>('[data-world]');
const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
// after the first paint, so building the scene never holds up the words
if (host && !saver) requestAnimationFrame(() => setTimeout(() => import('./world').then((m) => m.mount(host, reduced))));

// ── The face looks at the pointer ─────────────────────────────────────────
const face = document.querySelector<HTMLElement>('[data-face]');
if (face && fine && !reduced) addEventListener('pointermove', (e) => {
  const r = face.getBoundingClientRect();
  if (r.bottom < 0) return;
  const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
  face.style.setProperty('--ex', ((dx / d) * 7 * k).toFixed(2));
  face.style.setProperty('--ey', ((dy / d) * 5 * k).toFixed(2));
}, { passive: true });

// ── Smooth scroll ────────────────────────────────────────────────────────
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.1, anchors: true });
  const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// ── Mobile menu (native <dialog> traps focus) ─────────────────────────────
const menu = document.querySelector<HTMLDialogElement>('[data-menu]')!;
menu.addEventListener('close', () => lenis?.start());
document.querySelector('[data-menu-open]')?.addEventListener('click', () => { lenis?.stop(); menu.showModal(); });
menu.querySelectorAll('[data-menu-close], a:not([target])').forEach((b) => b.addEventListener('click', () => menu.close()));

// ── GitHub chart: name the day under the cursor, finger or arrow keys ──────
document.querySelectorAll<HTMLElement>('[data-heat]').forEach((box) => {
  const days = [...box.querySelectorAll<SVGRectElement>('[data-t]')], tip = box.querySelector<HTMLElement>('[data-heat-day]')!;
  let on = days.length - 1;
  const show = (i: number) => {
    if (!days[i]) return;
    days[on].classList.remove('on');
    days[(on = i)].classList.add('on');
    tip.textContent = days[i].dataset.t!;
    place();
  };
  const place = () => { // over its square, never past the edge of the box
    const b = box.getBoundingClientRect(), d = days[on].getBoundingClientRect(), half = tip.offsetWidth / 2 + 4;
    tip.style.left = `${Math.max(half, Math.min(b.width - half, d.left + d.width / 2 - b.left))}px`;
    tip.style.top = `${d.top - b.top}px`;
  };
  const hide = () => { days[on].classList.remove('on'); tip.textContent = ''; };
  const point = (e: Event) => show(days.indexOf(e.target as SVGRectElement));
  box.addEventListener('pointerover', point);
  box.addEventListener('click', point);
  box.addEventListener('pointerleave', hide);
  box.addEventListener('focusout', hide);
  box.querySelector('.heat-scroll')!.addEventListener('scroll', () => { if (tip.textContent) place(); });
  box.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    show(on + by);
    days[on].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
});

// ── "Show more" for a collapsed list (OSS ledger) ──────────────────────────
const expand = (id: string) => {
  document.getElementById(id)?.removeAttribute('data-collapsed');
  document.querySelectorAll<HTMLElement>(`[data-more="${id}"]`).forEach((b) => { b.hidden = true; });
  lenis?.resize();
};
document.querySelectorAll<HTMLElement>('[data-more]').forEach((b) => b.addEventListener('click', () => expand(b.dataset.more!)));

// ── Filters (projects index + OSS ledger) ─────────────────────────────────
document.querySelectorAll<HTMLElement>('[data-filters]').forEach((group) => {
  const items = document.querySelectorAll<HTMLElement>(`#${group.dataset.filters} > li`);
  group.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-filter]');
    if (!b) return;
    const f = b.dataset.filter!;
    const apply = () => {
      if (f !== 'all') expand(group.dataset.filters!); // a filter must see the collapsed rows too
      group.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      items.forEach((li) => { li.hidden = f !== 'all' && !li.dataset.tags!.split('|').includes(f); });
      lenis?.resize();
    };
    const doc = document as { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (reduced || !doc.startViewTransition) return apply();
    // name each card so the browser animates them like a Flip; the page itself stays put
    const root = document.documentElement;
    root.classList.add('vt-filter');
    items.forEach((li, i) => { li.style.viewTransitionName = `f${i}`; });
    doc.startViewTransition(apply).finished.finally(() => {
      root.classList.remove('vt-filter');
      items.forEach((li) => { li.style.viewTransitionName = ''; });
    });
  });
});
