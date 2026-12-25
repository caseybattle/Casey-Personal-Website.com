// Takes a seat request from battlelabs.co and files it in Casey's own Google Form ("New Project Inquiry").
const FORM = process.env.SEAT_FORM_URL || 'https://docs.google.com/forms/d/e/1FAIpQLSeHwsvqqQefhJRIaQpg9qwYXcVyx0D-Q7corOBHH12bDbzEtw/formResponse';
const CLASS = 'Class seat request: Sat, January 9, 11 AM to 1 PM Eastern, $49';
const clean = (v, n) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, n);
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false });
  if (clean(b.website, 50)) return res.status(200).json({ ok: true }); // hidden box that only bots fill in
  const name = clean(b.name, 120), email = clean(b.email, 200), stuck = clean(b.stuck, 3000);
  if (!name || !stuck || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok: false });
  const f = new URLSearchParams({
    'entry.1043560953': 'Battlelabs.co', 'entry.611908730': name, 'entry.1847535132': email,
    'entry.259762019': 'Other (Please specify below)', 'entry.2071675749': CLASS, 'entry.1993641716': stuck,
    fvv: '1', pageHistory: '0', submissionTimestamp: '-1',
  });
  try {
    const r = await fetch(FORM, { method: 'POST', body: f, signal: AbortSignal.timeout(9000) });
    const html = await r.text();
    // Google shows the form again when it refuses an answer, and a page with no form when it saved it.
    if (!r.ok || /<form[^>]+formResponse/i.test(html)) throw new Error('not saved, status ' + r.status);
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('seat request failed:', e.message); return res.status(502).json({ ok: false }); }
}
