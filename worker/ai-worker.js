// Keeper Desk – KI-Zugang (Cloudflare Worker)
// Prüft die Firebase-Anmeldung und leitet die Anfrage an die Anthropic-API weiter.
// Der API-Schlüssel liegt nur als Secret ANTHROPIC_KEY im Worker, nie in der App.
const PROJECT = 'keeper-desk-abecd';
const ORIGIN = 'https://jasko1616.github.io';
const BOSS = 'fejzicjasko372@gmail.com';
const MEMBERS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/config/members';
const MODEL = 'claude-sonnet-5-5';
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

// Standards & Wechsel (standards-wechsel.com) darf die KI ebenfalls nutzen – mit eigenem Schlüssel statt Firebase-Login
const SW_ORIGINS = ['https://standards-wechsel.com', 'https://www.standards-wechsel.com'];
const KD_ORIGINS = [ORIGIN, 'https://keeper-desk.de', 'https://www.keeper-desk.de'];
const SW_HASH = '84f05b80c3a8c450b9f041d385f46226eda68b58349ad3a4515c43f065ed7ce5';
let cors = {};
const setCors = req => { const o = req.headers.get('origin') || ''; cors = { 'Access-Control-Allow-Origin': (SW_ORIGINS.includes(o) || KD_ORIGINS.includes(o)) ? o : ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, content-type, x-sw-key', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' }; };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', ...cors } });
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

let keyCache = { at: 0, keys: {} };
async function keys() {
  if (Date.now() - keyCache.at < 3600e3 && Object.keys(keyCache.keys).length) return keyCache.keys;
  const r = await fetch(JWKS); const { keys: list } = await r.json(); const out = {};
  for (const k of list) out[k.kid] = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  keyCache = { at: Date.now(), keys: out }; return out;
}
async function verify(tok) {
  const [h, p, s] = String(tok || '').split('.'); if (!s) throw new Error('kein Token');
  const head = JSON.parse(new TextDecoder().decode(b64u(h))), body = JSON.parse(new TextDecoder().decode(b64u(p)));
  const k = (await keys())[head.kid]; if (!k || head.alg !== 'RS256') throw new Error('Schlüssel unbekannt');
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, b64u(s), new TextEncoder().encode(h + '.' + p));
  const now = Date.now() / 1000;
  if (!ok || body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || body.exp < now || body.iat > now + 300) throw new Error('Token ungültig');
  if (!body.email_verified) throw new Error('E-Mail nicht bestätigt');
  const mail = String(body.email).toLowerCase();
  if (mail !== BOSS) {
    // Freigabeliste aus Firebase lesen (mit dem Token des Nutzers – die Regeln erlauben das Lesen für angemeldete Nutzer)
    const r = await fetch(MEMBERS, { headers: { authorization: 'Bearer ' + tok } });
    const d = r.ok ? await r.json() : {};
    if (!(d.fields && d.fields[mail])) throw new Error('nicht freigeschaltet');
  }
  return body;
}

export default {
  async fetch(req, env) {
    setCors(req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ error: 'nur POST' }, 405);
    const swKey = req.headers.get('x-sw-key');
    if (swKey) { if (!SW_ORIGINS.includes(req.headers.get('origin') || '') || await sha(swKey) !== SW_HASH) return json({ error: 'auth', detail: 'Standards-Schlüssel falsch' }, 401); }
    else { try { await verify((req.headers.get('authorization') || '').replace(/^Bearer /, '')); }
    catch (e) { return json({ error: 'auth', detail: e.message }, 401); } }
    let prompt = '';
    try { prompt = String((await req.json()).prompt || '').slice(0, 60000); } catch { }
    if (!prompt) return json({ error: 'leer' }, 400);
    if (!env.ANTHROPIC_KEY) return json({ error: 'kein API-Schlüssel hinterlegt' }, 500);
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.MODEL || MODEL, max_tokens: 8000, messages: [{ role: 'user', content: prompt + '\n\nAntworte ausschließlich mit einem gültigen JSON-Objekt, ohne Text davor oder danach.' }] })
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: 'anthropic', status: r.status, detail: out && out.error && out.error.message }, 502);
    const text = (out.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return json({ text });
  }
};
