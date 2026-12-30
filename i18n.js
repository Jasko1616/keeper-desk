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
'Vollpaket für bis zu 5 Trainer plus 2 kostenlose Beobachter (z. B. NLZ-Leitung), gemeinsamer Vereinsbereich mit Logo, Chat und Rechten.':'Full package for up to 5 coaches plus 2 free observers (e.g. academy director), shared club area with logo, chat and permissions.',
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
'Voriger Monat':'Previous month','Nächster Monat':'Next month',
'Anwesenheit':'Attendance','Monat':'Month','Saison':'Season','+ Abwesenheit':'+ Absence','+ Zusatzspiel':'+ Extra match','Eigene Trainings':'Own sessions',
'Vertretungen':'Cover sessions','für Kollegen geleitet':'led for colleagues','Spiele':'Matches','Fehltage':'Days absent','Meine Einträge':'My entries',
'Noch keine Abwesenheiten oder Zusatzspiele eingetragen.':'No absences or extra matches entered yet.','Alle Trainer':'All coaches','· nur für dich sichtbar':'· visible only to you',
'Trainer':'Coach','Vertreten worden':'Covered by others','Abwesenheit eintragen':'Enter absence','Zusatzspiel eintragen':'Enter extra match','Von':'From','Bis':'To','Grund':'Reason',
'Urlaub':'Holiday','Krank':'Ill','Lehrgang / Fortbildung':'Course / training','Privat':'Personal','Sonstiges':'Other','Datum':'Date','Mannschaft / Spiel':'Team / match',
'Notiz':'Note','(optional)':'(optional)','Abwesend':'Absent','Spiel':'Match',
'Trainings zählen bis heute. Spiele: Spiele der eigenen Mannschaft (ohne Fehltage) plus selbst eingetragene Zusatzspiele.':'Sessions count up to today. Matches: your own team\'s matches (excluding days absent) plus extra matches entered yourself.',
'+ Spiel vertreten':'+ Cover a match','Spiel vertreten':'Cover a match','Spiele vertreten':'Matches covered','Für welchen Trainer?':'For which coach?','Welches Spiel?':'Which match?',
'Kein offenes Spiel':'No open match','Bitte Trainer und Spiel wählen.':'Please choose a coach and a match.','Keine Kollegen':'No colleagues','Spielplan nicht erreichbar':'Fixtures unavailable','Lade …':'Loading …',
'Trainings zählen bis heute. Spiele: Spiele der eigenen Mannschaft (ohne Fehltage und ohne Spiele, die ein Kollege vertreten hat) plus vertretene Spiele und Zusatzspiele.':'Sessions count up to today. Matches: your own team\'s matches (excluding days absent and matches a colleague covered) plus covered matches and extra matches.',
'Bericht als PDF':'Report as PDF','· nicht für die anderen Trainer sichtbar':'· not visible to the other coaches','Zeitraum':'Period','Dieser Monat':'This month','Voriger Monat':'Previous month','Ganze Saison':'Whole season','Eigener Zeitraum':'Custom period',
'Alle Trainer':'All coaches','PDF erstellen':'Create PDF','PDF gespeichert.':'PDF saved.','PDF konnte nicht erstellt werden.':'PDF could not be created.','Daten werden gesammelt …':'Collecting data …','PDF wird erstellt …':'Creating PDF …','Bitte Von und Bis wählen.':'Please choose From and To.',
'Video hochladen oder aus YouTube wählen':'Upload video or choose from YouTube','(wird auf YouTube „nicht gelistet“ gespeichert)':'(saved on YouTube as “unlisted”)','YouTube-Link einfügen – oder unten hochladen':'Paste a YouTube link – or upload below','Videoanalysen deiner Torhüter. Spielvideo direkt hier hochladen (landet „nicht gelistet“ in deinem YouTube-Kanal) oder aus deinem Kanal wählen – Szenen eintragen, speichern.':'Video analyses of your goalkeepers. Upload the match video right here (it is stored “unlisted” on your YouTube channel) or choose it from your channel – add scenes, save.',
'Preise':'Pricing','Einfach.':'Simple.','Fair.':'Fair.','14 Tage kostenlos testen – die erste Zahlung kommt erst nach der Testphase.':'Try it free for 14 days – your first payment only comes after the trial.','Monatlich':'Monthly','Jährlich':'Yearly','2 Monate gratis':'2 months free','Für Torwarttrainer, die strukturiert planen wollen.':'For goalkeeper coaches who want to plan in a structured way.','Alles, was Keeper Desk kann – für dich als Trainer.':'Everything Keeper Desk can do – for you as a coach.','Für NLZ und Vereine mit mehreren Torwarttrainern.':'For academies and clubs with several goalkeeper coaches.','Basis':'Basic','Vollpaket':'Full package','Verein':'Club','Empfohlen':'Recommended','/ Monat':'/ month','Unbegrenzt Übungen und Trainingseinheiten hochladen':'Unlimited drills and training sessions','Bis zu 5 Torhüter':'Up to 5 goalkeepers','Wochenplaner mit Spieltag-Logik':'Weekly planner with matchday logic','PDFs für den Platz':'PDFs for the pitch','Alles aus Basis':'Everything in Basic','KI-Assistent (50 Anfragen im Monat)':'AI assistant (50 requests per month)','YouTube-Anbindung und Videoanalyse':'YouTube integration and video analysis','Belastungssteuerung und Entwicklungsverlauf':'Load management and development tracking','Eigenes Design und Übungsbibliothek':'Custom design and drill library','Vollpaket für bis zu 5 Trainer':'Full package for up to 5 coaches','2 kostenlose Beobachter, z. B. NLZ-Leitung':'2 free observers, e.g. academy management','Gemeinsamer Vereinsbereich mit Logo, Chat und Rechten':'Shared club area with logo, chat and permissions','Jeder weitere Trainer 6,99 € im Monat':'Each additional coach €6.99 per month','14 Tage kostenlos testen':'Try free for 14 days','Monatsabo jederzeit zum Monatsende kündbar. Alle Preise sind Endpreise – als Kleinunternehmer weisen wir keine Umsatzsteuer aus (§ 19 UStG). Details in den':'Monthly plans can be cancelled at the end of any month. All prices are final – as a small business we do not charge VAT (§ 19 UStG). Details in the','Was kostet Keeper Desk?':'How much does Keeper Desk cost?','Basis 5,99 €, Vollpaket 9,99 € und Verein 39,99 € im Monat – jährlich bekommst du zwei Monate geschenkt. Alle Stufen kannst du 14 Tage kostenlos testen; die erste Zahlung kommt erst nach der Testphase.':'Basic €5.99, Full package €9.99 and Club €39.99 per month – pay yearly and get two months free. You can try every plan free for 14 days; your first payment only comes after the trial.',
'Preise ansehen':'See pricing','Gegentore → Übungen':'Goals conceded → drills','Gegentore und Fehler je Spiel erfassen – die App zeigt, was sich häuft, und erstellt passende Übungen.':'Log goals conceded and errors per match – the app shows what keeps happening and creates matching drills.','Gegentore je Spiel erfassen – sehen, was sich häuft, und passende Übungen erstellen':'Log goals conceded per match – see what keeps happening and create matching drills',
'Anwesenheit, Abwesenheiten mit Grund, Vertretungen, Trainingseinheiten, trainierte Bereiche, Spiele mit Bewertungen, Gegentor-Analysen und Torhüter.':'Attendance, absences with reasons, cover sessions, training sessions, areas trained, matches with ratings, goals-conceded analyses and goalkeepers.',
'Beobachter (nur lesen)':'Observer (read-only)','Beobachter':'Observer','Rolle':'Role',
'Beobachter (z. B. NLZ-Leitung) sehen alle Trainerbereiche, Anwesenheit mit Fehltagen und können den Bericht als PDF laden – ändern können sie nichts. Malik und Alex sehen sie nicht.':'Observers (e.g. academy director) see all coach areas and attendance incl. days absent and can download the PDF report – they cannot change anything.',
'Willkommen bei Keeper Desk':'Welcome to Keeper Desk','Neues Passwort':'New password','Passwort wiederholen':'Repeat password','Passwort speichern und loslegen':'Save password and start','Einladung senden':'Send invitation','Gesendet':'Sent','Wird gespeichert …':'Saving …',
'Das Passwort braucht mindestens 8 Zeichen.':'The password needs at least 8 characters.','Die beiden Passwörter stimmen nicht überein.':'The two passwords do not match.',
'Beobachter (z. B. NLZ-Leitung)':'Observer (e.g. academy director)',
'So richtest du YouTube ein – Anleitung (einmalig, ca. 3 Min.)':'How to set up YouTube – guide (one-time, approx. 3 min)','Anleitung':'Guide',
'Verbinde dein Konto, um Videos direkt auszuwählen und hochzuladen.':'Connect your account to pick and upload videos directly.',
'Wer leitet das Training?':'Who is leading the session?','Pflicht':'Required','Bitte auswählen …':'Please choose …','Ich':'Me','Vertretung eintragen':'Enter cover session',
'Wird bei dir als Vertretung gezählt.':'Counted for you as a cover session.','Nach dem Trainingstag fest – ändern kann es nur der Chef.':'Fixed after the training day – only the head coach can change it.',
'Bitte zuerst angeben, wer das Training leitet.':'Please first select who is leading the session.','Noch nicht gespeichert – bitte angeben, wer das Training leitet':'Not saved yet – please select who is leading the session','Kapitel':'Chapters','Maliks Bereich':'Malik\'s area'
});
const MON={Januar:'January',Februar:'February','März':'March',April:'April',Mai:'May',Juni:'June',Juli:'July',August:'August',September:'September',Oktober:'October',November:'November',Dezember:'December'};
const WDL={Sonntag:'Sunday',Montag:'Monday',Dienstag:'Tuesday',Mittwoch:'Wednesday',Donnerstag:'Thursday',Freitag:'Friday',Samstag:'Saturday'};

/* Startseite keeper-desk.de */
add({
'Funktionen':'Features','So startest du':'How to start','Fragen':'FAQ','Bald verfügbar':'Coming soon','14 Tage kostenlos':'14 days free','Kostenlos testen':'Try for free','Teste Keeper Desk 14 Tage kostenlos und plane deine nächste Einheit in wenigen Minuten.':'Try Keeper Desk free for 14 days and plan your next session in minutes.',
'Von einem Torwarttrainer. Für Torwarttrainer.':'By a goalkeeper coach. For goalkeeper coaches.','Von einem Torwarttrainer.':'By a goalkeeper coach.','Für Torwarttrainer.':'For goalkeeper coaches.','🖼️ Bild hochladen':'🖼️ Upload image','Datei wählen':'Choose file','← Zurück zur Analyse':'← Back to Analysis','← Zurück zu Trainingsformen':'← Back to Drills','Keine Datei gewählt':'No file chosen',
'Dein Torwarttraining.':'Your goalkeeper training.','Auf einem Desk.':'All on one desk.',
'Übungen zeichnen, Einheiten planen, Belastung steuern und Torhüter entwickeln – im Büro am Laptop, am Platz mit PDF oder Handy.':'Draw drills, plan sessions, manage load and develop your goalkeepers – at your laptop in the office, on the pitch with a PDF or your phone.',
'Jetzt anmelden':'Sign in now',"So funktioniert's":'How it works','Läuft im Browser':'Runs in the browser','Laptop & Handy':'Laptop & phone',
'Allein oder im Trainerteam':'Solo or as a coaching team','Belastung im Blick':'Load at a glance','Warnung bei +20 % über Schnitt':'Warning at +20% above average',
'Einheit gespeichert':'Session saved','1vs1 + Abdruck · 62 Min.':'1v1 + take-off · 62 min','Video verknüpft':'Video linked','direkt aus deinem YouTube-Kanal':'straight from your YouTube channel',
'Trainingsformen im Katalog':'drills in the catalogue','Torwart-Haltungen im Editor':'goalkeeper poses in the editor','Klick bis zum fertigen PDF':'click to the finished PDF',
'Ort für das ganze Torwartteam':'place for the whole goalkeeping team','So arbeitet Keeper Desk':'How Keeper Desk works','Vom ersten Strich bis zum':'From the first sketch to',
'Training am Platz':'training on the pitch','Alles, was ein Torwarttrainer jede Woche braucht – gebaut aus dem echten Trainingsalltag.':'Everything a goalkeeper coach needs every week – built from real day-to-day training.',
'Übung zeichnen':'Draw a drill','Gezeichnet mit Keeper Desk':'Drawn with Keeper Desk','Echte Übungen aus dem':'Real drills from','Trainingsalltag':'everyday training',
'Jede Grafik hier ist mit dem Keeper-Desk-Editor entstanden – vom Abdruck bis zur Spieleröffnung.':'Every graphic here was made with the Keeper Desk editor – from take-off to distribution.',
'Und noch mehr':'And there\'s more','Alles, was dein Trainerteam':'Everything your coaching team needs','jeden Tag':'every day.','braucht.':'',
'YouTube direkt verknüpft':'YouTube linked directly','Konto einmal verbinden, dann jedes Trainingsvideo mit einem Klick an Übung oder Einheit hängen.':'Connect your account once, then attach any training video to a drill or session with one click.',
'Hast du die Flankenübung von gestern?':'Have you got yesterday\'s crossing drill?','Liegt in meinem Katalog 👍':'It\'s in my catalogue 👍','Übernehme ich für die U19.':'I\'ll use it for the U19s.',
'Team-Chat':'Team chat','Gruppe und Einzelgespräche direkt in der App.':'Group and one-to-one chats right in the app.','Einheit MD-3, Schwerpunkt Flanken, 60 Min.':'Session MD-3, focus on crosses, 60 min',
'Aufwärmen':'Warm-up','Abschluss':'Finish','KI-Assistent':'AI assistant','Einheiten und Abläufe vorschlagen lassen und sauber formulieren.':'Get sessions and drill sequences suggested and neatly written up.',
'PDF für den Platz':'PDF for the pitch','Jede Einheit als PDF mit Grafiken und Zeiten, die Woche als Bericht.':'Every session as a PDF with graphics and timings, the week as a report.',
'Dein Design':'Your design','Farben, Muster und Schriften – jeder Trainer stellt seinen eigenen Look ein.':'Colours, patterns and fonts – every coach sets their own look.',
'Für jeden Torwarttrainer':'For every goalkeeper coach',
'Ob Profi oder Amateur, allein oder im Torwart-Trainerteam: Keeper Desk passt sich deinem Training an. Deine Spieler- und Leistungsdaten bleiben geschützt und sind nie öffentlich.':'Professional or amateur, solo or in a goalkeeping coaching team: Keeper Desk adapts to your training. Your player and performance data stay protected and are never public.',
'Entwicklung sichtbar':'Development made visible','Bewertungen, Feedback der Torhüter und Verlauf zeigen, wie sich jeder Torhüter entwickelt.':'Ratings, goalkeeper feedback and history show how each goalkeeper is developing.',
'In drei Schritten':'On the pitch in','am Platz':'three steps',
'E-Mail und Passwort eingeben, E-Mail bestätigen – 14 Tage kostenlos testen. Im Team lädt dich dein Admin ein.':'Enter your email and password, confirm your email – try it free for 14 days. In a team, your admin invites you.',
'Woche planen':'Plan the week','Übungen zeichnen, Einheiten zusammenstellen, Belastung prüfen.':'Draw drills, build sessions, check the load.','Raus auf den Platz':'Out onto the pitch',
"Einheit als PDF ausdrucken oder am Handy öffnen – und los geht's.":"Print the session as a PDF or open it on your phone – and off you go.",
'Ich wollte ein Werkzeug, das so denkt wie ein Torwarttrainer: schnell eine Übung skizzieren, die Woche planen und sehen, wie es meinen Torhütern geht.':'I wanted a tool that thinks like a goalkeeper coach: sketch a drill quickly, plan the week and see how my goalkeepers are doing.',
'Die Idee hinter Keeper Desk':'The idea behind Keeper Desk','Entwickelt von einem Torwarttrainer im Profifußball':'Developed by a goalkeeper coach in professional football',
'Gut zu wissen.':'Good to know.','Noch etwas offen? Schreib uns:':'Anything else? Write to us:','Bereit für dein':'Ready for your','bestes Training?':'best training?',
'Melde dich an und plane deine nächste Einheit in wenigen Minuten.':'Sign in and plan your next session in a few minutes.',
'Impressum':'Legal notice','Datenschutz':'Privacy','Widerrufsbelehrung':'Right of withdrawal','Nutzungsbedingungen':'Terms of use',
'Rundgang durch Keeper Desk':'Tour of Keeper Desk','Keeper Desk auf dem Handy am Platz':'Keeper Desk on a phone at the pitch',
'Übungen zeichnen, Einheiten planen, Belastung steuern und Torhüter entwickeln. Keeper Desk ist das Werkzeug für Torwarttrainer und Trainerteams – im Büro und am Platz.':'Draw drills, plan sessions, manage load and develop goalkeepers. Keeper Desk is the tool for goalkeeper coaches and coaching teams – in the office and on the pitch.',
'Abdruck':'Take-off','Umschaltspiel':'Transitions','Fußarbeit':'Footwork',
'Zwei Paraden in Folge, dann spitzer Winkel':'Two saves in a row, then a tight angle','Fangen und schnell flach eröffnen':'Catch and distribute quickly along the ground',
'Volleys, Koordination, Eröffnung ins Minitor':'Volleys, coordination, distribution into the mini goal','Langer Block, dann 1vs1 gegen den Trainer':'Long barrier, then 1v1 against the coach',
'Am Dummy vorbei: innen Abschluss, außen 1vs1':'Past the dummy: shot inside, 1v1 outside','Block, Flanke abfangen, Eröffnung ins Minitor':'Block, claim the cross, distribute into the mini goal',
'Rebounder oder Direktschuss':'Rebounder or direct shot','Minitor, Grundposition, zwei Angriffsoptionen':'Mini goal, starting position, two attacking options',
'Pass, Schuss, Flanke, Laufweg und Dribbling':'Pass, shot, cross, run and dribble','Ablauf Schritt für Schritt abspielen':'Play the sequence step by step',
'Über 40 Torwart-Haltungen, frei drehbar':'Over 40 goalkeeper poses, freely rotatable','Einheit planen':'Plan a session',
'Torhüter auswählen, Belastung wird zugeordnet':'Select goalkeepers, load is assigned automatically','Warnung, wenn ein Torhüter über seinem Schnitt liegt':'Warning when a goalkeeper is above their average',
'Als PDF drucken oder am Handy öffnen':'Print as PDF or open on your phone','Torhüter & Belastung':'Goalkeepers & load','Belastungspunkte pro Einheit und Woche':'Load points per session and week',
'Vergleich mit den letzten vier Wochen':'Comparison with the last four weeks','Bewertungen und Entwicklungsverlauf':'Ratings and development history','Die Woche im Blick':'The week at a glance',
'Spieltag-Logik von MD-4 bis MD+1':'Matchday logic from MD-4 to MD+1','Hinweis auf lange nicht trainierte Schwerpunkte':'Reminders for focus areas not trained for a while',
'Wochenbericht als PDF auf Knopfdruck':'Weekly report as a PDF at the push of a button','Einheit als PDF: Grafik, Ablauf, Coaching, Material':'Session as PDF: graphic, sequence, coaching, equipment',
'Ausdrucken oder als Datei weiterschicken':'Print it or send it on as a file','Wochenbericht mit Belastung und Schwerpunkten':'Weekly report with load and focus areas','Oder einfach am Handy':'Or simply on your phone',
'Läuft im Browser, auch als App auf dem Homebildschirm':'Runs in the browser, also as an app on your home screen','Große Bedienflächen, wischbare Leisten':'Large touch targets, swipeable bars',
'Alle Einheiten und Übungen immer dabei':'All sessions and drills always with you',
'Spielfeld wählen, Torhüter und Spieler setzen, Flanke ziehen und Flugkurve biegen. In wenigen Sekunden steht eine Grafik, die jeder Torhüter versteht.':'Pick a pitch, place goalkeepers and players, draw a cross and bend its flight path. In seconds you have a graphic every goalkeeper understands.',
'Übungen aus deinem Katalog per Klick in die Einheit holen, Durchgänge und Zeiten einstellen – die Gesamtzeit rechnet mit.':'Add drills from your catalogue to the session with one click, set reps and timings – the total time adds up automatically.',
'Jeder Torhüter mit eigenem Profil, Stärken, Schwächen und Wochenbelastung. Auffälligkeiten siehst du, bevor sie zum Problem werden.':'Every goalkeeper with their own profile, strengths, weaknesses and weekly load. You spot warning signs before they become a problem.',
'Der Monat auf einen Blick: Einheiten, Spieltage und Schwerpunkte. Ein Klick öffnet die Einheit mit allen Übungen.':'The month at a glance: sessions, matchdays and focus areas. One click opens the session with all its drills.',
'Die meisten Trainer nehmen ihre Einheit ausgedruckt mit raus. Ein Klick, und das PDF steht – mit deinen Grafiken, Abläufen, Zeiten und Coaching-Punkten. Dazu der Wochenbericht für Trainerteam und Sportliche Leitung.':'Most coaches take their session out printed. One click and the PDF is ready – with your graphics, sequences, timings and coaching points. Plus the weekly report for the coaching staff and sporting management.',
'Wer lieber digital arbeitet, öffnet die Einheit am Handy: große Grafiken, alle Übungen zum Durchwischen – ohne App-Store.':'Prefer digital? Open the session on your phone: large graphics, swipe through all drills – no app store needed.',
'Für wen ist Keeper Desk?':'Who is Keeper Desk for?',
'Für alle Torwarttrainer – vom Kreisliga- und Jugendtrainer bis zum Profi- oder NLZ-Trainer. Du kannst allein starten oder dein ganzes Torwart-Trainerteam dazuholen.':'For all goalkeeper coaches – from grassroots and youth coaches to professional and academy coaches. You can start on your own or bring in your whole goalkeeping coaching team.',
'Brauche ich eine App aus dem Store?':'Do I need an app from the store?','Nein. Keeper Desk läuft im Browser und lässt sich auf dem Handy wie eine App auf den Homebildschirm legen.':'No. Keeper Desk runs in the browser and can be added to your phone\'s home screen like an app.',
'Wer sieht meine Daten?':'Who can see my data?','Nur die Trainer, die freigeschaltet sind. Spieler- und Leistungsdaten liegen geschützt in der Datenbank und sind nicht öffentlich.':'Only the coaches who have been given access. Player and performance data are stored securely in the database and are not public.',
'Wie bekomme ich Zugang?':'How do I get access?',"Der Gründer":"The founder","Ich stand selbst jahrelang im Tor und arbeite heute als Torwarttrainer im Profifußball – mit Torhütern vom Nachwuchs bis zu den Profis. Was mir immer gefehlt hat, war ein Werkzeug, das wirklich für uns Torwarttrainer gemacht ist. Übungen auf Papier, Pläne in Tabellen, Videos in Chatgruppen und die Belastung im Kopf: Das kostet jede Woche Zeit, die auf dem Platz fehlt.":"I spent years in goal myself and today I work as a goalkeeper coach in professional football – with keepers from the academy up to the first team. What I always missed was a tool truly made for us goalkeeper coaches. Drills on paper, plans in spreadsheets, videos in group chats and the load in your head: every week that costs time that's missing on the pitch.","Keeper Desk ist genau so aufgebaut, wie ich selbst arbeite: Übung zeichnen, Einheit planen, die Woche nach dem Spieltag ausrichten und sehen, wie es jedem Torhüter geht. Jede Funktion ist aus dem Trainingsalltag entstanden – und wird mit dem Feedback anderer Torwarttrainer weiterentwickelt.":"Keeper Desk is built exactly the way I work: draw a drill, plan the session, shape the week around matchday and see how every goalkeeper is doing. Every feature comes from day-to-day training – and keeps evolving with feedback from other goalkeeper coaches.","Gründer von Keeper Desk":"Founder of Keeper Desk","Ehemaliger Profi-Torhüter · Torwarttrainer im Profifußball":"Former professional goalkeeper · Goalkeeper coach in professional football",'Wo liegen meine Daten?':'Where is my data stored?','Auf Servern in Frankfurt am Main (Google Cloud, Region Frankfurt), mit täglicher Sicherung. Dein Konto samt allen Inhalten kannst du jederzeit selbst löschen – unter „Mein Konto → Konto löschen“. Eine Kopie deiner Daten schicken wir dir auf Anfrage an info@keeper-desk.de.':'On servers in Frankfurt, Germany (Google Cloud, Frankfurt region), backed up daily. You can delete your account and all content yourself at any time under “My account → Delete account”. We will send you a copy of your data on request to info@keeper-desk.de.','Was ist mit Daten von Jugend-Torhütern?':'What about data of youth goalkeepers?','Torhüter brauchen kein eigenes Konto – Zugang haben nur Trainer. Gespeichert wird nur, was der Trainer selbst einträgt, etwa Name, Jahrgang und Trainingswerte. Leg am besten nur an, was du fürs Training wirklich brauchst.':'Goalkeepers don’t need their own account – only coaches have access. Only what the coach enters is stored, such as name, year of birth and training values. Ideally only add what you really need for training.',
'Konto erstellen, E-Mail bestätigen, loslegen – die ersten 14 Tage sind kostenlos. Im Trainerteam lädt der Admin seine Kollegen einfach per E-Mail ein.':'Create an account, confirm your email, get started – the first 14 days are free. In a coaching team, the admin simply invites colleagues by email.',
'Wie funktioniert die YouTube-Verknüpfung?':'How does the YouTube link work?','Du verbindest dein Konto einmal mit YouTube. Danach wählst du deine Videos direkt aus deinem Kanal aus und hängst sie an Übungen und Einheiten.':'You connect your account to YouTube once. After that you pick your videos straight from your channel and attach them to drills and sessions.',
'Kann ich meine Übungen ausdrucken?':'Can I print my drills?','Ja. Jede Einheit gibt es als PDF mit Grafiken, Zeiten und Notizen, die Woche zusätzlich als Bericht.':'Yes. Every session is available as a PDF with graphics, timings and notes, plus the week as a report.'
});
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
[/^je (.+)$/,(m,p)=>`${eu(p)} each`],[/^(⚠ )?Belastung \+(\d+) %: (\d+) statt Ø (\d+) Pkt\. \(letzte 4 Wochen\)$/,(m,w,a,b,c)=>`${w||''}Load +${a}%: ${b} vs. avg ${c} pts (last 4 weeks)`],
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
[/^davon (\d+) vertreten$/,(m,n)=>`incl. ${n} covered`],[/^Spiel vertreten für (.+)$/,(m,x)=>`Match covered for ${x}`],
[/^Das Spiel zählt bei dir und nicht mehr bei (.+)\.$/,(m,x)=>`The match counts for you and no longer for ${x}.`],
[/^Im Spielplan von (.+) steht kein Spiel \(letzte 4 Monate\), das noch nicht vertreten wurde\. Spiele außerhalb des Spielplans über „\+ Zusatzspiel“ eintragen\.$/,(m,x)=>`${x}'s fixtures have no match (last 4 months) that hasn't been covered yet. Enter matches outside the fixtures via “+ Extra match”.`],
[/^Beobachter – nur ansehen\. Du siehst gerade den Bereich von (.+)\.$/,(m,x)=>`Observer – view only. You are viewing ${x}'s area.`],[/^Lade Daten von (.+) …$/,(m,x)=>`Loading data from ${x} …`],
[/^Du wurdest eingeladen \((.+)\)\. Lege jetzt dein Passwort fest – damit meldest du dich künftig an\.$/,(m,x)=>`You have been invited (${x}). Now set your password – you will use it to sign in from now on.`],
[/^(\d+) von (\d+) Trainerplätzen belegt(?: · (\d+) Beobachter \(kostenlos\))?$/,(m,a,c,v)=>`${a} of ${c} coach seats used`+(v?` · ${v} observer${v==='1'?'':'s'} (free)`:'')],
[/^Beobachter \(z\. B\. NLZ-Leitung\) sehen alle Trainerbereiche.*bis zu (\d+) Beobachter sind im Vereinsabo kostenlos\.$/,(m,n)=>`Observers (e.g. academy director) see all coach areas and attendance incl. days absent and can download the PDF report – they cannot change anything. They don't take a coach seat: up to ${n} observers are free with the club plan.`],
[/^Vertretung: (.+)$/,(m,x)=>'Cover: '+x],[/^Saison (\d{4})\/(\d{2})$/,(m,a,b)=>`Season ${a}/${b}`],
[/^Ich \(Vertretung für (.+)\)$/,(m,x)=>`Me (covering for ${x})`],[/^(.+) \(Bereichstrainer\)$/,(m,x)=>`${x} (area coach)`],
[/^Du bist im Bereich von (.+)\. Hast du hier ein Training übernommen\?$/,(m,x)=>`You are in ${x}'s area. Did you lead a session here?`],
[/^Vertretung: Du trägst hier ein Training ein, das du für (.+) geleitet hast\.$/,(m,x)=>`Cover: you are entering a session you led for ${x}.`],
[/^Eingetragen von (.+) als Vertretung\.$/,(m,x)=>`Entered by ${x} as a cover session.`],
[/^Übungsgrafik: (.+)$/,(m,x)=>'Drill graphic: '+(D[x]||x)],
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
/* Auswahllisten: Text übersetzen, gespeicherter Wert bleibt deutsch */
function trOpt(o){if(noTr(o))return;const t=o.textContent,v=tr(t);if(v===t)return;if(!o.hasAttribute('value'))o.setAttribute('value',t);o.textContent=v;}
function trSel(sel){if(noTr(sel))return;for(const o of sel.querySelectorAll('option'))trOpt(o);}
function walk(root){
  if(lang!=='en'||!root)return;
  if(root.nodeType===3){const p=root.parentElement;if(p&&!SKIP.has(p.tagName)&&!noTr(p)){const v=tr(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v;}return;}
  if(root.nodeType===1&&root.tagName==='SELECT'){trSel(root);return;}
  if(root.nodeType!==1||SKIP.has(root.tagName)||noTr(root))return;
  for(const a of ATTR){if(root.hasAttribute(a)){const v=root.getAttribute(a),n=tr(v);if(n!==v)root.setAttribute(a,n);}}
  if(root.tagName==='OPTION'){trOpt(root);return;}
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    if(n.nodeType===1&&n.tagName==='SELECT'){trSel(n);return NodeFilter.FILTER_REJECT;}
    if(n.nodeType===1)return SKIP.has(n.tagName)||n.hasAttribute('data-notr')||n.getAttribute('contenteditable')==='true'?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
    return NodeFilter.FILTER_ACCEPT;}});
  let n;while((n=tw.nextNode())){
    if(n.nodeType===3){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}
    else{for(const a of ATTR){if(n.hasAttribute(a)){const v=n.getAttribute(a),x=tr(v);if(x!==v)n.setAttribute(a,x);}}
      if(n.tagName==='OPTION')trOpt(n);}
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
  '.kd-lang-start{height:36px;border-color:rgba(255,255,255,.18);--k-acc:#c9a96e}.kd-lang-start button{height:28px;min-width:32px}'+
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
  const sn=document.querySelector('header.nav#nav > a.btn.p');
  if(sn&&!sn.parentElement.querySelector('.kd-lang')){const w=document.createElement('div');w.className='kd-lang kd-lang-start';w.setAttribute('role','group');w.setAttribute('aria-label',lang==='en'?'Language':'Sprache');w.setAttribute('data-notr','');
    w.innerHTML='<button type="button" data-l="de" aria-pressed="'+(lang==='de')+'" title="Deutsch">DE</button><button type="button" data-l="en" aria-pressed="'+(lang==='en')+'" title="English">EN</button>';
    w.onclick=e=>{const b=e.target.closest('button[data-l]');if(b&&b.dataset.l!==lang)setLang(b.dataset.l);};sn.before(w);}
  const g=document.getElementById('kdGate');
  if(g&&!g.querySelector('.kd-lang')){const w=document.createElement('div');w.className='kd-lang kd-lang-gate';w.setAttribute('role','group');w.setAttribute('aria-label',lang==='en'?'Language':'Sprache');w.setAttribute('data-notr','');
    w.innerHTML='<button type="button" data-l="de" aria-pressed="'+(lang==='de')+'" title="Deutsch">DE</button><button type="button" data-l="en" aria-pressed="'+(lang==='en')+'" title="English">EN</button>';
    w.onclick=e=>{const b=e.target.closest('button[data-l]');if(b&&b.dataset.l!==lang)setLang(b.dataset.l);};g.prepend(w);}
}
function start(){observe();mount();let k=0;const iv=setInterval(()=>{mount();if(++k>40)clearInterval(iv);},500);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
