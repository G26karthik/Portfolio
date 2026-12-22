// npm run views:key. Opens a small window for the /views password and hands it to Cloudflare as the VIEWS_KEY secret.
// The password only travels through pipes: never printed, never in a file, never on a command line.
import { spawnSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const page = 'https://g26karthik.dev/views';
const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const stop = (why) => { console.log(why); process.exit(1); };

console.log('A window is open. Type the password there and press Save.');
const box = spawnSync('powershell.exe', ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', at('views-key.ps1')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
if (box.error) stop(`The window could not open: ${box.error.message}`);
if (box.status !== 0 || !box.stdout) stop('No password was saved. Nothing changed.');

const put = spawnSync(process.execPath, [at('../node_modules/wrangler/bin/wrangler.js'), 'secret', 'put', 'VIEWS_KEY'], {
  cwd: at('..'), input: Buffer.from(box.stdout, 'base64'), stdio: ['pipe', 'inherit', 'inherit'],
});
if (put.status !== 0) stop('Cloudflare did not take the password. The lines above say why. Nothing changed.');

// 503 means the page has no password yet, 401 means it now asks for one
for (let i = 0; i < 20; i++) {
  const status = await fetch(page).then((r) => r.status, () => 0);
  if (status === 401) {
    console.log(`Done. Open ${page}, type any user name and your new password.`);
    process.exit();
  }
  await wait(3000);
}
stop(`Cloudflare took the password, but ${page} does not ask for it yet. Try the page again in a few minutes.`);
