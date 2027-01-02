/* Keeper Desk – Web-Version: Firebase statt Claude-Speicher.
   Stellt dieselbe Schnittstelle bereit, die die App erwartet: claude.use('db'|'user'|'downloads'|'sample'). */
(function(){
const CFG={apiKey:"AIzaSyCvCDGYB53BpnTrgcfoijbeAL-A0pNw38I",authDomain:"keeper-desk-abecd.firebaseapp.com",projectId:"keeper-desk-abecd",storageBucket:"keeper-desk-abecd.firebasestorage.app",messagingSenderId:"197411569388",appId:"1:197411569388:web:a3560344e1e1bd4f33afc9"};
const BOSS='fejzicjasko372@gmail.com', BOSS_ID='u_AuNhXa8EKTCZL_tnnzXsdg';
firebase.initializeApp(CFG);
const AUTH=firebase.auth(), FS=firebase.firestore();
try{FS.enablePersistence({synchronizeTabs:true}).catch(()=>{});}catch(_){}

/* ---------- Arbeitsbereiche (Mehrere Vereine) ----------
   Der bestehende Bereich (Eintracht/Jasi) bleibt unverändert im Stamm der Datenbank (WS='').
   Neue Vereine und Einzeltrainer bekommen einen eigenen Bereich unter w/<id>/…
   Alle Pfade der App werden automatisch in den aktiven Bereich umgeleitet. */
let WS='';
const GLOBAL=/^(users|invites|w|pub|handoff|usage|kuendigungen|allow)\//;
const pre=p=>{p=String(p);return !WS||GLOBAL.test(p+'/')?p:WS+p;};
const _doc=FS.doc.bind(FS),_col=FS.collection.bind(FS);
FS.doc=p=>_doc(pre(p));FS.collection=p=>_col(pre(p));

/* Dokumente liegen als JSON-Text im Feld j (Firestore kennt z. B. keine verschachtelten Listen). */
const enc=d=>({j:JSON.stringify(d===undefined?null:d),t:Date.now()});
const dec=s=>{if(!s.exists)return undefined;const j=s.get('j');if(typeof j!=='string'){const o=s.data();return o;}try{return JSON.parse(j);}catch(_){return {};}};
const snap=s=>({id:s.id,exists:s.exists,data:()=>dec(s)});
function doc(p){const r=FS.doc(p);return {
  id:r.id,
  get:async()=>snap(await r.get()),
  set:d=>r.set(enc(d)),
  update:d=>FS.runTransaction(async t=>{const s=await t.get(r);if(!s.exists)throw Object.assign(new Error('Dokument fehlt'),{code:'not-found'});t.set(r,enc({...dec(s),...d}));}),
  delete:()=>r.delete(),
  onSnapshot:(cb,err)=>r.onSnapshot(s=>cb(snap(s)),err||(()=>{}))};}
function col(p){const r=FS.collection(p);const q=s=>({size:s.size,empty:s.empty,docs:s.docs.map(snap),metadata:s.metadata,docChanges:()=>s.docChanges().map(c=>({type:c.type,doc:snap(c.doc)}))});return {
  get:async()=>q(await r.get()),
  onSnapshot:(cb,err)=>r.onSnapshot(s=>cb(q(s)),err||(()=>{})),
  doc:id=>doc(p+'/'+id)};}
const DB={doc,collection:col};

let ME=null,MEMBERS={};
let WSINFO={root:true,id:'',admin:false,plan:'verein',trialEnd:0};
const USER={
  id:async()=>ME,
  isOwner:async()=>WSINFO.root?ME===BOSS_ID:!!WSINFO.admin,
  workspace:()=>({...WSINFO}),
  email:()=>AUTH.currentUser&&AUTH.currentUser.email,
  profiles:async ids=>{const out={};try{const s=await FS.collection('team').get();s.docs.forEach(d=>{const v=dec(d)||{};out[d.id]={name:v.name||v.nick||'',photo:typeof v.photo==='string'&&v.photo.startsWith('data:image/')?v.photo:''};});}catch(_){}const r={};ids.forEach(i=>r[i]=out[i]||{name:'',photo:''});return r;}};

const DL={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename||'download';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}};

/* KI über eigenen Cloudflare-Worker (Schlüssel liegt nur dort) */
const AI_URL=window.KD_AI_URL||'';
const pickJson=t=>{t=String(t||'').replace(/```(?:json)?/g,'');const a=t.indexOf('{'),b=t.lastIndexOf('}');return JSON.parse(a>=0&&b>a?t.slice(a,b+1):t);};
if(AI_URL)window.KD_AI={json:async(prompt,opt={})=>{const tok=await AUTH.currentUser.getIdToken();
  const r=await fetch(AI_URL,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify({prompt:window.KD_LANG==='it'?'WICHTIG: Schreibe alle für Menschen lesbaren Texte (Titel, Beschreibungen, Abläufe, Coaching-Hinweise, Erklärungen) auf Italienisch, mit den italienischen Fachbegriffen des Torwarttrainings (FIGC: presa, tuffo, uscita alta/bassa, respinta, difesa della porta, difesa dello spazio, distribuzione). JSON-Schlüssel und vorgegebene Bereichs-/Schwerpunktnamen bleiben exakt wie vorgegeben (deutsch).\n\n'+prompt:window.KD_LANG==='en'?'WICHTIG: Schreibe alle für Menschen lesbaren Texte (Titel, Beschreibungen, Abläufe, Coaching-Hinweise, Erklärungen) auf Englisch (britisches Fußball-Englisch). JSON-Schlüssel und vorgegebene Bereichs-/Schwerpunktnamen bleiben exakt wie vorgegeben (deutsch).\n\n'+prompt:prompt}),signal:opt.signal});
  const o=await r.json().catch(()=>({}));if(!r.ok){if(o.error==='limit'){window.KD_AI_LEFT=0;try{toast(o.detail);}catch{}}throw Object.assign(new Error(o.detail||o.error||('KI-Fehler '+r.status)),{code:o.error||'ai'});}
  if(o.left!=null){window.KD_AI_LEFT=o.left;if(o.left<=10){try{toast(o.left?'Noch '+o.left+' KI-Anfragen diesen Monat.':'Das war deine letzte KI-Anfrage für diesen Monat.');}catch{}}}return pickJson(o.text);}};


/* ---------- Abo-Stufen (Kostenlos / Basis / Vollpaket / Verein) ----------
   Im Stammbereich (Eintracht) gilt immer das volle Paket. */
const PLANS={
  free:{name:'Kostenlos',drills:10,keepers:1,units:false,ki:false,youtube:false,load:false,design:false,library:false,club:false,wm:true},
  basis:{name:'Basis',drills:1e9,keepers:5,units:true,ki:false,youtube:false,load:false,design:false,library:false,club:false,wm:false},
  voll:{name:'Vollpaket',drills:1e9,keepers:1e9,units:true,ki:true,youtube:true,load:true,design:true,library:true,club:false,wm:false},
  verein:{name:'Verein',drills:1e9,keepers:1e9,units:true,ki:true,youtube:true,load:true,design:true,library:true,club:true,wm:false}};
const FEAT={units:'Einheiten und Wochenplaner',ki:'Der KI-Assistent',youtube:'Die YouTube-Verknüpfung',load:'Belastung und Entwicklung',design:'Eigenes Design',library:'Die Übungsbibliothek',club:'Trainer einladen'};
const NEED={units:'Basis',ki:'Vollpaket',youtube:'Vollpaket',load:'Vollpaket',design:'Vollpaket',library:'Vollpaket',club:'Verein'};
function effPlan(){const w=WSINFO;if(w.root)return 'verein';if(w.plan==='trial')return Date.now()<(w.trialEnd||0)?'voll':'free';return PLANS[w.plan]?w.plan:'free';}
function toast(t){let d=document.getElementById('kdPlanToast');if(!d){d=document.createElement('div');d.id='kdPlanToast';d.setAttribute('role','status');d.style.cssText='position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:200;max-width:min(460px,92vw);background:#18181b;color:#f4f4f5;border:1px solid #3f3f46;border-radius:14px;padding:12px 16px;font:15px/1.45 Inter,system-ui,sans-serif;box-shadow:0 12px 40px rgb(0 0 0/.45);cursor:pointer';d.title='Abo ansehen';d.onclick=()=>{d.hidden=true;window.dispatchEvent(new Event('kd-abo'));};document.body.appendChild(d);}d.textContent=t;d.hidden=false;clearTimeout(d._t);d._t=setTimeout(()=>d.hidden=true,6000);}
window.KDPLAN={
  id:effPlan,name:()=>PLANS[effPlan()].name,
  can:f=>!!PLANS[effPlan()][f],
  limit:k=>PLANS[effPlan()][k],
  wm:()=>!!PLANS[effPlan()].wm,
  graceLeft:()=>{const w=WSINFO;return !w.root&&w.graceUntil&&w.plan==='free'?Math.max(0,Math.ceil((w.graceUntil-Date.now())/864e5)):null;},
  trialLeft:()=>{const w=WSINFO;return !w.root&&w.plan==='trial'?Math.max(0,Math.ceil(((w.trialEnd||0)-Date.now())/864e5)):null;},
  need:f=>{if(KDPLAN.can(f))return true;toast((FEAT[f]||'Diese Funktion')+' ist im Abo „'+NEED[f]+'“ enthalten. Du nutzt gerade „'+KDPLAN.name()+'“.');return false;},
  count:(k,n)=>{const L=KDPLAN.limit(k);if(n<L)return true;toast('Mit „'+KDPLAN.name()+'“ sind bis zu '+L+(k==='drills'?' Übungen':' Torhüter')+' möglich. Mit „Basis“ oder „Vollpaket“ geht es unbegrenzt.');return false;}};

/* Hinweis zur Abo-Stufe (nur neue Bereiche) */
function planPill(){if(WSINFO.root)return;const mk=()=>{let d=document.getElementById('kdPlanPill');if(!d){d=document.createElement('div');d.id='kdPlanPill';
  d.style.cssText='position:fixed;left:12px;bottom:calc('+(matchMedia('(max-width:820px)').matches?'84px':'12px')+' + env(safe-area-inset-bottom));z-index:60;background:rgb(24 24 27/.92);color:#e4e4e7;border:1px solid #3f3f46;border-radius:999px;padding:7px 14px;font:600 13px/1.2 Inter,system-ui,sans-serif;backdrop-filter:blur(8px);cursor:pointer';d.setAttribute('role','button');d.tabIndex=0;d.onclick=()=>window.dispatchEvent(new Event('kd-abo'));d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();d.click();}};document.body.appendChild(d);}
  const left=KDPLAN.trialLeft(),gl=KDPLAN.graceLeft();if(gl){d.hidden=false;d.textContent='Noch '+gl+(gl===1?' Tag':' Tage')+': Abo wählen';d.title='Nach '+gl+' Tagen bleiben mit „Kostenlos“ nur 10 deiner Übungen nutzbar.';return;}d.hidden=!(left!=null)&&KDPLAN.name()!=='Kostenlos';d.textContent=left!=null&&left>0?'Test: noch '+left+(left===1?' Tag':' Tage'):'Abo: '+KDPLAN.name();d.title=left!=null?(left>0?'Testphase mit allen Funktionen des Vollpakets':'Testphase beendet – du nutzt jetzt „Kostenlos“'):'';};
  if(document.body)mk();else document.addEventListener('DOMContentLoaded',mk);}
let ready0;const readyP=new Promise(r=>ready0=r);const ready=()=>{ready0();try{planPill();}catch(_){}};
window.claude={use:async cap=>{await readyP;if(cap==='db')return ME?DB:null;if(cap==='user')return ME?USER:null;if(cap==='downloads')return DL;if(cap==='sample')return KDPLAN.can('ki')?(window.KD_AI||null):null;throw new Error('nicht verfügbar');}};
/* Einladung per Mail-Link: Jasi lädt ein, die Person klickt den Link, legt ein Passwort fest und ist drin */
const INV_URL=()=>location.origin+'/index.html?einladung=1';
const sendInvite=mail=>AUTH.sendSignInLinkToEmail(String(mail).trim().toLowerCase(),{url:INV_URL()+'&e='+encodeURIComponent(String(mail).trim().toLowerCase()),handleCodeInApp:true});
window.KD={auth:AUTH,fs:FS,boss:BOSS,sendInvite,ws:()=>({...WSINFO}),club:async n=>{await FS.doc('config/meta').set({name:n},{merge:true});WSINFO={...WSINFO,name:n};try{const c=JSON.parse(localStorage.getItem('kd-me')||'null');if(c){c.info=WSINFO;localStorage.setItem('kd-me',JSON.stringify(c));}}catch(_){}},signOut:()=>{try{localStorage.removeItem('kd-me');localStorage.removeItem('kd-auth');}catch(_){}return AUTH.signOut().then(()=>location.reload());}};

/* ---------- Anmeldung ---------- */
const $=s=>document.querySelector(s);
function gate(msg){const g=$('#kdGate');g.hidden=false;try{kdShow();}catch(_){}if(msg)$('#kgMsg').textContent=msg;}
const TRIAL_DAYS=14;
async function resolveMember(u){
  /* Ermittelt Bereich und Mitglieds-Kennung, ohne den laufenden Zustand zu ändern. */
  const em=String(u.email||'').toLowerCase();
  const ROOT=(id,adm)=>({id,ws:'',info:{root:true,id:'',admin:!!adm,plan:'verein',trialEnd:0}});
  if(em===BOSS)return ROOT(BOSS_ID,true);
  const m=await _doc('config/members').get().catch(()=>null);const rootMem=m&&m.exists?m.data():{};
  if(rootMem[em]){MEMBERS=rootMem;return ROOT(rootMem[em],false);}
  const uref=_doc('users/'+u.uid);const us=await uref.get();let ud=us.exists?us.data():null;
  const now=Date.now();
  /* 1) Einladung in einen Verein hat Vorrang */
  const inv=await _doc('invites/'+em).get().catch(()=>null);
  let target=inv&&inv.exists?inv.data().ws:'';
  /* sonst: der zuletzt genutzte Bereich, solange man dort noch Mitglied ist */
  if(!target&&ud&&ud.ws&&ud.ws!==ud.own){try{const x=await _doc('w/'+ud.ws+'/config/members').get();if(x.exists&&x.data()[em])target=ud.ws;}catch(_){}}
  /* 2) sonst der eigene Bereich (anlegen, wenn freigegeben oder wenn die Person schon Kunde war, z. B. nach Austritt) */
  if(!target){
    if(ud&&ud.own)target=ud.own;
    else{
      const pub=await _doc('pub/settings').get().catch(()=>null);
      let open=!!(pub&&pub.exists&&pub.data().open);
      /* Einzelne Personen vorab freischalten (nur Jasi trägt ein, jede Person sieht nur ihren eigenen Eintrag) */
      if(!open){try{const a=await _doc('allow/'+em).get();open=!!(a&&a.exists);}catch(_){}}
      /* Wer aus Jasis Bereich ausgetreten ist, hat noch keinen Konto-Eintrag, aber übergebene Übungen */
      let left=false;if(!open&&!ud){try{const h=await _col('handoff/'+em+'/drills').limit(1).get();left=!h.empty;}catch(_){}}
      if(!open&&!ud&&!left)return {id:''};
      if(!ud&&left)ud={email:em,fromRoot:true};
      const id=u.uid;
      await _doc('w/'+id+'/config/meta').set(ud?{admin:u.uid,adminEmail:em,name:'',plan:'free',created:now,trialEnd:0,graceUntil:now+30*864e5,fromClub:true}:{admin:u.uid,adminEmail:em,name:'',plan:'trial',created:now,trialEnd:now+TRIAL_DAYS*864e5});
      await _doc('w/'+id+'/config/members').set({[em]:'u_'+u.uid});
      ud={...(ud||{}),own:id,created:ud&&ud.created||now};target=id;}}
  if(!ud||ud.ws!==target||ud.email!==em){ud={...(ud||{}),email:em,ws:target};await uref.set(ud,{merge:true});}
  /* 3) Übungen, die beim Austritt aus einem Verein übergeben wurden, in den eigenen Bereich holen */
  if(target===ud.own){try{const h=await _col('handoff/'+em+'/drills').get();if(!h.empty){
    for(const d of h.docs){const v=d.data()||{};const {ws:_w,by:_b,...rest}=v;await _doc('w/'+target+'/trainers/u_'+u.uid+'/drills/'+d.id).set(rest);await _doc('handoff/'+em+'/drills/'+d.id).delete();}
    console.info('Übernommene Übungen:',h.size);}}catch(e){console.warn('Übergabe',e);}}
  const ws=target;let [mm,me]=await Promise.all([_doc('w/'+ws+'/config/members').get(),_doc('w/'+ws+'/config/meta').get()]);
  const mem=mm.exists?mm.data():{};let meta=me.exists?me.data():{};
  if(!mem[em])return {id:''};
  /* 4) Admin-Übergabe annehmen */
  if(meta.pendingAdmin===em&&meta.admin!==u.uid){try{await _doc('w/'+ws+'/config/meta').set({admin:u.uid,adminEmail:em,pendingAdmin:''},{merge:true});meta={...meta,admin:u.uid,adminEmail:em,pendingAdmin:''};}catch(e){console.warn('Admin-Übergabe',e);}}
  /* 5) Nach Austritt: 30 Tage Frist abgelaufen und kein Abo -> nur die 10 neuesten Übungen bleiben (wie im Konzept festgelegt) */
  if(ws===ud.own&&meta.plan==='free'&&meta.graceUntil&&now>meta.graceUntil&&!meta.graceDone){try{
    const c=await _col('w/'+ws+'/trainers/'+mem[em]+'/drills').get();
    const L=c.docs.map(d=>{let v={};try{v=JSON.parse(d.get('j')||'{}');}catch(_){}return {id:d.id,t:v.createdAt||d.get('t')||0};}).sort((x,y)=>y.t-x.t);
    for(const x of L.slice(10))await _doc('w/'+ws+'/trainers/'+mem[em]+'/drills/'+x.id).delete();
    await _doc('w/'+ws+'/config/meta').set({graceDone:now},{merge:true});meta.graceDone=now;}catch(e){console.warn('Frist',e);}}
  MEMBERS=mem;
  return {id:mem[em],ws:'w/'+ws+'/',info:{root:false,id:ws,admin:meta.admin===u.uid,plan:meta.plan||'free',trialEnd:meta.trialEnd||0,name:meta.name||'',seats:meta.seats||5,own:ud.own||'',pendingAdmin:meta.pendingAdmin||'',club:ws!==ud.own,graceUntil:meta.graceUntil||0,hasSub:!!meta.stripeCustomer,subStatus:meta.subStatus||'',periodEnd:meta.periodEnd||0,cancelAtEnd:!!meta.cancelAtEnd,cancelAt:meta.cancelAt||0,trialUntil:meta.trialUntil||0}};}
const applyWs=r=>{WS=r.ws||'';WSINFO=r.info||WSINFO;};
let LINKP=null;try{if(AUTH.isSignInWithEmailLink&&AUTH.isSignInWithEmailLink(location.href)){
  LINKP=(async()=>{const q=new URLSearchParams(location.search);let mail=q.get('e')||'';
    if(!mail)mail=prompt('Bitte bestätige deine E-Mail-Adresse:')||'';
    try{await AUTH.signInWithEmailLink(mail.trim().toLowerCase(),location.href);sessionStorage.setItem('kdSetPw','1');}
    catch(x){sessionStorage.setItem('kdLogin','1');setTimeout(()=>gate(x&&x.code==='auth/invalid-action-code'?'Dieser Einladungslink ist abgelaufen oder wurde schon benutzt. Melde dich mit E-Mail und Passwort an – oder bitte um eine neue Einladung.':'Anmeldung über den Link hat nicht geklappt ('+(x&&x.code||'Fehler')+').'),0);}
    try{history.replaceState(null,'',location.pathname+'?login');}catch(_){}})();}}catch(_){}
function askPw(u){const g=$('#kdGate');g.hidden=false;try{kdShow();}catch(_){}['#kgForm','#kgReg','#kgSoon','#kgDone'].forEach(s=>{const x=$(s);if(x)x.hidden=true;});
  const f=$('#kgSet');f.hidden=false;$('#ksetTxt').textContent='Du wurdest eingeladen ('+u.email+'). Lege jetzt dein Passwort fest – damit meldest du dich künftig an.';setTimeout(()=>$('#ksetPw').focus(),50);
  f.onsubmit=async e=>{e.preventDefault();const a=$('#ksetPw').value,b=$('#ksetPw2').value,M=$('#ksetMsg');
    if(a.length<8){M.textContent='Das Passwort braucht mindestens 8 Zeichen.';return;}if(a!==b){M.textContent='Die beiden Passwörter stimmen nicht überein.';return;}
    const B=$('#ksetGo');B.disabled=true;M.textContent='Wird gespeichert …';
    try{await u.updatePassword(a);sessionStorage.removeItem('kdSetPw');location.replace(location.pathname+'?login');}
    catch(x){M.textContent=x&&x.code==='auth/requires-recent-login'?'Bitte den Einladungslink noch einmal öffnen.':em(x);B.disabled=false;}};}
/* Vorführkonten: Beispielverein anlegen und jede Woche auffrischen (nur wenn Jasi die Adresse dafür freigeschaltet hat) */
async function demoRun(em,wait){const w=WSINFO;if(w.root||!w.admin||!ME)return 0;
  try{const a=await _doc('allow/'+em).get();if(!a.exists||a.data().demo!==true)return 0;
    if(wait){const g=$('#kdGate');g.hidden=false;try{kdShow();}catch(_){}['#kgForm','#kgReg','#kgSoon','#kgDone','#kgSet'].forEach(s=>{const x=$(s);if(x)x.hidden=true;});
      const t=document.createElement('div');t.className='kg';t.id='kgDemo';t.setAttribute('role','status');const lg=g.querySelector('.kg-logo');if(lg)t.append(lg.cloneNode(true));
      t.insertAdjacentHTML('beforeend','<h1>Keeper Desk</h1><p>Dein Beispielverein wird vorbereitet – das dauert einen Moment …</p>');g.append(t);}
    await new Promise((ok,no)=>{const x=document.createElement('script');x.src='demo.js?v=1';x.onload=ok;x.onerror=no;document.head.appendChild(x);});
    return await window.KD_DEMO(ME);}catch(e){console.warn('Beispielverein',e);return 0;}}
AUTH.onAuthStateChanged(async u=>{
  if(LINKP){const p=LINKP;LINKP=null;await p;u=AUTH.currentUser;}
  if(u&&sessionStorage.getItem('kdSetPw')){askPw(u);return;}
  try{if(u)localStorage.setItem('kd-auth','1');else localStorage.removeItem('kd-auth');}catch(_){}
  if(!u){try{const q=new URLSearchParams(location.search);if(!q.has('login')&&!sessionStorage.getItem('kdLogin')){location.replace('start.html?v='+Date.now().toString(36));return;}sessionStorage.setItem('kdLogin','1');}catch(_){}gate();return;}
  if(!u.emailVerified){gate('Bitte bestätige zuerst deine E-Mail-Adresse – wir haben dir einen Link geschickt. Danach hier neu anmelden.');$('#kgResend').hidden=false;return;}
  const em=String(u.email||'').toLowerCase();let c=null;try{c=JSON.parse(localStorage.getItem('kd-me')||'null');}catch(_){}
  const fast=c&&c.em===em&&c.id?c.id:'';
  const team=id=>{if(id==='p_malik')return;(async()=>{try{const t=FS.doc('team/'+id);const s=await t.get();const v=dec(s)||{};if(!v.name||v.email!==u.email||!v.joined)await t.set(enc({...v,email:u.email,name:v.name||u.displayName||'',joined:true}));}catch(_){}})();};
  const save=r=>{try{if(r.id)localStorage.setItem('kd-me',JSON.stringify({em,id:r.id,ws:r.ws||'',info:r.info||null}));else localStorage.removeItem('kd-me');}catch(_){}};
  if(fast){applyWs({ws:c.ws||'',info:c.info||{root:true,id:'',admin:em===BOSS,plan:'verein',trialEnd:0}});ME=fast;$('#kdGate').hidden=true;ready();team(fast);
    try{const r=await resolveMember(u);if(r.id!==fast||(r.ws||'')!==(c.ws||'')){save(r);location.reload();}else{WSINFO=r.info||WSINFO;save(r);demoRun(em);}}catch(_){}
    return;}
  let r={id:''};try{r=await resolveMember(u);}catch(e){gate('Kein Zugriff auf die Daten ('+(e.code||'Fehler')+').');return;}
  if(!r.id){save(r);gate('Diese E-Mail-Adresse ist noch nicht für Keeper Desk freigeschaltet. Bitte melde dich bei info@keeper-desk.de.');$('#kgOut').hidden=false;return;}
  save(r);applyWs(r);
  ME=r.id;if(await demoRun(em,true)){save({...r,info:WSINFO});location.reload();return;}
  $('#kdGate').hidden=true;team(r.id);
  ready();});

const ERR={'auth/invalid-credential':'E-Mail oder Passwort falsch.','auth/wrong-password':'E-Mail oder Passwort falsch.','auth/user-not-found':'Kein Konto mit dieser E-Mail – unten „Neues Konto erstellen“ wählen.','auth/email-already-in-use':'Für diese E-Mail gibt es schon ein Konto – bitte anmelden.','auth/weak-password':'Das Passwort braucht mindestens 6 Zeichen.','auth/invalid-email':'Das ist keine gültige E-Mail-Adresse.','auth/too-many-requests':'Zu viele Versuche – bitte kurz warten.','auth/network-request-failed':'Keine Verbindung zum Internet.'};
const em=e=>ERR[e&&e.code]||('Fehler: '+(e&&e.code||e));
document.addEventListener('DOMContentLoaded',()=>{
  /* Anmelden und Registrieren sind getrennte Fenster; Mails von Firebase auf Deutsch */
  try{AUTH.languageCode='de';}catch(_){}
  const show=v=>{$('#kgForm').hidden=v!=='in';$('#kgReg').hidden=v!=='up';$('#kgSoon').hidden=v!=='soon';$('#kgDone').hidden=v!=='done';const f=v==='in'?'#kgMail':v==='up'?'#krMail':v==='soon'?'#ksT':'#kdDoneGo';setTimeout(()=>{const x=$(f);x&&x.focus();},30);};
  /* Solange die Registrierung nicht freigegeben ist (pub/settings.open), kommt vor dem Formular der Hinweis „startet in Kürze“. Eingeladene kommen trotzdem weiter. */
  let regOpen=false;const regP=_doc('pub/settings').get().then(d=>{regOpen=!!(d.exists&&d.data().open);}).catch(()=>{});
  const askReg=async()=>{await Promise.race([regP,new Promise(r=>setTimeout(r,2500))]);show(regOpen?'up':'soon');};
  $('#ksInv').onclick=()=>show('up');
  $('#ksBack').onclick=()=>show('in');
  $('#kgSwitch').onclick=()=>{$('#krMsg').textContent='';if($('#kgMail').value)$('#krMail').value=$('#kgMail').value;askReg();};
  $('#krBack').onclick=()=>show('in');
  $('#kdDoneGo').onclick=()=>{$('#kgMsg').textContent='';$('#kgResend').hidden=true;show('in');};
  try{if(new URLSearchParams(location.search).has('neu'))askReg();}catch(_){}
  $('#kgForm').onsubmit=async e=>{e.preventDefault();const mail=$('#kgMail').value.trim(),pw=$('#kgPw').value;const b=$('#kgGo');b.disabled=true;$('#kgMsg').textContent='';
    try{await AUTH.signInWithEmailAndPassword(mail,pw);}catch(x){$('#kgMsg').textContent=em(x);}finally{b.disabled=false;}};
  $('#kgReg').onsubmit=async e=>{e.preventDefault();const M=$('#krMsg'),mail=$('#krMail').value.trim(),name=$('#krName').value.trim(),pw=$('#krPw').value,pw2=$('#krPw2').value;
    document.querySelectorAll('#kgReg input').forEach(i=>i.classList.remove('bad'));
    const bad=(id,t)=>{$(id).classList.add('bad');$(id).focus();M.textContent=t;};
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))return bad('#krMail','Bitte eine gültige E-Mail-Adresse eintragen.');
    if(name.length<2)return bad('#krName','Bitte einen Benutzernamen eintragen.');
    if(pw.length<8)return bad('#krPw','Das Passwort braucht mindestens 8 Zeichen.');
    if(pw!==pw2)return bad('#krPw2','Die beiden Passwörter stimmen nicht überein.');
    if(!$('#krAgb').checked){M.textContent='Bitte die AGB akzeptieren.';return;}
    const b=$('#krGo');b.disabled=true;b.textContent='Wird erstellt …';M.textContent='';
    try{const c=await AUTH.createUserWithEmailAndPassword(mail,pw);
      try{await c.user.updateProfile({displayName:name});}catch(_){}
      await c.user.sendEmailVerification({url:location.origin+location.pathname});
      try{await AUTH.signOut();}catch(_){}
      $('#kdDoneTxt').textContent='Wir haben eine E-Mail an '+mail+' geschickt.';$('#kgMail').value=mail;$('#kgPw').value='';$('#kgReg').reset();show('done');}
    catch(x){M.textContent=em(x);}finally{b.disabled=false;b.textContent='Konto erstellen';}};
  $('#kgForgot').onclick=async()=>{const mail=$('#kgMail').value.trim();if(!mail){$('#kgMsg').textContent='Bitte zuerst die E-Mail-Adresse eintragen.';return;}try{await AUTH.sendPasswordResetEmail(mail);$('#kgMsg').textContent='Link zum Zurücksetzen wurde an '+mail+' geschickt.';}catch(x){$('#kgMsg').textContent=em(x);}};
  $('#kgResend').onclick=async()=>{try{await AUTH.currentUser.sendEmailVerification({url:location.origin+location.pathname});$('#kgMsg').textContent='Bestätigungs-Mail wurde erneut geschickt.';}catch(x){$('#kgMsg').textContent=em(x);}};
  $('#kgOut').onclick=()=>KD.signOut();
});

/* ---------- YouTube direkt in der App ---------- */
const ytId=u=>{const m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);return m?m[1]:'';};
const ytT=u=>{const m=String(u||'').match(/[?&#]t=(\d+)/);return m?+m[1]:0;};
window.kdPlay=(url,title)=>{const id=ytId(url);if(!id)return false;const d=$('#kdYt');$('#kdYtT').textContent=title||'Video';
  $('#kdYtF').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&start=${ytT(url)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube-Video"></iframe>`;
  $('#kdYtO').href='https://www.youtube.com/watch?v='+id+(ytT(url)?'&t='+ytT(url)+'s':'');d.hidden=false;return true;};
const closeYt=()=>{$('#kdYt').hidden=true;$('#kdYtF').innerHTML='';};
document.addEventListener('click',e=>{
  if(e.target.closest('#kdYtX')||e.target.id==='kdYt'){closeYt();return;}
  const a=e.target.closest('a[href]');if(!a||a.id==='kdYtO')return;
  const h=a.getAttribute('href');if(!/youtu\.?be/.test(h))return;
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(kdPlay(h,(a.closest('li')&&a.closest('li').innerText.split('\n')[0])||a.textContent.trim())){e.preventDefault();e.stopPropagation();}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#kdYt').hidden)closeYt();});
})();
