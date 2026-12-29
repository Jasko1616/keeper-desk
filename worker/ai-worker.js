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
async function verify(tok, help) {
  const [h, p, s] = String(tok || '').split('.'); if (!s) throw new Error('kein Token');
  const head = JSON.parse(new TextDecoder().decode(b64u(h))), body = JSON.parse(new TextDecoder().decode(b64u(p)));
  const k = (await keys())[head.kid]; if (!k || head.alg !== 'RS256') throw new Error('Schlüssel unbekannt');
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, b64u(s), new TextEncoder().encode(h + '.' + p));
  const now = Date.now() / 1000;
  if (!ok || body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || body.exp < now || body.iat > now + 300) throw new Error('Token ungültig');
  if (!body.email_verified) throw new Error('E-Mail nicht bestätigt');
  const mail = String(body.email).toLowerCase();
  body.unlimited = false;
  if (mail === BOSS) { body.unlimited = true; return body; }
  // Jasis Stammbereich (Kollegen): Freigabeliste lesen – unbegrenzt
  const r = await fetch(MEMBERS, { headers: { authorization: 'Bearer ' + tok } });
  const d = r.ok ? await r.json() : {};
  if (d.fields && d.fields[mail]) { body.unlimited = true; return body; }
  // Neue Bereiche: Abo prüfen (Vollpaket, Verein oder laufende Testphase) – mit Monatslimit
  const uid = body.user_id || body.sub;
  const ud = await fsGet(tok, 'users/' + uid);
  const ws = ud && (ud.ws || ud.own);
  if (!ws) throw new Error('nicht freigeschaltet');
  if (help) return body;
  const meta = await fsGet(tok, 'w/' + ws + '/config/meta');
  if (!meta) throw new Error('nicht freigeschaltet');
  const plan = meta.plan, trialOk = plan === 'trial' && Number(meta.trialEnd || 0) > Date.now();
  if (!(plan === 'voll' || plan === 'verein' || trialOk)) throw Object.assign(new Error('Die KI ist im Vollpaket enthalten.'), { code: 'plan' });
  return body;
}

// ---------- Firestore (mit dem Token des Nutzers; die Regeln entscheiden) ----------
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/';
function val(v) { if (!v) return undefined; if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return Number(v.integerValue); if ('doubleValue' in v) return v.doubleValue; if ('booleanValue' in v) return v.booleanValue; if ('nullValue' in v) return null; if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)])); return undefined; }
async function fsGet(tok, path) { const r = await fetch(FS + path, { headers: { authorization: 'Bearer ' + tok } }); if (!r.ok) return null; const d = await r.json(); return Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)])); }

// ---------- Monatslimit: usage/{uid} = {y, mo, n}; die Regeln erlauben nur +1 im aktuellen Monat ----------
const LIMIT = 50;
async function useQuota(tok, uid) {
  const now = new Date(), y = now.getUTCFullYear(), mo = now.getUTCMonth() + 1; // Firestore-Regeln: request.time.month() ist 1–12 (UTC)
  const cur = await fsGet(tok, 'usage/' + uid);
  const same = cur && cur.y === y && cur.mo === mo;
  const n = same ? Number(cur.n || 0) : 0;
  if (n >= LIMIT) return { ok: false, left: 0 };
  const r = await fetch(FS + 'usage/' + uid + '?updateMask.fieldPaths=y&updateMask.fieldPaths=mo&updateMask.fieldPaths=n', {
    method: 'PATCH', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { y: { integerValue: String(y) }, mo: { integerValue: String(mo) }, n: { integerValue: String(n + 1) } } }),
  });
  if (!r.ok) throw new Error('Zähler konnte nicht gespeichert werden (' + r.status + ')');
  return { ok: true, left: LIMIT - (n + 1) };
}


// ---------- Hilfe-Assistent: Fragen zur Bedienung (alle Abo-Stufen), Tageslimit über helpusage/{uid} ----------
const HELP_LIMIT = 25;
const HELP_MODEL = 'claude-haiku-5-5';
async function useHelpQuota(tok, uid) {
  const now = new Date(), y = now.getUTCFullYear(), mo = now.getUTCMonth() + 1, d = now.getUTCDate();
  const cur = await fsGet(tok, 'helpusage/' + uid);
  const same = cur && cur.y === y && cur.mo === mo && cur.d === d;
  const n = same ? Number(cur.n || 0) : 0;
  if (n >= HELP_LIMIT) return { ok: false, left: 0 };
  const r = await fetch(FS + 'helpusage/' + uid + '?updateMask.fieldPaths=y&updateMask.fieldPaths=mo&updateMask.fieldPaths=d&updateMask.fieldPaths=n', {
    method: 'PATCH', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { y: { integerValue: String(y) }, mo: { integerValue: String(mo) }, d: { integerValue: String(d) }, n: { integerValue: String(n + 1) } } }),
  });
  if (!r.ok) throw new Error('Zähler konnte nicht gespeichert werden (' + r.status + ')');
  return { ok: true, left: HELP_LIMIT - (n + 1) };
}
const HELP_TEXT = `Du bist die Hilfe von Keeper Desk, einer Web-App für Torwarttrainer (keeper-desk.de). Du beantwortest Fragen zur Bedienung, zu Abos und zu Problemen. Antworte kurz, freundlich und konkret (2–6 Sätze oder eine kurze nummerierte Schrittfolge), duze die Person. Nenne die genauen Namen von Menüs und Knöpfen. Erfinde nichts: Wenn du etwas nicht sicher weißt oder es nicht in dieser Anleitung steht, sag das offen und empfiehl den Link „Frage an Keeper Desk senden“ unten im Hilfe-Fenster (geht an info@keeper-desk.de). Antworte nur zu Keeper Desk; bei anderen Themen (z. B. allgemeines Torwarttraining, Rechtsfragen) sag kurz, dass du nur bei der Bedienung hilfst – für Trainingsideen gibt es im Vollpaket den KI-Assistenten. Frage nie nach Passwörtern oder Zahlungsdaten. Keine Markdown-Überschriften, höchstens einfache Aufzählungen mit „–“ oder „1.“.

AUFBAU DER APP
– Läuft im Browser (Laptop, Tablet, Handy), kein App-Store nötig. Am Handy kann man sie über das Teilen-/Browser-Menü „Zum Home-Bildschirm hinzufügen“ wie eine App ablegen.
– Hauptmenü (am Laptop oben, am Handy unten): Heute, Trainingsformen, Training planen, Übersicht, Tabelle/Spielplan, Analyse, Torhüter, Leistungsdaten. Am Handy heißen manche Punkte kürzer (z. B. „Formen“, „Planen“).
– Oben rechts: Zahnrad = Einstellungen (Design: Farben, Muster, Schrift), Pfeil „Neu laden“, Sprachumschalter DE/EN, Personen-Symbol = Mein Konto.
– Unten links ein kleiner Hinweis zum Abo („Test: noch X Tage“ oder „Abo: Basis“ usw.).

FUNKTIONEN
– Heute: Tagesübersicht, Training heute, Belastung dieser Woche, „Lange nicht trainiert“, Knopf „Wochenbericht (PDF)“ und „+ Training planen“.
– Trainingsformen: der eigene Übungskatalog. „+ Neue Übung“ öffnet das Formular; dort „Grafik zeichnen“ für die Skizze (Spielfeld wählen, Torhüter/Spieler/Material setzen, Pass, Schuss, Flanke, Laufweg ziehen, Ablauf Schritt für Schritt). „✦ Übung mit KI erstellen“ erstellt eine Übung mit der KI (nur Vollpaket/Verein/Testphase). Filter nach Schwerpunkt, Suche.
– Training planen: Einheit zusammenstellen – Übungen aus dem Katalog mit „+“ hinzufügen, Durchgänge, Minuten und Pausen einstellen, Torhüter auswählen, Datum, Spieltag (MD-4 bis MD+1) und Uhrzeit. Speichern geht automatisch. „PDF herunterladen“, „Drucken“ oder „Als Text kopieren“ für den Platz. Nach dem Training: Anstrengung 0–10 je Torhüter eintragen (daraus wird die Belastung berechnet, „Wie wird gemessen?“ erklärt es). Video der Einheit: YouTube-Link einfügen oder „Aus YouTube wählen“.
– Übersicht: Monatskalender aller Einheiten und Spiele, Tag antippen öffnet oder plant eine Einheit. Wochenbericht als PDF.
– Tabelle/Spielplan: eigene Mannschaft eintragen; Spielplan aus fussball.de einfügen (auf fussball.de die Seite der Mannschaft → „Spielplan“ öffnen, kopieren und einfügen). Für Profi-Ligen automatisch.
– Analyse: Gegentor-Analyse – vom Gegentor zur passenden Übung.
– Torhüter: Profile mit Stärken, Schwächen, Belastung und Entwicklung. „Torhüter anlegen“ fügt einen neuen hinzu. „Übung für Schwächen“ schlägt passende Übungen vor.
– Leistungsdaten: Import von Leistungsdaten (z. B. IMPECT-, Catapult-Exporte) und Spielbewertungen.
– PDFs: In der kostenlosen Stufe steht unten ein kleiner Keeper-Desk-Hinweis, ab Basis nicht.

MEIN KONTO (Personen-Symbol oben rechts)
– Profilbild und Name ändern, Abo-Bereich, YouTube verbinden (mit Schritt-für-Schritt-Anleitung „So richtest du YouTube ein“), „Konto löschen“ ganz unten.
– YouTube: „YouTube verbinden“ → mit dem eigenen Google-Konto anmelden und zustimmen. Videos werden „nicht gelistet“ hochgeladen. Für Videos über 15 Minuten muss der YouTube-Kanal einmal bestätigt werden (Telefonnummer, in YouTube Studio unter Einstellungen → Kanal → Funktionsberechtigung) – das erklärt die Anleitung im Konto. YouTube ist im Vollpaket und Verein enthalten.

TEAM / VEREIN
– Trainer einladen geht nur mit dem Abo „Verein“: in der Leiste „Bereich:“ oben auf „+ Trainer“ → Name und E-Mail eintragen, Rolle „Trainer“ oder „Beobachter (z. B. NLZ-Leitung)“ wählen → „Einladung senden“. Die Person bekommt eine Mail mit Link, legt ein Passwort fest und ist automatisch im Bereich.
– Verein: bis 5 Trainer plus 2 kostenlose Beobachter. Beobachter können alles ansehen und PDF-Berichte laden, aber nichts ändern.
– Im Verein gibt es einen Team-Chat (Knopf „Chat“ unten rechts) und einen gemeinsamen Bereich mit Logo.

ABOS UND PREISE (Endpreise, Kleinunternehmer – keine Umsatzsteuer ausgewiesen)
– Testphase: 14 Tage kostenlos mit allen Funktionen des Vollpakets, ohne Zahlungsdaten.
– Kostenlos (nach der Testphase ohne Abo): bis 10 Übungen, 1 Torhüter, keine Einheiten, PDF mit Hinweis.
– Basis: 5,99 € im Monat oder 59,90 € im Jahr – unbegrenzt Übungen und Einheiten, bis 5 Torhüter, Wochenplaner, PDF ohne Hinweis.
– Vollpaket: 9,99 € im Monat oder 99,90 € im Jahr – alles aus Basis plus KI-Assistent (50 Anfragen im Monat), YouTube, Belastung, Entwicklung, eigenes Design, Übungsbibliothek, unbegrenzt Torhüter.
– Verein: 39,99 € im Monat oder 399,90 € im Jahr – Vollpaket für bis zu 5 Trainer plus 2 kostenlose Beobachter, Vereinsbereich mit Logo, Chat und Rechten; weitere Trainerplätze 6,99 €/Monat bzw. 69,90 €/Jahr.
– Abo wählen: Mein Konto → Abo → „Abo wählen“ (bezahlt wird sicher über Stripe). Nur der Admin des Bereichs kann das Abo verwalten.
– Kündigen, Zahlungsart ändern, Rechnungen: Mein Konto → „Abo verwalten oder kündigen“ (Stripe-Kundenportal). Monatsabos enden zum Monatsende, Jahresabos zum Ende des Abo-Jahres. Alternativ: keeper-desk.de/kuendigen.html.
– Konto löschen (Mein Konto, ganz unten): beendet ein laufendes Abo sofort und löscht alle eigenen Daten endgültig.

ANMELDUNG UND PROBLEME
– Registrieren: keeper-desk.de → „Kostenlos testen“ → E-Mail, Benutzername, Passwort → Bestätigungsmail öffnen und Link klicken → anmelden. Keine Mail? Spam-Ordner prüfen; beim Anmelden kann man sie neu anfordern.
– Passwort vergessen: auf der Anmeldeseite „Passwort vergessen?“.
– Etwas wird nicht angezeigt oder ist veraltet: oben „Neu laden“ drücken bzw. die Seite neu laden. Erscheint „Neue Version verfügbar“, einmal neu laden.
– Eine Funktion ist gesperrt: Es erscheint ein Hinweis, in welchem Abo sie enthalten ist.
– KI-Kontingent aufgebraucht: 50 Anfragen pro Monat im Vollpaket, am 1. des Monats geht es wieder los.
– Datenschutz: Spieler- und Leistungsdaten sind nur für den eigenen Bereich sichtbar, nie öffentlich.
– Kontakt: info@keeper-desk.de.`;
async function helpAnswer(env, user, tok, body) {
  const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-12)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'leer' }, 400);
  const c = body.ctx || {};
  const situ = `\n\nSITUATION DER PERSON (nur zur Orientierung): Seite „${String(c.page || '').slice(0, 40)}“, Abo „${String(c.plan || '').slice(0, 20)}“`
    + (c.trialLeft != null ? `, Testphase noch ${Number(c.trialLeft) || 0} Tage` : '') + (c.team ? ', gehört zum Stammteam (volles Paket, Abo nicht relevant)' : '')
    + (c.viewer ? ', ist Beobachter (nur ansehen)' : '') + (c.admin ? ', ist Admin des Bereichs' : '') + `, Gerät: ${c.mobile ? 'Handy' : 'Laptop'}.`
    + (c.lang === 'en' ? '\nAntworte auf Englisch; die Menünamen heißen in der englischen Ansicht ähnlich, nenne sie auf Englisch.' : '\nAntworte auf Deutsch.');
  let left = null;
  if (!user.unlimited) {
    try { const q = await useHelpQuota(tok, user.user_id || user.sub); if (!q.ok) return json({ error: 'limit', detail: 'Für heute sind die ' + HELP_LIMIT + ' Hilfe-Fragen aufgebraucht. Morgen geht es weiter – oder schreib uns an info@keeper-desk.de.' }, 429); left = q.left; }
    catch (e) { return json({ error: 'quota', detail: e.message }, 500); }
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.HELP_MODEL || HELP_MODEL, max_tokens: 700, system: HELP_TEXT + situ, messages: msgs })
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) return json({ error: 'anthropic', status: r.status, detail: 'Die Hilfe ist gerade nicht erreichbar. Bitte später noch einmal versuchen.' }, 502);
  const text = (out.content || []).filter(x => x.type === 'text').map(x => x.text).join('').trim();
  const u = out.usage || {};
  console.log(JSON.stringify({ hilfe: 1, uid: user.user_id || user.sub, in: u.input_tokens, out: u.output_tokens, left }));
  return json({ text, left });
}

export default {
  async fetch(req, env) {
    setCors(req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ error: 'nur POST' }, 405);
    const swKey = req.headers.get('x-sw-key');
    if (swKey) { if (!SW_ORIGINS.includes(req.headers.get('origin') || '') || await sha(swKey) !== SW_HASH) return json({ error: 'auth', detail: 'Standards-Schlüssel falsch' }, 401); }
    let user = null, tok = '', body = {};
    try { body = await req.json(); } catch { }
    const help = !swKey && body && body.mode === 'help';
    if (!swKey) { tok = (req.headers.get('authorization') || '').replace(/^Bearer /, ''); try { user = await verify(tok, help); }
    catch (e) { return json({ error: e.code === 'plan' ? 'plan' : 'auth', detail: e.message }, e.code === 'plan' ? 403 : 401); } }
    if (help) { if (!env.ANTHROPIC_KEY) return json({ error: 'kein API-Schlüssel hinterlegt' }, 500); return helpAnswer(env, user, tok, body); }
    let prompt = String((body && body.prompt) || '').slice(0, 60000);
    if (!prompt) return json({ error: 'leer' }, 400);
    if (!env.ANTHROPIC_KEY) return json({ error: 'kein API-Schlüssel hinterlegt' }, 500);
    // Kurze Anfragen (z. B. Notiz sauber formulieren) zählen nicht, bekommen aber nur eine kurze Antwort
    const small = prompt.length < 4000;
    let left = null;
    if (user && !user.unlimited && !small) {
      try { const q = await useQuota(tok, user.user_id || user.sub); if (!q.ok) return json({ error: 'limit', detail: 'Dein KI-Kontingent für diesen Monat (' + LIMIT + ' Anfragen) ist aufgebraucht. Am 1. geht es wieder los.', left: 0 }, 429); left = q.left; }
      catch (e) { return json({ error: 'quota', detail: e.message }, 500); }
    }
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.MODEL || MODEL, max_tokens: small ? 1500 : 8000, messages: [{ role: 'user', content: prompt + '\n\nAntworte ausschließlich mit einem gültigen JSON-Objekt, ohne Text davor oder danach.' }] })
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: 'anthropic', status: r.status, detail: out && out.error && out.error.message }, 502);
    const text = (out.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    // Kostenprotokoll (Cloudflare → Worker → Beobachtbarkeit/Logs): Sonnet 5.5 = 2 $ / 10 $ pro Mio. Tokens
    const u = out.usage || {}; const usd = ((u.input_tokens || 0) * 2 + (u.output_tokens || 0) * 10) / 1e6;
    console.log(JSON.stringify({ ki: 1, who: user ? (user.unlimited ? 'stamm' : 'abo') : 'sw', uid: user && (user.user_id || user.sub), small, in: u.input_tokens, out: u.output_tokens, usd: Math.round(usd * 10000) / 10000, left }));
    return json({ text, left });
  }
};
