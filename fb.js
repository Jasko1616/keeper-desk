/* Keeper Desk – Web-Version: Firebase statt Claude-Speicher.
   Stellt dieselbe Schnittstelle bereit, die die App erwartet: claude.use('db'|'user'|'downloads'|'sample'). */
(function(){
const CFG={apiKey:"AIzaSyCvCDGYB53BpnTrgcfoijbeAL-A0pNw38I",authDomain:"keeper-desk-abecd.firebaseapp.com",projectId:"keeper-desk-abecd",storageBucket:"keeper-desk-abecd.firebasestorage.app",messagingSenderId:"197411569388",appId:"1:197411569388:web:a3560344e1e1bd4f33afc9"};
const BOSS='fejzicjasko372@gmail.com', BOSS_ID='u_AuNhXa8EKTCZL_tnnzXsdg';
firebase.initializeApp(CFG);
const AUTH=firebase.auth(), FS=firebase.firestore();
try{FS.enablePersistence({synchronizeTabs:true}).catch(()=>{});}catch(_){}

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
const USER={
  id:async()=>ME,
  isOwner:async()=>ME===BOSS_ID,
  email:()=>AUTH.currentUser&&AUTH.currentUser.email,
  profiles:async ids=>{const out={};try{const s=await FS.collection('team').get();s.docs.forEach(d=>{const v=dec(d)||{};out[d.id]={name:v.name||v.nick||''};});}catch(_){}const r={};ids.forEach(i=>r[i]=out[i]||{name:''});return r;}};

const DL={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename||'download';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}};

/* KI über eigenen Cloudflare-Worker (Schlüssel liegt nur dort) */
const AI_URL=window.KD_AI_URL||'';
const pickJson=t=>{t=String(t||'').replace(/```(?:json)?/g,'');const a=t.indexOf('{'),b=t.lastIndexOf('}');return JSON.parse(a>=0&&b>a?t.slice(a,b+1):t);};
if(AI_URL)window.KD_AI={json:async(prompt,opt={})=>{const tok=await AUTH.currentUser.getIdToken();
  const r=await fetch(AI_URL,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify({prompt}),signal:opt.signal});
  const o=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(o.detail||o.error||('KI-Fehler '+r.status)),{code:o.error||'ai'});return pickJson(o.text);}};

let ready;const readyP=new Promise(r=>ready=r);
window.claude={use:async cap=>{await readyP;if(cap==='db')return ME?DB:null;if(cap==='user')return ME?USER:null;if(cap==='downloads')return DL;if(cap==='sample')return window.KD_AI||null;throw new Error('nicht verfügbar');}};
window.KD={auth:AUTH,fs:FS,boss:BOSS,signOut:()=>{try{localStorage.removeItem('kd-me');}catch(_){}return AUTH.signOut().then(()=>location.reload());}};

/* ---------- Anmeldung ---------- */
const $=s=>document.querySelector(s);
function gate(msg){const g=$('#kdGate');g.hidden=false;try{kdShow();}catch(_){}if(msg)$('#kgMsg').textContent=msg;}
async function resolveMember(u){
  const em=String(u.email||'').toLowerCase();
  if(em===BOSS)return BOSS_ID;
  const m=await FS.doc('config/members').get();MEMBERS=m.exists?m.data():{};
  return MEMBERS[em]||'';}
AUTH.onAuthStateChanged(async u=>{
  if(!u){try{const q=new URLSearchParams(location.search);if(!q.has('login')&&!sessionStorage.getItem('kdLogin')){location.replace('start.html?v=4');return;}sessionStorage.setItem('kdLogin','1');}catch(_){}gate();return;}
  if(!u.emailVerified){gate('Bitte bestätige zuerst deine E-Mail-Adresse – wir haben dir einen Link geschickt. Danach hier neu anmelden.');$('#kgResend').hidden=false;return;}
  const em=String(u.email||'').toLowerCase();let c=null;try{c=JSON.parse(localStorage.getItem('kd-me')||'null');}catch(_){}
  const fast=c&&c.em===em&&c.id?c.id:'';
  const team=id=>{if(id==='p_malik')return;(async()=>{try{const t=FS.doc('team/'+id);const s=await t.get();const v=dec(s)||{};if(!v.name||v.email!==u.email||!v.joined)await t.set(enc({...v,email:u.email,name:v.name||u.displayName||'',joined:true}));}catch(_){}})();};
  if(fast){ME=fast;$('#kdGate').hidden=true;ready();team(fast);
    try{const id=await resolveMember(u);if(id!==fast){try{if(id)localStorage.setItem('kd-me',JSON.stringify({em,id}));else localStorage.removeItem('kd-me');}catch(_){}location.reload();}}catch(_){}
    return;}
  let id='';try{id=await resolveMember(u);}catch(e){gate('Kein Zugriff auf die Daten ('+(e.code||'Fehler')+').');return;}
  if(!id){try{localStorage.removeItem('kd-me');}catch(_){}gate('Diese E-Mail-Adresse ist noch nicht für Keeper Desk freigeschaltet. Bitte Jasi Bescheid geben.');$('#kgOut').hidden=false;return;}
  try{localStorage.setItem('kd-me',JSON.stringify({em,id}));}catch(_){}
  ME=id;$('#kdGate').hidden=true;team(id);
  ready();});

const ERR={'auth/invalid-credential':'E-Mail oder Passwort falsch.','auth/wrong-password':'E-Mail oder Passwort falsch.','auth/user-not-found':'Kein Konto mit dieser E-Mail – unten „Konto anlegen“ wählen.','auth/email-already-in-use':'Für diese E-Mail gibt es schon ein Konto – bitte anmelden.','auth/weak-password':'Das Passwort braucht mindestens 6 Zeichen.','auth/invalid-email':'Das ist keine gültige E-Mail-Adresse.','auth/too-many-requests':'Zu viele Versuche – bitte kurz warten.','auth/network-request-failed':'Keine Verbindung zum Internet.'};
const em=e=>ERR[e&&e.code]||('Fehler: '+(e&&e.code||e));
document.addEventListener('DOMContentLoaded',()=>{
  let mode='in';
  const setMode=m=>{mode=m;$('#kgGo').textContent=m==='in'?'Anmelden':'Konto anlegen';$('#kgSwitch').textContent=m==='in'?'Noch kein Konto? Konto anlegen':'Schon ein Konto? Anmelden';$('#kgPw').autocomplete=m==='in'?'current-password':'new-password';$('#kgMsg').textContent='';};
  $('#kgSwitch').onclick=()=>setMode(mode==='in'?'up':'in');
  $('#kgForm').onsubmit=async e=>{e.preventDefault();const mail=$('#kgMail').value.trim(),pw=$('#kgPw').value;const b=$('#kgGo');b.disabled=true;$('#kgMsg').textContent='';
    try{if(mode==='in')await AUTH.signInWithEmailAndPassword(mail,pw);
      else{const c=await AUTH.createUserWithEmailAndPassword(mail,pw);await c.user.sendEmailVerification({url:location.origin+location.pathname});$('#kgMsg').textContent='Konto angelegt. Wir haben dir eine E-Mail geschickt – bitte den Link darin anklicken und dich dann hier anmelden.';setMode('in');}}
    catch(x){$('#kgMsg').textContent=em(x);}finally{b.disabled=false;}};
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
