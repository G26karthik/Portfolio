// npm test. Runs the visit counter against an in-memory SQLite database.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { hit, views } from '../src/views.ts';

const db = new DatabaseSync(':memory:');
const VIEWS = {
  prepare: (sql) => ({ sql, args: [], bind(...args) { return { ...this, args }; } }),
  batch: async (all) => all.map(({ sql, args }) => ({ results: db.prepare(sql).all(...args) })),
};
let allowed = true;
const env = { VIEWS, VIEWS_KEY: 'a:long:kéy', HIT_LIMIT: { limit: async () => ({ success: allowed }) } };
const site = 'https://g26karthik.dev';
const send = (body, headers = {}, cf = { country: 'IN', city: 'Hyderabad', asOrganization: 'A<b>&Co' }) =>
  hit(Object.assign(new Request(site + '/api/hit', { method: 'POST', body: JSON.stringify(body), headers: { origin: site, 'user-agent': 'Firefox', 'cf-connecting-ip': '203.0.113.9', ...headers } }), { cf }), env);
const open = (key, query = '', cookie = '') => views(new Request(site + '/views' + query, { headers: key === undefined ? {} : { cookie, authorization: 'Basic ' + Buffer.from('karthik:' + key).toString('base64') } }), env);
const rows = () => db.prepare('SELECT * FROM views').all();

test('stores a view without the IP address', async () => {
  assert.equal((await send({ path: '/work/bizmatch/', from: 'acme' })).status, 204);
  const [row] = rows();
  assert.deepEqual([row.path, row.place, row.org, row.source], ['/work/bizmatch/', 'Hyderabad, India', 'A<b>&Co', 'acme']);
  assert.ok(!JSON.stringify(row).includes('203.0.113.9'));
});

test('ignores other sites, bots, the owner, bad paths and floods', async () => {
  const before = rows().length;
  assert.equal((await send({ path: '/' }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await send({ path: '/' }, { 'user-agent': 'Googlebot/2.1' })).status, 204);
  assert.equal((await send({ path: '/' }, { cookie: 'a=b; me=1' })).status, 204);
  assert.equal((await send({ path: '/<script>' })).status, 400);
  assert.equal((await send(null)).status, 400);
  allowed = false;
  assert.equal((await send({ path: '/' })).status, 429);
  assert.equal((await open(env.VIEWS_KEY)).status, 429);
  allowed = true;
  assert.equal(rows().length, before);
});

test('only the key opens the page, and stored text is escaped', async () => {
  assert.equal((await open()).status, 401);
  assert.equal((await open('wrong')).status, 401);
  assert.equal((await open('')).status, 401);
  const ok = await open(env.VIEWS_KEY, '?days=7');
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('set-cookie'), /^me=[0-9a-f]{64};.*Secure; HttpOnly/);
  const html = await ok.text();
  assert.match(html, /<h1>1 visitor<\/h1>/);
  assert.match(html, /Where visitors are<\/h2><ul class="bars"><li><span>Hyderabad, India<\/span><b>1<\/b>/);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  assert.match(ok.headers.get('content-security-policy'), /default-src 'none'.*frame-ancestors 'none'/);
  for (const shut of [await open(), await open('wrong')]) assert.equal(await shut.text(), 'This page is private.');
  assert.ok(html.includes('A&#60;b&#62;&#38;Co') && !html.includes('A<b>'));
  assert.equal((await views(new Request(site + '/views'), { ...env, VIEWS_KEY: undefined })).status, 503);
});

test('ten wrong keys in a day lock the page, except in a browser the owner has used', async () => {
  db.exec('DROP TABLE IF EXISTS tries');
  const [cookie] = (await open(env.VIEWS_KEY)).headers.get('set-cookie').split(';');
  assert.equal((await open(env.VIEWS_KEY)).status, 200); // the right key uses up no tries
  const guesses = await Promise.all(Array.from({ length: 30 }, (_, i) => open('guess' + i)));
  assert.equal(guesses.filter((r) => r.status === 401).length, 10);
  assert.equal((await open(env.VIEWS_KEY)).status, 429);
  assert.equal((await open(env.VIEWS_KEY, '', 'me=1')).status, 429);
  assert.equal((await open(env.VIEWS_KEY, '', cookie)).status, 200);
  assert.equal((await open('wrong', '', cookie)).status, 401);
  db.exec('UPDATE tries SET at = at - 86401');
  assert.equal((await open(env.VIEWS_KEY)).status, 200);
});
