// Cloudflare Worker (wrangler.jsonc): the static site from ./dist and the private visit counter (views.ts).
import { hit, views, type ViewsEnv } from './views';

interface Env extends ViewsEnv {
  ASSETS: { fetch(req: Request | URL): Promise<Response> };
}

export default {
  fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (/^\/views\/?$/.test(pathname)) return views(request, env);
    if (pathname !== '/api/hit') return env.ASSETS.fetch(request);
    return request.method === 'POST' ? hit(request, env) : Response.json({ error: 'Use POST' }, { status: 405 });
  },
};
