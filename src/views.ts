// Private visit counter. POST /api/hit stores one row per page view: page, place, network and where the visitor
// came from. No IP address, no visitor cookie. GET /views shows the rows to whoever has the VIEWS_KEY secret.

type Row = Record<string, string | number>;
interface Statement { bind(...values: unknown[]): Statement }
export interface ViewsEnv {
  VIEWS: { prepare(sql: string): Statement; batch(all: Statement[]): Promise<{ results: Row[] }[]> };
  VIEWS_KEY?: string;
  HIT_LIMIT: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

// shortcut: no index and rows are never deleted; add both if the table reaches about 100,000 rows
const TABLE = 'CREATE TABLE IF NOT EXISTS views (at INTEGER, visitor TEXT, path TEXT, place TEXT, org TEXT, source TEXT)';
// One row per wrong key. Ten a day in total, however many addresses the guesses come from.
const TRIES = 'CREATE TABLE IF NOT EXISTS tries (at INTEGER)';
const IST = 19800; // days on the page start at midnight in India

const sha = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const text = (status: number, body: string | null = null, headers = {}) => new Response(body, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', ...headers } });

export async function hit(request: Request, env: ViewsEnv) {
  const h = (name: string) => request.headers.get(name) ?? '';
  if (h('origin') !== new URL(request.url).origin) return text(403);
  // Off until the key is set, because the key also salts the visitor hash. The me cookie marks the owner's browser (set by /views).
  if (!env.VIEWS_KEY || /\bme=/.test(h('cookie')) || /bot|crawl|spider|headless|lighthouse/i.test(h('user-agent'))) return text(204);
  const ip = h('cf-connecting-ip');
  if (!(await env.HIT_LIMIT.limit({ key: ip })).success) return text(429);

  const body = (await request.json().catch(() => null)) as { path?: unknown; from?: unknown } | null;
  if (typeof body?.path !== 'string' || !/^\/[\w/-]{0,100}$/.test(body.path)) return text(400);
  const source = typeof body.from === 'string' && /^[\w .-]{1,60}$/.test(body.from) ? body.from : '';

  const cf = (request as Request & { cf?: { country?: string; city?: string; asOrganization?: string } }).cf ?? {};
  const country = cf.country && /^[A-Z]{2}$/.test(cf.country) ? new Intl.DisplayNames(['en'], { type: 'region' }).of(cf.country) : '';
  const at = Math.floor(Date.now() / 1000);
  // The day is part of the hash, so the same person cannot be followed from one day to the next.
  const visitor = (await sha([env.VIEWS_KEY, Math.floor((at + IST) / 86400), ip, h('user-agent')].join('|'))).slice(0, 16);
  await env.VIEWS.batch([
    env.VIEWS.prepare(TABLE),
    env.VIEWS.prepare('INSERT INTO views VALUES (?, ?, ?, ?, ?, ?)').bind(at, visitor, body.path, [cf.city, country].filter(Boolean).join(', '), cf.asOrganization ?? '', source),
  ]);
  return text(204);
}

export async function views(request: Request, env: ViewsEnv) {
  if (!env.VIEWS_KEY) return text(503, 'Set the VIEWS_KEY secret to turn this page on.');
  const auth = request.headers.get('authorization');
  const login = () => text(401, 'This page is private.', { 'www-authenticate': 'Basic realm="Visitors", charset="UTF-8"' });
  if (!auth?.startsWith('Basic ')) return login();
  if (!(await env.HIT_LIMIT.limit({ key: `views ${request.headers.get('cf-connecting-ip')}` })).success) return text(429, 'Too many tries. Wait a minute.');
  const now = Math.floor(Date.now() / 1000);
  const owner = await sha('owner|' + env.VIEWS_KEY);
  const known = (await sha(/\bme=(\w+)/.exec(request.headers.get('cookie') ?? '')?.[1] ?? '')) === (await sha(owner));
  // The try is written down before the key is checked, in one statement, so guesses sent at the same moment all count.
  let tried: unknown;
  if (!known) {
    const day = now - 86400;
    const made = await env.VIEWS.batch([
      env.VIEWS.prepare(TRIES),
      env.VIEWS.prepare('DELETE FROM tries WHERE at < ?').bind(day),
      env.VIEWS.prepare('INSERT INTO tries SELECT ? WHERE (SELECT count(*) FROM tries) < 10 RETURNING rowid AS id').bind(now),
    ]);
    tried = made[2].results[0]?.id;
    if (tried === undefined) return text(429, 'Too many wrong keys today. Use a browser you have opened this page in before, or try again tomorrow.');
  }
  let key = '';
  try { key = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), (c) => c.charCodeAt(0))).replace(/^[^:]*:/, ''); } catch { /* not base64: wrong key */ }
  // Comparing hashes, so the time taken says nothing about the key. Any user name works.
  if ((await sha(key)) !== (await sha(env.VIEWS_KEY))) return login();
  if (!known) await env.VIEWS.batch([env.VIEWS.prepare('DELETE FROM tries WHERE rowid = ?').bind(tried)]);

  const asked = Number(new URL(request.url).searchParams.get('days'));
  const days = [7, 30, 90].includes(asked) ? asked : 30;
  const today = Math.floor((now + IST) / 86400);
  const since = (today - days + 1) * 86400 - IST;
  const get = (sql: string) => env.VIEWS.prepare(sql).bind(since);
  const top = (col: string, most = 8) => get(`SELECT ${col} AS name, count(DISTINCT visitor) AS n FROM views WHERE at >= ? AND ${col} != '' GROUP BY ${col} ORDER BY n DESC, name LIMIT ${most}`);
  const [, perDay, places, pages, orgs, sources, latest] = (await env.VIEWS.batch([
    env.VIEWS.prepare(TABLE),
    get(`SELECT (at + ${IST}) / 86400 AS day, count(DISTINCT visitor) AS people, count(*) AS opened FROM views WHERE at >= ? GROUP BY day`),
    top('place', 40), top('path'), top('org'), top('source'),
    get('SELECT * FROM views WHERE at >= ? ORDER BY at DESC LIMIT 300'),
  ])).map((r) => r.results);

  return text(200, page({ days, now, today, perDay, latest, lists: [['Where visitors are', places], ['Pages', pages], ['Networks', orgs], ['Came from', sources]] }), {
    'content-type': 'text/html; charset=utf-8',
    'x-robots-tag': 'noindex',
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    'set-cookie': `me=${owner}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax`,
  });
}

const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const many = (n: number, word: string) => `${n.toLocaleString('en')} ${word}${n === 1 ? '' : 's'}`;
const name = (path: unknown) => (path === '/' ? 'Home' : esc(path).replace(/^\/|\/$/g, ''));
const date = (day: number) => new Date(day * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function ago(s: number) {
  const f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  return s < 60 ? 'just now' : s < 3600 ? f.format(-Math.floor(s / 60), 'minute') : s < 86400 ? f.format(-Math.floor(s / 3600), 'hour') : f.format(-Math.floor(s / 86400), 'day');
}

function page(d: { days: number; now: number; today: number; perDay: Row[]; latest: Row[]; lists: [string, Row[]][] }) {
  const byDay = new Map(d.perDay.map((r) => [r.day, r]));
  const cols = Array.from({ length: d.days }, (_, i) => {
    const day = d.today - d.days + 1 + i;
    return { day, people: Number(byDay.get(day)?.people ?? 0), opened: Number(byDay.get(day)?.opened ?? 0) };
  });
  const people = cols.reduce((n, c) => n + c.people, 0);
  const opened = cols.reduce((n, c) => n + c.opened, 0);
  const most = Math.max(...cols.map((c) => c.people));
  const max = [4, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find((n) => n >= most) ?? most;

  const visits = new Map<unknown, Row[]>(); // newest first; each visitor's pages in the order they were opened
  for (const r of d.latest) visits.set(r.visitor, [r, ...(visits.get(r.visitor) ?? [])]);

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Visitors</title><style>${CSS}</style></head><body>
<header><div class="wrap">
  <nav aria-label="Period">${[7, 30, 90].map((n) => `<a href="?days=${n}"${n === d.days ? ' aria-current="page"' : ''}>${n} days</a>`).join('')}</nav>
  <h1>${many(people, 'visitor')}</h1>
  <p>${many(opened, 'page')} opened in the last ${d.days} days. Today, ${many(cols[cols.length - 1].people, 'visitor')}. Someone who comes back on another day counts again.</p>
  <div class="chart" role="img" aria-label="Visitors per day. The table below has the same numbers.">
    <div class="axis"><span>${max.toLocaleString('en')}</span><span>${(max / 2).toLocaleString('en')}</span><span>0</span></div>
    <ol>${cols.map((c, i) => `<li${i >= d.days / 2 ? ' class="late"' : ''}><i style="height:${(c.people / max) * 100}%"></i><span>${date(c.day)}<br>${many(c.people, 'visitor')}<br>${many(c.opened, 'page')}</span></li>`).join('')}</ol>
    <div class="ends"><span>${date(cols[0].day)}</span><span>Today</span></div>
  </div>
  <details><summary>Show as a table</summary><table><tr><th>Day<th>Visitors<th>Pages</tr>${cols.filter((c) => c.opened).reverse().map((c) => `<tr><td>${date(c.day)}<td>${c.people}<td>${c.opened}</tr>`).join('')}</table></details>
</div></header>
<main class="wrap">
  <section><h2>Latest visitors</h2>${visits.size ? '' : '<p>Nobody yet. Open the site on your phone and reload this page.</p>'}
    <ol class="visits">${[...visits.values()].slice(0, 25).map((v) => `<li><h3>${esc(v[0].place || 'Unknown place')}</h3><time>${ago(d.now - Number(v[v.length - 1].at))}</time>
      <p>${[v[0].org && esc(v[0].org), v[0].source && `came from ${esc(v[0].source)}`].filter(Boolean).join(', ')}</p>
      <p class="trail">${v.map((r) => `<span>${name(r.path)}</span>`).join(' ')}</p></li>`).join('')}</ol>
  </section>
  <aside>${d.lists.map(([title, rows]) => `<section><h2>${title}</h2>${rows.length ? '' : '<p>Nothing yet.</p>'}<ul class="bars">${rows.map((r) => `<li><span>${title === 'Pages' ? name(r.name) : esc(r.name)}</span><b>${r.n}</b><i style="width:${(Number(r.n) / Number(rows[0].n)) * 100}%"></i></li>`).join('')}</ul></section>`).join('')}
    <section><h2>Know who opened your link</h2><p>Add <code>?from=</code> and a name to any link you send, for example <code>g26karthik.dev/?from=acme</code>. When it is opened, that name shows up under “Came from”.</p></section>
  </aside>
</main></body></html>`;
}

const CSS = `
*{box-sizing:border-box}body{margin:0;font:16px/1.55 "Geist Variable",Geist,system-ui,sans-serif;background:#0b1024;color:#f3f8f4}
.wrap{max-width:1200px;margin:auto;padding-inline:clamp(20px,4vw,48px)}h1,h2,h3,p,ol,ul{margin:0;padding:0;list-style:none}
header{background:#43102e;padding-block:28px 36px}header p{max-width:62ch}
h1{font-size:clamp(2.6rem,6vw,4.4rem);line-height:1.05;letter-spacing:-.04em;font-weight:600;margin:28px 0 10px}
nav{display:flex;gap:6px;margin-left:-14px}nav a{color:inherit;text-decoration:none;padding:8px 14px}nav a:hover{text-decoration:underline}nav a[aria-current]{background:#f3f8f4;color:#43102e}
a:focus-visible,summary:focus-visible{outline:2px solid #ffb931;outline-offset:2px}
.chart{display:grid;grid-template-columns:auto 1fr;gap:8px 12px;margin-top:36px;font-size:.85rem;font-variant-numeric:tabular-nums}
.axis{display:flex;flex-direction:column;justify-content:space-between;text-align:right;margin-block:-.7em}
.chart ol{height:200px;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:linear-gradient(#7a2a58,#7a2a58) 0 0/100% 1px no-repeat,linear-gradient(#7a2a58,#7a2a58) 0 50%/100% 1px no-repeat,linear-gradient(#7a2a58,#7a2a58) 0 100%/100% 1px no-repeat}
.chart li{position:relative;display:flex;align-items:end;justify-content:center;padding-inline:1px}.chart i{width:100%;max-width:24px;background:#ffb931}.chart li:hover i{background:#f3f8f4}
.chart li span{display:none;position:absolute;bottom:calc(100% - 60px);left:50%;z-index:1;background:#0b1024;color:#f3f8f4;padding:8px 12px;white-space:nowrap;pointer-events:none}.chart li.late span{left:auto;right:50%}.chart li:hover span{display:block}
.ends{grid-column:2;display:flex;justify-content:space-between}
details{margin-top:20px}summary{cursor:pointer;width:fit-content}table{border-collapse:collapse;margin-top:10px;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:5px 0 5px 32px;border-bottom:1px solid #7a2a58;font-weight:400}th:first-child,td:first-child{text-align:left;padding-left:0}
main{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:56px clamp(32px,6vw,88px);padding-block:48px 80px}main p{color:#b9cbd0}
h2{font-size:1.3rem;letter-spacing:-.02em;margin-bottom:14px}aside{display:grid;gap:40px;align-content:start}
.visits li{display:grid;grid-template-columns:1fr auto;gap:2px 16px;padding-block:18px;border-top:1px solid #24304f}.visits p{grid-column:1/-1}h3{font-size:1.05rem}time{color:#b9cbd0;font-size:.92rem}
.trail{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.trail span{background:#24304f;color:#f3f8f4;padding:2px 9px;font-size:.92rem;overflow-wrap:anywhere}
.bars li{display:grid;grid-template-columns:1fr auto;gap:3px 16px;margin-bottom:12px}.bars span{overflow-wrap:anywhere}.bars b{font-weight:500;font-variant-numeric:tabular-nums}.bars i{grid-column:1/-1;height:6px;background:#ffb931}
code{font:.92em ui-monospace,monospace;background:#24304f;padding:1px 5px;overflow-wrap:anywhere}
@media(max-width:800px){main{grid-template-columns:minmax(0,1fr)}}`;
