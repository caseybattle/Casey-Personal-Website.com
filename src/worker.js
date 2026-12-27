// Serves battlelabs.co on Cloudflare: the files in public/, the class sign-up form, and a few old addresses.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeHwsvqqQefhJRIaQpg9qwYXcVyx0D-Q7corOBHH12bDbzEtw/formResponse';
const CLASS = 'Class seat request: Sat, January 9, 11 AM to 1 PM Eastern, $49';
const PAGES = ['/live-ai-class', '/claude-animation-prompts', '/about', '/videos'];
const clean = (v, n) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, n);
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });

async function seat(req, env) {
  if (req.method !== 'POST') return json({ ok: false }, 405, { Allow: 'POST' });
  let b = null;
  try { b = await req.json(); } catch {}
  if (!b || typeof b !== 'object') return json({ ok: false }, 400);
  if (clean(b.website, 50)) return json({ ok: true }); // hidden box that only bots fill in
  const name = clean(b.name, 120), email = clean(b.email, 200), stuck = clean(b.stuck, 3000);
  if (!name || !stuck || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false }, 400);
  const body = new URLSearchParams({
    'entry.1043560953': 'Battlelabs.co', 'entry.611908730': name, 'entry.1847535132': email,
    'entry.259762019': 'Other (Please specify below)', 'entry.2071675749': CLASS, 'entry.1993641716': stuck,
    fvv: '1', pageHistory: '0', submissionTimestamp: '-1',
  });
  try {
    const r = await fetch(env.SEAT_FORM_URL || FORM, { method: 'POST', body, signal: AbortSignal.timeout(9000) });
    const html = await r.text();
    // Google shows the form again when it refuses an answer, and a page with no form when it saved it.
    if (!r.ok || /<form[^>]+formResponse/i.test(html)) throw new Error('not saved, status ' + r.status);
    return json({ ok: true });
  } catch (e) { console.error('seat request failed:', e.message); return json({ ok: false }, 502); }
}

// iPhones only play video when the server can send it in pieces.
async function video(req, env) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
  const h = new Headers(req.headers); h.delete('Range');
  const r = await env.ASSETS.fetch(new Request(req.url, { method: req.method, headers: h }));
  if (r.status !== 200 || !(r.headers.get('Content-Type') || '').startsWith('video/')) return r;
  const out = new Headers(r.headers); out.set('Accept-Ranges', 'bytes');
  if (!range || (!range[1] && !range[2]) || req.method !== 'GET') return new Response(r.body, { status: 200, headers: out });
  const buf = await r.arrayBuffer(), size = buf.byteLength;
  let from = range[1] ? +range[1] : Math.max(0, size - +range[2]), to = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
  if (from >= size || from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  out.set('Content-Range', `bytes ${from}-${to}/${size}`); out.set('Content-Length', String(to - from + 1));
  return new Response(buf.slice(from, to + 1), { status: 206, headers: out });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (url.hostname === 'battlelabs.co') { url.protocol = 'https:'; url.hostname = 'www.battlelabs.co'; return Response.redirect(url.href, 308); }
    if (url.hostname === 'www.battlelabs.co' && url.protocol === 'http:') { url.protocol = 'https:'; return Response.redirect(url.href, 308); }
    if (p === '/api/seat') return seat(req, env);
    if (p.startsWith('/video/')) return video(req, env);
    const get = f => env.ASSETS.fetch(new Request(url.origin + f, req));
    if (p === '/') return get('/index.html');
    const page = p.replace(/\/$/, '');
    // The prompts page used to be at /robots, and links on Facebook still point there.
    if (page === '/robots' || page === '/prompts') return Response.redirect(url.origin + '/claude-animation-prompts' + url.search, 301);
    if (PAGES.includes(page)) return get(page + '/index.html');
    const r = await get('/404.html');
    return new Response(r.body, { status: 404, headers: r.headers });
  },
};
