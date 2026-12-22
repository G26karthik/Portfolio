// Renders share cards into public/og/ (1200×630) from the /poster/ page.
// Needs a built site being served: `npm run build && npm run preview`, then `npm run posters`.
// Uses the system Chrome via playwright-core (no browser download).
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4321';
const field = (src, key) => src.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1] ?? '';

const jobs = [{ id: 'home', art: 'hero', title: 'G. Karthik Koundinya', metric: 'AI engineer. Winner of HackerRank Orchestrate, an international AI hackathon.' }];
for (const f of readdirSync('src/content/work')) {
  const src = readFileSync(`src/content/work/${f}`, 'utf8');
  const id = f.replace(/\.md$/, '');
  jobs.push({
    id,
    art: id === 'referee' ? 'ramaniq' : id,
    title: field(src, 'title'),
    metric: field(src, 'placement') || field(src, 'kicker').split(' · ').pop(),
  });
}

// Engineering posts with their own card (og: <id> in the post's frontmatter).
jobs.push({ id: 'orchestrate', art: 'ghost-data', title: 'Ghost data still exists', metric: 'The system design that won HackerRank Orchestrate' });

mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const shot = async (query, path) => {
  await page.goto(`${base}/poster/?${new URLSearchParams(query)}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('html[data-ready]');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path });
  console.log(path);
};
for (const j of jobs) {
  await shot({ art: j.art, title: j.title, metric: j.metric }, `public/og/${j.id}.png`);
}
await browser.close();
