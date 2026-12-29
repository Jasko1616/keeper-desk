/* Keeper Desk – Sprache (Deutsch / Englisch)
   Deutsch ist die Grundsprache der App. Bei Englisch übersetzt diese Datei die sichtbaren Texte
   (Textknoten und einige Attribute) über ein Wörterbuch. Eingaben der Nutzer (Felder) bleiben unberührt.
   Umschalten lädt die Seite neu. */
(function(){
'use strict';
const KEY='kdLang';
let lang='de';
try{lang=localStorage.getItem(KEY)==='en'?'en':'de';}catch(_){}
window.KD_LANG=lang;
document.documentElement.lang=lang;

/* ---------- Wörterbuch Deutsch -> Englisch ---------- */
const D=Object.create(null);
const add=o=>{for(const k in o)D[k]=o[k];};

/* Torwart-Fachbegriffe (Schwerpunkte, Bereiche, Eigenschaften).
   Quellen: FIFA Training Centre (Goalkeeping), UEFA/FA-Coaching-Material, gängige GK-Coaching-Literatur. */
add({
'Technik':'Technique','Grundtechniken':'Fundamentals','Torverteidigung':'Shot stopping','Raumverteidigung':'Defending the space',
'1 gegen 1':'1v1','1vs1':'1v1','Spieleröffnung':'Distribution','Spielaufbau':'Build-up play','Athletik':'Physical',
'Kopf & Kognition':'Mind & cognition','Kopf & Persönlichkeit':'Mind & personality','Spielformen':'Games',
'Grundstellung':'Set position','Fangtechnik':'Handling & catching','Erster Kontakt':'First contact','Hohe Bälle':'High balls',
'Halbhohe Bälle':'Mid-height balls','Flache Bälle':'Low shots','Aufsetzer':'Bouncing shots','Fausten':'Punching',
'Ablenken':'Parrying & tipping','Fußabwehr':'Foot saves','Tauchen & Fallen':'Diving','Seitliches Fallen':'Collapse dive',
'Fangen im Fallen':'Catching while diving','Ball sichern am Boden':'Securing the ball on the ground',
'Bälle unter den Körper ziehen':'Pulling the ball under the body','Hechtsprung':'Extension dive','Abrollen':'Rolling & safe landing',
'Blocktechnik':'Blocking technique','Kurzer Block':'Close block','Langer Block':'Long barrier','Durchgeschobener Block':'Sliding block',
'Spreizblock / X-Block':'Spread / X-block','Kniebarriere (K-Barrier)':'K-barrier','Sternsprung':'Star jump',
'Doppelparade & Nachreaktion':'Double save & recovery save','Fußarbeit & Schrittarbeit':'Footwork','Sidestep':'Side step (shuffle)',
'Kreuzschritt':'Crossover step','Kreuzschritt-Sprint zum Pfosten':'Crossover sprint to the post','Nachstellschritt & Set-Position':'Shuffle & set',
'Rückwärtsbewegung':'Moving backwards (drop step)','Abdruck & Sprungkraft':'Take-off & jumping power',
'Reaktion':'Reactions','Distanzschüsse':'Long-range shots','Abpraller':'Rebounds','Querpassverteidigung':'Defending cut-backs',
'Spitzer Winkel':'Tight angles','Kurze Ecke / erster Pfosten':'Near post','Zweiter Pfosten & Rückraum':'Far post & cut-back zone',
'Kopfbälle aufs Tor':'Headers on goal','Schüsse aus kurzer Distanz':'Close-range shots','Abgefälschte Bälle':'Deflected shots',
'Lupfer & Heber':'Chips & lobs','Positionierung & Stellungsspiel':'Positioning','Winkelspiel':'Angle play','Elfmeter':'Penalties',
'Abschlusstraining':'Finishing session','Strafraumbeherrschung':'Commanding the box','Flanken & Raumverteidigung':'Crosses & defending the space',
'Tiefe Bälle ablaufen':'Sweeping through balls','Herauslaufen & Abfangen':'Coming off the line & intercepting','Flanken fangen':'Claiming crosses',
'Flanken fausten':'Punching crosses','Standards & Ecken':'Set pieces & corners','Mitspielen als Libero':'Sweeper-keeper play',
'Durchstecker verteidigen':'Defending through balls','Ballannahme & erster Kontakt mit dem Fuß':'Receiving & first touch',
'Erster Kontakt mit dem Fuß':'First touch with the feet','Passspiel kurz':'Short passing','Passspiel lang':'Long passing',
'Flugbälle':'Lofted passes','Schwacher Fuß':'Weaker foot','Spiel unter Druck':'Playing under pressure','Rückpass unter Druck':'Back passes under pressure',
'Ball halten & Tempo rausnehmen':'Holding the ball & slowing the game','Andribbeln':'Driving forward with the ball','Spielverlagerung':'Switching play',
'Umschaltspiel & Konter einleiten':'Transitions & starting counter-attacks','Abstoß & Abwurf':'Goal kicks & throws',
'Schneller Abwurf / Umschalten':'Quick throw / transition','Abschlag & Dropkick':'Punts & drop kicks',
'Schnellkraft & Koordination':'Explosiveness & coordination','Schnellkraft':'Explosive power','Sprungkraft':'Jumping power','Schnelligkeit':'Speed',
'Koordination':'Coordination','Beweglichkeit':'Mobility','Rumpfstabilität':'Core stability','Kraft':'Strength','Robustheit & Zweikampf':'Robustness & duels',
'Ausdauer & Belastbarkeit':'Endurance & load tolerance','Aufwärmen & Aktivierung':'Warm-up & activation','Verletzungsprävention':'Injury prevention',
'Regeneration':'Recovery','Körpersprache & Präsenz':'Body language & presence',
'Wahrnehmung & Kognition':'Perception & cognition','Antizipation':'Anticipation','Entscheidungsfindung':'Decision-making','Spielverständnis':'Game understanding',
'Coaching & Kommunikation':'Communication & coaching','Konzentration':'Concentration','Mentale Stärke':'Mental strength','Umgang mit Fehlern':'Dealing with mistakes',
'Selbstvertrauen':'Confidence','Mut':'Courage','Führung':'Leadership','Ruhe & Ausstrahlung':'Composure & presence','Trainingseinstellung':'Training attitude',
'Lernbereitschaft':'Willingness to learn','Spielformen & Spielchen':'Small-sided & fun games','Wettkampfformen':'Competitive games',
'Fußballtennis':'Football tennis','Spielnahe Formen mit Feldspielern':'Game-realistic drills with outfield players',
'Vorbereitung':'Pre-season','MD+1 (Regeneration)':'MD+1 (Recovery)','Reha / Aufbau':'Rehab / return to play','Profis':'First team','Gast':'Guest'
});

/* Etappe 1: Menü, Kopfzeile, Startseite „Heute“, Mein Konto, allgemeine Knöpfe */
add({
'Heute':'Today','Trainingsformen':'Drills','Formen':'Drills','Training planen':'Plan training','Planen':'Plan','Übersicht':'Overview',
'Tabelle/Spielplan':'Table/Fixtures','Tabelle':'Table','Analyse':'Analysis','Torhüter':'Goalkeepers','Profil':'Profile','Leistungsdaten':'Performance data',
'Leistung':'Performance','Abmelden':'Sign out','⟳ Neu laden':'⟳ Reload','App neu laden':'Reload app','Verbinde …':'Connecting …','Bereiche':'Sections',
'Mein Konto':'My account','Bereich:':'Area:','+ Trainer':'+ Coach','(ich)':'(me)','Zurück zu Eintracht':'Back to Eintracht',
'Dein Tag auf einen Blick':'Your day at a glance','Wochenbericht (PDF)':'Weekly report (PDF)','+ Training planen':'+ Plan training',
'Training heute':'Training today','Heute ist kein Training geplant.':'No training planned for today.',
'Lange nicht trainiert':'Not trained for a while','3+ Wochen':'3+ weeks','noch nie':'never',
'Nächstes Spiel':'Next match','Letztes Spiel':'Last match','Belastung diese Woche':'Load this week','Details':'Details',
'Gesehen':'Seen','neu':'new','Auswärts':'Away','Heim':'Home','Niederlage':'Defeat','Sieg':'Win','Unentschieden':'Draw',
'Schließen':'Close','Speichern':'Save','Abbrechen':'Cancel','Löschen':'Delete','Bearbeiten':'Edit','Zurück':'Back','Weiter':'Next',
'Fertig':'Done','Hinzufügen':'Add','Entfernen':'Remove','Ja':'Yes','Nein':'No','OK':'OK','Suchen …':'Search …','Suchen':'Search',
'Alle':'All','Mehr':'More','Weniger':'Less','Laden …':'Loading …','Lädt …':'Loading …','Speichere …':'Saving …','Gespeichert':'Saved',
'Name':'Name','Speichern fehlgeschlagen':'Saving failed','Übungen':'Drills','Einheiten':'Sessions','Einheit':'Session',
'Abo':'Plan','Kostenlos':'Free','Basis':'Basic','Vollpaket':'Full package','Verein':'Club',
'Abo verwalten & Rechnungen':'Manage plan & invoices','Abo wählen':'Choose plan','Abo verwalten oder kündigen':'Manage or cancel plan',
'Mit YouTube verbinden':'Connect YouTube','Passwort ändern':'Change password','Konto löschen':'Delete account','Profilbild ändern':'Change profile picture',
'Bild entfernen':'Remove picture','Zahlen aktualisieren':'Refresh numbers','Verbinde dein Konto, um Videos direkt auszuwählen.':'Connect your account to pick videos directly.',
'KI-Assistent: im Vollpaket enthalten.':'AI assistant: included in the Full package.','Monatlich':'Monthly','Jährlich · 2 Monate gratis':'Yearly · 2 months free',
'Basis wählen':'Choose Basic','Vollpaket wählen':'Choose Full package','Verein wählen':'Choose Club','Testphase':'Trial',
'Sprache':'Language','Deutsch':'German','Englisch':'English',
'Nur ansehen':'View only','PDF ansehen':'View PDF','Öffnen':'Open','Nächste Einheit':'Next session','Einh. ·':'sessions ·','Min. ·':'min ·','Pkt.':'pts',
'↑ hoch':'↑ high','↓ niedrig':'↓ low','✓ im Rahmen':'✓ on track','Alle Kernbereiche wurden in den letzten 3 Wochen trainiert. 👍':'All core areas were trained in the last 3 weeks. 👍',
'Noch nicht bewertet –':'Not rated yet –','jetzt bewerten':'rate now','eigene Bewertung':'own rating','Sehr gut':'Very good','Gut':'Good','Schwach':'Weak',
'noch keine Bewertung':'no rating yet','Einheiten in dieser Woche':'Sessions this week',
'Nutzer · nur für dich':'Users · only for you','Profilbild zuschneiden':'Crop profile picture','Verschieben mit Finger oder Maus, zoomen mit dem Regler.':'Move with finger or mouse, zoom with the slider.',
'Hintergrund schwarz':'Black background','So sieht es in der App aus.':'This is how it looks in the app.','Konto endgültig löschen?':'Delete account permanently?',
'Zum Bestätigen':'To confirm, type','eintippen':'','Endgültig löschen':'Delete permanently','Hintergrund wird entfernt …':'Removing background …',
'Fertig. Passt es nicht, schalte es einfach wieder aus.':'Done. If it doesn\'t look right, just switch it off again.',
'Das hat nicht geklappt. Das Foto wird mit Originalhintergrund gespeichert.':'That didn\'t work. The photo will be saved with its original background.',
'Wird gespeichert …':'Saving …','Speichern fehlgeschlagen. Bitte noch einmal versuchen.':'Saving failed. Please try again.','Bitte einen Namen eintragen.':'Please enter a name.',
'Das hat nicht geklappt. Bitte später noch einmal versuchen.':'That didn\'t work. Please try again later.',
'Video aus YouTube wählen':'Choose a video from YouTube','Bei YouTube hochladen':'Upload to YouTube','Mehr laden':'Load more','Liste aktualisieren':'Refresh list',
'Willkommen bei Keeper Desk':'Welcome to Keeper Desk','Noch kurz zwei Angaben, dann kann es losgehen.':'Just two quick details and you\'re ready to go.',
'Dein Name':'Your name','Verein (optional)':'Club (optional)',"Los geht's":"Let's go",'Fehler':'Error',
'Unbegrenzt Übungen und Einheiten, bis 5 Torhüter, Wochenplaner, PDF ohne Hinweis.':'Unlimited drills and sessions, up to 5 goalkeepers, weekly planner, PDFs without watermark.',
'Alles aus Basis plus KI-Assistent (50 Anfragen/Monat), YouTube, Belastung, Entwicklung, eigenes Design und Übungsbibliothek.':'Everything in Basic plus AI assistant (50 requests/month), YouTube, load monitoring, development tracking, your own design and the drill library.',
'Vollpaket für bis zu 5 Trainer, gemeinsamer Vereinsbereich mit Logo, Chat und Rechten.':'Full package for up to 5 coaches, shared club area with logo, chat and permissions.',
'Abo-Dienst ist noch nicht eingerichtet.':'The subscription service is not set up yet.','Abo-Dienst nicht erreichbar':'Subscription service unavailable',
'Das Abo deines Vereins verwaltet der Admin.':'Your club\'s plan is managed by the admin.',
'Ändern, Zahlungsart, Rechnungen oder Kündigen geht über das sichere Stripe-Kundenportal.':'Changes, payment method, invoices and cancellation are handled in the secure Stripe customer portal.',
'Monatsabos sind zum Monatsende kündbar, Jahresabos zum Ende des Jahres. Deine Übungen bleiben nach einer Kündigung erhalten.':'Monthly plans can be cancelled at the end of the month, yearly plans at the end of the year. Your drills are kept after cancelling.',
'Deine Testphase läuft weiter:':'Your trial continues:','AGB':'Terms','; Infos zum':'apply; see also the','Widerrufsrecht':'right of withdrawal',
'Verträge hier kündigen':'cancel contracts here','Wird geöffnet …':'Opening …',
'Danke! Dein Abo ist abgeschlossen. Es kann einen Moment dauern, bis es hier angezeigt wird.':'Thank you! Your plan is active. It may take a moment to show up here.',
'Abo-Abschluss abgebrochen – es wurde nichts berechnet.':'Checkout cancelled – you have not been charged.','KI-Assistent: 50 Anfragen pro Monat.':'AI assistant: 50 requests per month.',
'KI-Assistent: 50 Anfragen pro Monat':'AI assistant: 50 requests per month','Zahlweise':'Billing period','Meinen Namen ändern':'Change my name',
'Dein Trainingskatalog.':'Your drill catalogue.','+ Neue Übung':'+ New drill','✦ Übung mit KI erstellen':'✦ Create drill with AI','Meine Übungen':'My drills',
'Übungen von Alex':'Alex\'s drills','Aus Bibliothek übernehmen':'Add from library','Uhr':'',
'Mo':'Mon','Di':'Tue','Mi':'Wed','Do':'Thu','Fr':'Fri','Sa':'Sat','So':'Sun',
'Sonntag':'Sunday','Montag':'Monday','Dienstag':'Tuesday','Mittwoch':'Wednesday','Donnerstag':'Thursday','Freitag':'Friday','Samstag':'Saturday',
'Hoch':'High','Mittel':'Medium','Niedrig':'Low','Das Werkzeug für Torwarttrainer':'The tool for goalkeeper coaches','E-Mail':'Email','Passwort':'Password','Anmelden':'Sign in',
'Passwort vergessen?':'Forgot password?','Bestätigungs-Mail erneut senden':'Resend confirmation email','Neu bei Keeper Desk?':'New to Keeper Desk?',
'Neues Konto erstellen':'Create new account','Konto erstellen':'Create account','In einer Minute startklar.':'Ready in a minute.','E-Mail-Adresse':'Email address',
'Benutzername':'Username','Mindestens 8 Zeichen':'At least 8 characters','Passwort wiederholen':'Repeat password','So geht es weiter:':'What happens next:',
'Nach dem Erstellen bekommst du eine E-Mail von Keeper Desk. Klicke auf den Link darin, um deine E-Mail-Adresse zu bestätigen.':'After signing up you will receive an email from Keeper Desk. Click the link in it to confirm your email address.',
'Erst danach kannst du dich anmelden.':'Only then can you sign in.','Schau auch im Spam-Ordner nach.':'Please also check your spam folder.',
'Ich akzeptiere die':'I accept the','und habe die':'and have read the','Datenschutzerklärung':'privacy policy','gelesen.':'.',
'← Zurück zur Anmeldung':'← Back to sign in','Keeper Desk startet in Kürze':'Keeper Desk is launching soon',
'Du kannst im Moment noch kein neues Konto anlegen. Schau bald wieder vorbei!':'You can\'t create a new account just yet. Check back soon!',
'Fragen? Schreib uns an':'Questions? Write to us at','Dein Verein hat dich schon eingeladen?':'Has your club already invited you?',
'Konto mit Einladung erstellen':'Create account with invitation','Fast geschafft!':'Almost done!','Öffne die E-Mail und klicke auf den':'Open the email and click the',
'Bestätigungs-Link':'confirmation link',
'darin. Danach meldest du dich hier mit deiner E-Mail und deinem Passwort an. Keine E-Mail bekommen? Schau im Spam-Ordner nach – oder melde dich an, dann kannst du sie neu anfordern.':'in it. Then sign in here with your email and password. No email? Check your spam folder – or sign in to request a new one.',
'Zur Anmeldung':'To sign in','auf YouTube':'on YouTube',
'Bitte bestätige zuerst deine E-Mail-Adresse – wir haben dir einen Link geschickt. Danach hier neu anmelden.':'Please confirm your email address first – we have sent you a link. Then sign in here again.',
'Diese E-Mail-Adresse ist noch nicht für Keeper Desk freigeschaltet. Bitte melde dich bei info@keeper-desk.de.':'This email address has not been activated for Keeper Desk yet. Please contact info@keeper-desk.de.',
'E-Mail oder Passwort falsch.':'Wrong email or password.','Kein Konto mit dieser E-Mail – unten „Neues Konto erstellen“ wählen.':'No account with this email – choose “Create new account” below.',
'Für diese E-Mail gibt es schon ein Konto – bitte anmelden.':'An account with this email already exists – please sign in.','Das Passwort braucht mindestens 6 Zeichen.':'The password needs at least 6 characters.',
'Das ist keine gültige E-Mail-Adresse.':'That is not a valid email address.','Zu viele Versuche – bitte kurz warten.':'Too many attempts – please wait a moment.',
'Keine Verbindung zum Internet.':'No internet connection.','Bitte eine gültige E-Mail-Adresse eintragen.':'Please enter a valid email address.',
'Bitte einen Benutzernamen eintragen.':'Please enter a username.','Das Passwort braucht mindestens 8 Zeichen.':'The password needs at least 8 characters.',
'Die beiden Passwörter stimmen nicht überein.':'The two passwords don\'t match.','Bitte die AGB akzeptieren.':'Please accept the terms.','Wird erstellt …':'Creating …',
'Bitte zuerst die E-Mail-Adresse eintragen.':'Please enter your email address first.','Bestätigungs-Mail wurde erneut geschickt.':'Confirmation email sent again.',
'Voriger Monat':'Previous month','Nächster Monat':'Next month','Kapitel':'Chapters','Maliks Bereich':'Malik\'s area'
});
const MON={Januar:'January',Februar:'February','März':'March',April:'April',Mai:'May',Juni:'June',Juli:'July',August:'August',September:'September',Oktober:'October',November:'November',Dezember:'December'};
const WDL={Sonntag:'Sunday',Montag:'Monday',Dienstag:'Tuesday',Mittwoch:'Wednesday',Donnerstag:'Thursday',Freitag:'Friday',Samstag:'Saturday'};

/* Muster für zusammengesetzte Texte */
const RX=[
[/^Test: noch (\d+) Tage?$/,(m,n)=>`Trial: ${n} day${n==='1'?'':'s'} left`],
[/^Abo: (.+)$/,(m,p)=>'Plan: '+(D[p]||p)],
[/^vor (\d+) Tagen$/,(m,n)=>`${n} days ago`],[/^vor 1 Tag$/,()=>'1 day ago'],
[/^in (\d+) Tagen$/,(m,n)=>`in ${n} days`],[/^in 1 Tag$/,()=>'in 1 day'],
[/^vor (\d+) Wochen$/,(m,n)=>`${n} weeks ago`],
[/^Kostenlos testen: noch (\d+) Tage? \(bis (.+)\)\. Danach gilt „Kostenlos“, wenn du kein Abo wählst\.$/,(m,n,d)=>`Free trial: ${n} day${n==='1'?'':'s'} left (until ${d}). After that the Free plan applies unless you choose a plan.`],
[/^Kostenlos bis (.+), danach wird abgerechnet\.$/,(m,d)=>`Free until ${d}, billing starts afterwards.`],
[/^Gekündigt – läuft bis (.+)\.$/,(m,d)=>`Cancelled – runs until ${d}.`],
[/^Verlängert sich am (.+)\.$/,(m,d)=>`Renews on ${d}.`],
[/^KI-Assistent: noch (\d+) von (\d+) Anfragen diesen Monat$/,(m,a,b)=>`AI assistant: ${a} of ${b} requests left this month`],
[/^(\d+) TW · von (.+)$/,(m,n,w)=>`${n} GK · by ${w}`],
[/^(.+) \(ich\)$/,(m,n)=>`${n} (me)`],
[/^(.+) · Testphase$/,(m,p)=>(D[p]||p)+' · Trial'],
[/^(.+) wünscht sich$/,(m,n)=>`${n} would like`],
[/^(\d+)\. Spieltag$/,(m,n)=>`Matchday ${n}`],
[/^(Sonntag|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag), (\d+)\. (Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)$/,(m,w,d,mo)=>`${WDL[w]}, ${d} ${MON[mo]}`],
[/^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)( \d{4})?$/,(m,mo,y)=>MON[mo]+(y||'')],
[/^(\d+) (Einheit|Einheiten)$/,(m,n)=>`${n} session${n==='1'?'':'s'}`],
[/^(.+) Uhr$/,(m,t)=>t],
[/^(.+) \/ Monat$/,(m,p)=>`${eu(p)} / month`],[/^(.+) \/ Jahr$/,(m,p)=>`${eu(p)} / year`],
[/^je (.+)$/,(m,p)=>`${eu(p)} each`],
[/^Weitere Trainer ab dem 6\.:$/,()=>'Additional coaches from the 6th:'],
[/^(Basis|Vollpaket|Verein) wählen$/,(m,p)=>'Choose '+D[p]],
[/^Bezahlt wird erst ab dem (.+)\. Vorher kannst du jederzeit kostenlos kündigen\.$/,(m,d)=>`You only pay from ${d}. Until then you can cancel free of charge at any time.`],
[/^Endpreise – gemäß § 19 UStG wird keine Umsatzsteuer berechnet\. Bezahlt wird über Stripe\. (Monatlich kündbar zum Monatsende\.|Jährlich kündbar zum Ende des Abo-Jahres\.) Es gelten die$/,(m,k)=>'Final prices – no VAT is charged under § 19 UStG (German small business rule). Payment via Stripe. '+(k[0]==='M'?'Cancel monthly at the end of the month.':'Cancel yearly at the end of the plan year.')+' Our'],
[/^\. Kündigen geht jederzeit auch über$/,()=>'. You can also cancel at any time via'],
[/^Aktuell: (.+)$/,(m,r)=>'Current: '+r.replace(/^(Kostenlos|Basis|Vollpaket|Verein)/,x=>D[x]).replace(/ \(Testphase, noch (\d+) (Tag|Tage)\)/,(x,n)=>` (trial, ${n} day${n==='1'?'':'s'} left)`)
  .replace(/ · gekündigt, läuft bis (.+)$/,' · cancelled, runs until $1').replace(/ · kostenlos bis (.+), danach wird abgerechnet$/,' · free until $1, billing starts afterwards').replace(/ · verlängert sich am (.+)$/,' · renews on $1')],
[/^KI-Assistent: noch (\d+) von (\d+) Anfragen diesen Monat\.$/,(m,a,b)=>`AI assistant: ${a} of ${b} requests left this month.`],
[/^Wir haben dir eine E-Mail an$/,()=>'We have sent an email to'],
[/^geschickt\. Über den Link darin legst du dein neues Passwort fest\.$/,()=>'. Use the link in it to set your new password.'],
[/^Speichern fehlgeschlagen \((.+)\)\.?$/,(m,c)=>`Saving failed (${c}).`],
[/^Zahlen konnten nicht geladen werden \((.+)\)\.$/,(m,c)=>`Couldn't load the numbers (${c}).`],
[/^Catapult KW (\d+): (.+) Player Load · (\d+) Dives$/,(m,k,p,d)=>`Catapult week ${k}: ${p} player load · ${d} dives`],
[/^Belastung (.+)$/,(m,l)=>'Load '+(D[l]||l)],
[/^z\. ?B\. (.+)$/,(m,x)=>'e.g. '+x],
[/^Wir haben eine E-Mail an (.+) geschickt\.$/,(m,x)=>`We have sent an email to ${x}.`],
[/^Link zum Zurücksetzen wurde an (.+) geschickt\.$/,(m,x)=>`A reset link has been sent to ${x}.`]
];

const eu=p=>p.replace(/^(\d+),(\d{2}) €$/,'€$1.$2');
const tr=s=>{
  if(lang!=='en'||!s)return s;
  const t=s.trim();if(!t)return s;
  let r=D[t];
  if(r==null){for(const [re,fn] of RX){const m=t.match(re);if(m){r=fn(...m);break;}}}
  if(r==null)return s;
  const i=s.indexOf(t);return s.slice(0,i)+r+s.slice(i+t.length);
};
window.KD_T=s=>tr(String(s==null?'':s));

/* Datumsangaben: deutsche Formate in englischer Ansicht als britisches Englisch ausgeben */
if(lang==='en'){
  const swap=l=>(!l||/^de/i.test(String(l)))?'en-GB':l;
  for(const [P,f] of [[Date.prototype,'toLocaleDateString'],[Date.prototype,'toLocaleString'],[Date.prototype,'toLocaleTimeString']]){
    const o=P[f];P[f]=function(l,opt){return o.call(this,swap(l),opt);};}
  const oN=Number.prototype.toLocaleString;Number.prototype.toLocaleString=function(l,opt){return oN.call(this,swap(l),opt);};
  try{const OI=Intl.DateTimeFormat;const W=function(l,opt){return new OI(swap(l),opt);};W.prototype=OI.prototype;W.supportedLocalesOf=OI.supportedLocalesOf;Intl.DateTimeFormat=W;}catch(_){}
}

/* ---------- DOM übersetzen ---------- */
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','CODE','PRE','SVG','svg']);
const ATTR=['placeholder','title','aria-label','data-s'];
const noTr=el=>el.closest&&el.closest('[data-notr],[contenteditable="true"]');
function walk(root){
  if(lang!=='en'||!root)return;
  if(root.nodeType===3){const p=root.parentElement;if(p&&!SKIP.has(p.tagName)&&!noTr(p)){const v=tr(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v;}return;}
  if(root.nodeType!==1||SKIP.has(root.tagName)||noTr(root))return;
  for(const a of ATTR){if(root.hasAttribute(a)){const v=root.getAttribute(a),n=tr(v);if(n!==v)root.setAttribute(a,n);}}
  if(root.tagName==='OPTION'){const v=tr(root.textContent);if(v!==root.textContent)root.textContent=v;return;}
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    if(n.nodeType===1)return SKIP.has(n.tagName)||n.hasAttribute('data-notr')||n.getAttribute('contenteditable')==='true'?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
    return NodeFilter.FILTER_ACCEPT;}});
  let n;while((n=tw.nextNode())){
    if(n.nodeType===3){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}
    else{for(const a of ATTR){if(n.hasAttribute(a)){const v=n.getAttribute(a),x=tr(v);if(x!==v)n.setAttribute(a,x);}}
      if(n.tagName==='OPTION'){const v=tr(n.textContent);if(v!==n.textContent)n.textContent=v;}}
  }
}
function observe(){
  walk(document.body);
  new MutationObserver(ms=>{for(const m of ms){
    if(m.type==='characterData')walk(m.target);
    else if(m.type==='attributes')walk(m.target);
    else for(const n of m.addedNodes)walk(n);
  }}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  document.title=tr(document.title);
}

/* ---------- Umschalter DE | EN ---------- */
function setLang(l){try{localStorage.setItem(KEY,l);}catch(_){}
  location.reload();}
window.KD_SETLANG=setLang;
function css(){if(document.getElementById('kdLangCss'))return;const s=document.createElement('style');s.id='kdLangCss';
  s.textContent='.kd-lang{display:inline-flex;align-items:center;border:1px solid var(--k-line,rgba(255,255,255,.2));border-radius:99px;height:40px;padding:3px;gap:2px;flex:none;background:transparent}'+
  '.kd-lang button{border:0;background:transparent;color:var(--k-mute,#9a9a9a);font:inherit;font-size:12.5px;font-weight:800;letter-spacing:.04em;min-width:34px;height:32px;border-radius:99px;cursor:pointer;padding:0 8px}'+
  '.kd-lang button[aria-pressed="true"]{background:var(--k-acc,#c9a96e);color:#111}'+
  '.kd-lang button:focus-visible{outline:2px solid var(--k-acc,#c9a96e);outline-offset:2px}'+
  '.rail .kd-lang{margin-left:8px}'+
  '.kd-lang-gate{position:fixed;top:max(14px,env(safe-area-inset-top));right:14px;z-index:5;background:rgba(12,12,14,.6)}'+
  '@media(max-width:820px){.rail .kd-lang{display:none!important}}@media(min-width:821px){.m-top .kd-lang{display:none!important}}'+
  '@media(max-width:560px){.kd-lang{height:36px}.kd-lang button{min-width:30px;height:28px;padding:0 6px;font-size:11.5px}}';
  document.head.appendChild(s);}
function mount(){css();
  for(const sel of ['.rail .out-btn','.m-top .m-out']){const o=document.querySelector(sel);if(!o)continue;
    const par=o.parentElement;if(par.querySelector(':scope > .kd-lang'))continue;
    const w=document.createElement('div');w.className='kd-lang';w.setAttribute('role','group');w.setAttribute('aria-label',lang==='en'?'Language':'Sprache');w.setAttribute('data-notr','');
    w.innerHTML='<button type="button" data-l="de" aria-pressed="'+(lang==='de')+'" title="Deutsch">DE</button><button type="button" data-l="en" aria-pressed="'+(lang==='en')+'" title="English">EN</button>';
    w.onclick=e=>{const b=e.target.closest('button[data-l]');if(b&&b.dataset.l!==lang)setLang(b.dataset.l);};
    const prof=par.querySelector(':scope > .kd-prof');(prof||o).before(w);}
  const g=document.getElementById('kdGate');
  if(g&&!g.querySelector('.kd-lang')){const w=document.createElement('div');w.className='kd-lang kd-lang-gate';w.setAttribute('role','group');w.setAttribute('aria-label',lang==='en'?'Language':'Sprache');w.setAttribute('data-notr','');
    w.innerHTML='<button type="button" data-l="de" aria-pressed="'+(lang==='de')+'" title="Deutsch">DE</button><button type="button" data-l="en" aria-pressed="'+(lang==='en')+'" title="English">EN</button>';
    w.onclick=e=>{const b=e.target.closest('button[data-l]');if(b&&b.dataset.l!==lang)setLang(b.dataset.l);};g.prepend(w);}
}
function start(){observe();mount();let k=0;const iv=setInterval(()=>{mount();if(++k>40)clearInterval(iv);},500);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
