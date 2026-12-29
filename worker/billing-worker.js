// Keeper Desk – Abo-Worker (Stripe Checkout, Kundenportal, Webhook)
// Secrets (in Cloudflare selbst eintragen, NIE ins Repo):
//   STRIPE_SECRET        sk_test_… bzw. live sk_live_… / eingeschränkt rk_live_…
//   STRIPE_WEBHOOK_SECRET whsec_…
//   FB_SA_EMAIL          client_email des Firebase-Dienstkontos
//   FB_SA_KEY            private_key des Dienstkontos (PEM, mit \n)
// Variablen: FB_PROJECT (keeper-desk-abecd), FB_API_KEY (öffentlicher Web-API-Key)

const ORIGINS = ['https://keeper-desk.de', 'https://www.keeper-desk.de', 'http://localhost:8793'];
const APP = 'https://keeper-desk.de/';
const BASE_SEATS = 5;

// Preise: Sandbox (sk_test_…) und Live (sk_live_…). Welche gelten, entscheidet der hinterlegte Schlüssel.
const TEST_PRICES = {
  basis:  { month: 'price_1UqeK1CP1EAQPABiXt0DaygI', year: 'price_1UqeK1CP1EAQPABirSioeIc5' },
  voll:   { month: 'price_1UqeKjCP1EAQPABiixXeLra4', year: 'price_1UqeKjCP1EAQPABiXVdg8eWz' },
  verein: { month: 'price_1UqeLBCP1EAQPABiOAkU75xq', year: 'price_1UqeLBCP1EAQPABiMXyNEkMk' },
  seat:   { month: 'price_1UqeLaCP1EAQPABiiVpeJz4o', year: 'price_1UqeLaCP1EAQPABinlWx5eP3' },
};
const LIVE_PRICES = {
  basis:  { month: 'price_1UrmPECGMVdGHu4R44F637Xr', year: 'price_1UrmPFCGMVdGHu4RjRVYNgA5' },
  voll:   { month: 'price_1UrmPFCGMVdGHu4RJdaVFaM4', year: 'price_1UrmPFCGMVdGHu4RCekkPRqP' },
  verein: { month: 'price_1UrmPJCGMVdGHu4RvLzNlRBK', year: 'price_1UrmPICGMVdGHu4RtHfb6tQb' },
  seat:   { month: 'price_1UrmPECGMVdGHu4RnoRin0qI', year: 'price_1UrmPECGMVdGHu4RbshKQZrY' },
};
const isLive = env => /^(sk|rk)_live_/.test(String(env.STRIPE_SECRET || ''));
const pricesFor = env => isLive(env) ? LIVE_PRICES : TEST_PRICES;
// Abo-Daten im Bereich gelten nur, wenn sie aus demselben Stripe-Modus stammen (alte Sandbox-Daten werden live ignoriert)
const sameMode = (env, meta) => !!(meta && meta.stripeLive) === isLive(env);
const subOf = (env, meta) => sameMode(env, meta) ? meta : {};
const PLAN_OF = {};
for (const P of [TEST_PRICES, LIVE_PRICES])
  for (const [plan, p] of Object.entries(P)) { PLAN_OF[p.month] = plan; PLAN_OF[p.year] = plan; }

function cors(req) {
  const o = req.headers.get('origin') || '';
  return {
    'access-control-allow-origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization',
    'vary': 'origin',
  };
}
const json = (req, data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...cors(req) } });

// ---------- Stripe ----------
function form(obj, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === 'object') form(v, key, out); else out.append(key, String(v));
  }
  return out;
}
async function stripe(env, method, path, body) {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method,
    headers: { authorization: 'Bearer ' + env.STRIPE_SECRET, 'content-type': 'application/x-www-form-urlencoded' },
    body: body ? form(body) : undefined,
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.message || 'Stripe-Fehler');
  return d;
}
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function verifyStripe(env, raw, header) {
  const parts = Object.fromEntries((header || '').split(',').map((p) => p.split('=')));
  const sigs = (header || '').split(',').filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!parts.t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(parts.t + '.' + raw)));
  return sigs.includes(mac);
}

// ---------- Firebase ----------
async function fbUser(env, idToken) {
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + env.FB_API_KEY, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }),
  });
  if (!r.ok) return null;
  const u = (await r.json()).users?.[0];
  return u ? { uid: u.localId, email: (u.email || '').toLowerCase() } : null;
}
const b64u = (s) => btoa(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
let tokenCache = null;
async function googleToken(env) {
  if (tokenCache && tokenCache.exp > Date.now() + 60000) return tokenCache.tok;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({
    iss: env.FB_SA_EMAIL, scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const pem = env.FB_SA_KEY.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claim));
  const jwt = head + '.' + claim + '.' + b64u(String.fromCharCode(...new Uint8Array(sig)));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  const d = await r.json();
  if (!d.access_token) throw new Error('Google-Token fehlgeschlagen');
  tokenCache = { tok: d.access_token, exp: Date.now() + d.expires_in * 1000 };
  return d.access_token;
}
const docUrl = (env, path) => `https://firestore.googleapis.com/v1/projects/${env.FB_PROJECT}/databases/(default)/documents/${path}`;
function fromFs(v) {
  if (!v) return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFs(x)]));
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFs);
  return undefined;
}
function toFs(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: String(v) };
}
async function getDoc(env, path) {
  const r = await fetch(docUrl(env, path), { headers: { authorization: 'Bearer ' + await googleToken(env) } });
  if (r.status === 404) return null;
  const d = await r.json();
  return Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, fromFs(v)]));
}
async function patchDoc(env, path, data) {
  const mask = Object.keys(data).map((k) => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toFs(v)]));
  const r = await fetch(docUrl(env, path) + '?' + mask, {
    method: 'PATCH', headers: { authorization: 'Bearer ' + await googleToken(env), 'content-type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error('Firestore-Schreiben fehlgeschlagen: ' + r.status);
}
async function createDoc(env, coll, data) {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toFs(v)]));
  const r = await fetch(docUrl(env, coll), {
    method: 'POST', headers: { authorization: 'Bearer ' + await googleToken(env), 'content-type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error('Firestore-Anlegen fehlgeschlagen: ' + r.status);
  return (await r.json()).name.split('/').pop();
}
// ---------- Konto löschen ----------
const BOSS = 'fejzicjasko372@gmail.com';
const DOCS = (env) => `projects/${env.FB_PROJECT}/databases/(default)/documents`;
async function fsPost(env, url, body) {
  const r = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer ' + await googleToken(env), 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('Firestore ' + r.status + ': ' + (await r.text()).slice(0, 200));
  return r.json();
}
// Alle Dokumente unter einem Pfad (auch in Unterordnern), nur die Namen
async function namesUnder(env, parent) {
  const rows = await fsPost(env, docUrl(env, parent) + ':runQuery', { structuredQuery: { from: [{ allDescendants: true }], select: { fields: [{ fieldPath: '__name__' }] } } });
  return rows.map((x) => x.document?.name).filter(Boolean);
}
async function namesWhere(env, coll, field, value) {
  const rows = await fsPost(env, `https://firestore.googleapis.com/v1/${DOCS(env)}:runQuery`, { structuredQuery: {
    from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: value } } }, select: { fields: [{ fieldPath: '__name__' }] } } });
  return rows.map((x) => x.document?.name).filter(Boolean);
}
async function deleteNames(env, names) {
  for (let i = 0; i < names.length; i += 450) {
    await fsPost(env, `https://firestore.googleapis.com/v1/${DOCS(env)}:commit`, { writes: names.slice(i, i + 450).map((n) => ({ delete: n })) });
  }
  return names.length;
}
const full = (env, path) => `${DOCS(env)}/${path}`;
async function removeField(env, path, key) {
  const fp = '`' + key.replace(/\\/g, '\\\\').replace(/`/g, '\\`') + '`';
  const r = await fetch(docUrl(env, path) + '?updateMask.fieldPaths=' + encodeURIComponent(fp) + '&currentDocument.exists=true', {
    method: 'PATCH', headers: { authorization: 'Bearer ' + await googleToken(env), 'content-type': 'application/json' }, body: JSON.stringify({ fields: {} }) });
  if (!r.ok && r.status !== 404) throw new Error('Mitglied austragen fehlgeschlagen: ' + r.status);
}
async function deleteAccount(env, req, body) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const user = tok && await fbUser(env, tok);
  if (!user) return { status: 403, error: 'Anmeldung ungültig' };
  if (user.email === BOSS) return { status: 403, error: 'Das Hauptkonto kann nicht gelöscht werden.' };
  const root = await getDoc(env, 'config/members');
  if (root && root[user.email]) return { status: 403, error: 'Dein Zugang gehört zu Jasis Bereich – bitte wende dich an ihn.' };
  const ud = await getDoc(env, 'users/' + user.uid) || {};
  const own = validWs(ud.own) ? ud.own : '';
  const names = new Set(), probe = !!body.probe;
  let cancelled = '', ownDeleted = false;
  if (own) {
    const meta = await getDoc(env, `w/${own}/config/meta`) || {};
    const mem = await getDoc(env, `w/${own}/config/members`) || {};
    if (meta.admin === user.uid) {
      const others = Object.keys(mem).filter((e) => e !== user.email);
      if (others.length && !body.mitMitgliedern) return { status: 409, error: 'mitglieder', n: others.length };
      // Abo sofort beenden, bevor irgendetwas gelöscht wird
      if (!probe && sameMode(env, meta) && meta.stripeSub && ['active', 'trialing', 'past_due', 'unpaid', 'incomplete'].includes(meta.subStatus)) {
        try { await stripe(env, 'DELETE', 'subscriptions/' + meta.stripeSub); }
        catch (e) { if (!/No such subscription|canceled/i.test(e.message)) throw e; }
        cancelled = meta.stripeSub;
      }
      (await namesUnder(env, 'w/' + own)).forEach((n) => names.add(n));
      names.add(full(env, 'w/' + own));
      (await namesWhere(env, 'invites', 'ws', own)).forEach((n) => names.add(n));
      ownDeleted = true;
    } else if (mem[user.email] && !probe) {
      await removeField(env, `w/${own}/config/members`, user.email);
    }
  }
  // Mitglied in einem fremden Verein: austragen und die eigenen Trainerdaten dort löschen
  if (validWs(ud.ws) && ud.ws !== own) {
    const mem = await getDoc(env, `w/${ud.ws}/config/members`) || {};
    const mid = mem[user.email];
    if (mid && /^[A-Za-z0-9_-]{2,64}$/.test(mid)) {
      (await namesUnder(env, `w/${ud.ws}/trainers/${mid}`)).forEach((n) => names.add(n));
      names.add(full(env, `w/${ud.ws}/trainers/${mid}`));
      names.add(full(env, `w/${ud.ws}/team/${mid}`)); // Name und Profilbild im Verein
      // Anwesenheit (Fehltage mit Grund, Zusatzspiele) gehört der Person und wird mit gelöscht
      (await namesUnder(env, `w/${ud.ws}/presence/${mid}`)).forEach((n) => names.add(n));
      names.add(full(env, `w/${ud.ws}/presence/${mid}`));
      if (!probe) await removeField(env, `w/${ud.ws}/config/members`, user.email);
    }
  }
  (await namesUnder(env, 'handoff/' + user.email)).forEach((n) => names.add(n));
  ['users/' + user.uid, 'usage/' + user.uid, 'helpusage/' + user.uid, 'invites/' + user.email, 'handoff/' + user.email].forEach((p) => names.add(full(env, p)));
  // Probelauf (nur für Tests): zeigt, was gelöscht würde, ohne etwas zu ändern
  if (probe) return { status: 200, probe: true, ownDeleted, names: [...names].map((x) => x.split('/documents/')[1]) };
  const n = await deleteNames(env, [...names]);
  // Anmeldekonto zuletzt löschen
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${env.FB_PROJECT}/accounts:delete`, {
    method: 'POST', headers: { authorization: 'Bearer ' + await googleToken(env), 'content-type': 'application/json' }, body: JSON.stringify({ localId: user.uid }) });
  let authDeleted = r.ok;
  if (!r.ok) {
    const r2 = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + env.FB_API_KEY, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: tok }) });
    authDeleted = r2.ok;
  }
  console.log(JSON.stringify({ konto_geloescht: user.uid, docs: n, ownDeleted, cancelled, authDeleted }));
  return { status: 200, ok: true, docs: n, cancelled: !!cancelled, authDeleted };
}

const validWs = (ws) => typeof ws === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(ws);

// Nur der Admin seines eigenen Bereichs darf ein Abo abschließen oder verwalten.
async function adminOf(env, req, ws) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!tok || !validWs(ws)) return { err: 'nicht angemeldet' };
  const user = await fbUser(env, tok);
  if (!user) return { err: 'Anmeldung ungültig' };
  const meta = await getDoc(env, `w/${ws}/config/meta`);
  if (!meta) return { err: 'Bereich nicht gefunden' };
  if (meta.admin !== user.uid) return { err: 'nur der Admin kann das Abo verwalten' };
  return { user, meta };
}

// ---------- Abo -> Bereich ----------
async function applySub(env, sub) {
  const ws = sub.metadata?.ws;
  if (!validWs(ws)) return;
  let plan = null, extra = 0;
  for (const it of sub.items?.data || []) {
    const p = PLAN_OF[it.price?.id];
    if (p === 'seat') extra += it.quantity || 0; else if (p) plan = p;
  }
  const active = ['active', 'trialing', 'past_due'].includes(sub.status);
  const data = {
    plan: active && plan ? plan : 'free',
    seats: active && plan === 'verein' ? BASE_SEATS + extra : 0,
    stripeCustomer: sub.customer,
    stripeSub: sub.id,
    subStatus: sub.status,
    stripeLive: sub.livemode === true,
    periodEnd: (sub.current_period_end || sub.items?.data?.[0]?.current_period_end || 0) * 1000,
    // Neuere Stripe-Versionen setzen bei Kündigung cancel_at (Datum) statt cancel_at_period_end
    cancelAtEnd: !!(sub.cancel_at_period_end || sub.cancel_at),
    cancelAt: (sub.cancel_at || 0) * 1000,
    trialUntil: (sub.trial_end || 0) * 1000,
    // Wer ein Abo hatte, verliert beim Kündigen keine Übungen: die 30-Tage-Löschregel gilt nur für Vereinsaustritte.
    graceUntil: 0,
  };
  await patchDoc(env, `w/${ws}/config/meta`, data);
}


// ---------- Nutzer-Übersicht (nur für Jasi) ----------
async function stats(env, req) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const user = tok && await fbUser(env, tok);
  if (!user || user.email !== BOSS) return { status: 403, error: 'nur für Jasi' };
  const gt = await googleToken(env), now = Date.now(), WEEK = 7 * 864e5;
  // alle Anmelde-Konten
  const acc = []; let next = '';
  do {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${env.FB_PROJECT}/accounts:batchGet?maxResults=1000` + (next ? '&nextPageToken=' + encodeURIComponent(next) : ''), { headers: { authorization: 'Bearer ' + gt } });
    if (!r.ok) throw new Error('Konten ' + r.status + ': ' + (await r.text()).slice(0, 150));
    const d = await r.json(); (d.users || []).forEach((u) => acc.push(u)); next = d.nextPageToken || '';
  } while (next);
  const root = await getDoc(env, 'config/members') || {};
  const team = new Set([BOSS, ...Object.keys(root).map((e) => e.toLowerCase())]);
  const users = await fsPost(env, `https://firestore.googleapis.com/v1/${DOCS(env)}:runQuery`, { structuredQuery: { from: [{ collectionId: 'users' }], select: { fields: [{ fieldPath: 'own' }, { fieldPath: 'ws' }] } } });
  const withWs = new Set(users.filter((x) => x.document).filter((x) => { const f = x.document.fields || {}; return fromFs(f.own) || fromFs(f.ws); }).map((x) => x.document.name.split('/').pop()));
  const cfg = await fsPost(env, `https://firestore.googleapis.com/v1/${DOCS(env)}:runQuery`, { structuredQuery: { from: [{ collectionId: 'config', allDescendants: true }] } });
  const plans = { trial: 0, trialAbgelaufen: 0, basis: 0, voll: 0, verein: 0, free: 0 };
  let bereiche = 0;
  for (const x of cfg) {
    const n = x.document?.name || '';
    if (!/\/documents\/w\/[^/]+\/config\/meta$/.test(n)) continue;
    const f = Object.fromEntries(Object.entries(x.document.fields || {}).map(([k, v]) => [k, fromFs(v)]));
    if (f.adminEmail === 'review@keeper-desk.de') continue;
    bereiche++;
    const p = f.plan || 'free';
    if (p === 'trial') { if ((f.trialEnd || 0) > now) plans.trial++; else plans.trialAbgelaufen++; }
    else if (plans[p] !== undefined) plans[p]++; else plans.free++;
  }
  const kunden = acc.filter((u) => !team.has((u.email || '').toLowerCase()) && u.email !== 'review@keeper-desk.de');
  const wartend = kunden.filter((u) => !withWs.has(u.localId)).map((u) => ({ email: u.email || '', seit: Number(u.createdAt || 0), bestaetigt: !!u.emailVerified }));
  const last = (u) => Math.max(Number(u.lastLoginAt || 0), Date.parse(u.lastRefreshAt || '') || 0);
  return { status: 200,
    konten: acc.length, team: team.size, kunden: kunden.length, pruef: acc.some((u) => u.email === 'review@keeper-desk.de') ? 1 : 0,
    neu7: kunden.filter((u) => Number(u.createdAt || 0) > now - WEEK).length,
    aktiv7: acc.filter((u) => last(u) > now - WEEK).length,
    bereiche, plans, wartend, stand: now };
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
    if (req.method !== 'POST') return json(req, { error: 'nur POST' }, 405);
    const path = new URL(req.url).pathname;
    try {
      if (path === '/webhook') {
        const raw = await req.text();
        if (!(await verifyStripe(env, raw, req.headers.get('stripe-signature')))) return new Response('bad sig', { status: 400 });
        const ev = JSON.parse(raw);
        const o = ev.data.object;
        if (ev.type === 'checkout.session.completed' && o.subscription) {
          await applySub(env, await stripe(env, 'GET', 'subscriptions/' + o.subscription));
        } else if (ev.type.startsWith('customer.subscription.')) {
          await applySub(env, o);
        }
        return new Response('ok');
      }

      const body = await req.json().catch(() => ({}));

      if (path === '/checkout') {
        const { ws, plan, interval } = body;
        const iv = interval === 'year' ? 'year' : 'month';
        if (!['basis', 'voll', 'verein'].includes(plan)) return json(req, { error: 'unbekanntes Abo' }, 400);
        const extra = plan === 'verein' ? Math.max(0, Math.min(50, parseInt(body.extraSeats, 10) || 0)) : 0;
        const a = await adminOf(env, req, ws);
        if (a.err) return json(req, { error: a.err }, 403);
        const sm = subOf(env, a.meta);
        if (sm.stripeSub && ['active', 'trialing', 'past_due'].includes(sm.subStatus)) {
          return json(req, { error: 'schon ein Abo aktiv – bitte über „Abo verwalten“ ändern' }, 409);
        }
        // Kundenfreundlich: Wer noch in der Testphase ist, zahlt erst ab deren Ende (Stripe verlangt mind. 48 h Vorlauf)
        const tEnd = a.meta.plan === 'trial' ? Number(a.meta.trialEnd || 0) : 0;
        const trialEnd = tEnd - Date.now() > 49 * 3600 * 1000 ? Math.floor(tEnd / 1000) : undefined;
        const items = { 0: { price: pricesFor(env)[plan][iv], quantity: 1 } };
        if (extra) items[1] = { price: pricesFor(env).seat[iv], quantity: extra };
        const s = await stripe(env, 'POST', 'checkout/sessions', {
          mode: 'subscription',
          line_items: items,
          customer: sm.stripeCustomer || undefined,
          customer_email: sm.stripeCustomer ? undefined : a.user.email || undefined,
          client_reference_id: ws,
          metadata: { ws, uid: a.user.uid },
          subscription_data: { metadata: { ws, uid: a.user.uid }, trial_end: trialEnd },
          allow_promotion_codes: 'true',
          billing_address_collection: 'required',
          locale: 'de',
          custom_text: { submit: { message: 'Mit dem Abschluss akzeptierst du die AGB (keeper-desk.de/agb.html) und verlangst, dass Keeper Desk sofort bereitgestellt wird. Dein Widerrufsrecht: keeper-desk.de/widerruf.html' } },
          success_url: APP + '?abo=ok',
          cancel_url: APP + '?abo=abbruch',
        });
        return json(req, { url: s.url });
      }

      // Kündigungsbutton (§ 312k BGB): ohne Anmeldung. Abos zur E-Mail enden zum Ende des bezahlten Zeitraums.
      if (path === '/kuendigen') {
        const str = (v, n) => String(v || '').trim().slice(0, n);
        const d = { name: str(body.name, 120), email: str(body.email, 200).toLowerCase(), art: body.art === 'ausserordentlich' ? 'ausserordentlich' : 'ordentlich',
          grund: str(body.grund, 1000), vertrag: str(body.vertrag, 120) || 'Keeper Desk Abo', zeitpunkt: str(body.zeitpunkt, 20) || 'nächstmöglich' };
        if (!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return json(req, { error: 'Name und E-Mail fehlen' }, 400);
        const ts = Date.now();
        let subs = [];
        try {
          const custs = await stripe(env, 'GET', 'customers?limit=10&email=' + encodeURIComponent(d.email));
          for (const c of custs.data || []) {
            const ss = await stripe(env, 'GET', 'subscriptions?status=all&limit=20&customer=' + c.id);
            for (const sub of ss.data || []) {
              if (!['active', 'trialing', 'past_due'].includes(sub.status)) continue;
              const upd = await stripe(env, 'POST', 'subscriptions/' + sub.id, { cancel_at_period_end: 'true' });
              await applySub(env, upd);
              subs.push(sub.id);
            }
          }
        } catch (e) { subs.push('FEHLER: ' + String(e.message || e).slice(0, 200)); }
        const id = await createDoc(env, 'kuendigungen', { ...d, ts, subs: subs.join(', '), erledigt: false });
        return json(req, { ok: true, ts, id });
      }

      if (path === '/konto-loeschen') {
        if (body.bestaetigung !== 'LÖSCHEN') return json(req, { error: 'Bestätigung fehlt' }, 400);
        const { status, ...out } = await deleteAccount(env, req, body);
        return json(req, out, status);
      }

      if (path === '/statistik') {
        const { status, ...out } = await stats(env, req);
        return json(req, out, status);
      }

      if (path === '/portal') {
        const a = await adminOf(env, req, body.ws);
        if (a.err) return json(req, { error: a.err }, 403);
        const sm = subOf(env, a.meta);
        if (!sm.stripeCustomer) return json(req, { error: 'noch kein Abo abgeschlossen' }, 400);
        const s = await stripe(env, 'POST', 'billing_portal/sessions', { customer: sm.stripeCustomer, return_url: APP });
        return json(req, { url: s.url });
      }

      return json(req, { error: 'unbekannt' }, 404);
    } catch (e) {
      return json(req, { error: String(e.message || e) }, 500);
    }
  },
};
