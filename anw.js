/* Keeper Desk – Anwesenheit der Trainer
   Zählt pro Trainer: eigene Trainings, Vertretungen, Spiele und Fehltage.
   Jeder Trainer sieht seine eigenen Zahlen, der Chef (Bereichs-/Vereins-Admin) alle.
   Nutzt Variablen aus dem Hauptskript (db, me, isBoss, team, area, MALIK, esc, isoD, nickOf, canSee, mnMonth). */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const X=()=>window.KD_CTX||{};
const g=k=>{try{const v=X()[k];return typeof v==='function'&&['db','me','isBoss','team','area','mnMonth'].includes(k)?v():v;}catch{return undefined;}};
let db,me,isBoss,team,area,MALIK,esc,isoD,nickOf,canSee,mnMonth;
function sync(){db=g('db');me=g('me');isBoss=g('isBoss');team=g('team')||[];area=g('area');MALIK=g('MALIK');esc=X().esc||(t=>String(t));isoD=X().isoD;nickOf=X().nickOf||(x=>x);canSee=X().canSee||(()=>true);mnMonth=g('mnMonth');}
const GRUND=['Urlaub','Krank','Lehrgang / Fortbildung','Privat','Sonstiges'];
let per='monat',cache=null,cacheAt=0,busy=false;

function ok(){sync();try{return !!(window.KD_CTX&&db&&me&&area!==MALIK);}catch{return false;}}
function mates(){try{const iv=X().isV||(()=>false);return team.filter(t=>t&&t.id&&!t.removed&&t.id!==MALIK&&!iv(t.id)&&canSee(t.id));}catch{return [];}}
function chef(){try{return !!isBoss||!!(X().VIEW&&X().VIEW());}catch{return false;}}
const today=()=>isoD(new Date());
function range(){const m=(typeof mnMonth!=='undefined'&&mnMonth)?new Date(mnMonth):new Date();const y=m.getFullYear(),mo=m.getMonth();
  if(per==='saison'){const sy=mo>=6?y:y-1;return {from:sy+'-07-01',to:(sy+1)+'-06-30',label:'Saison '+sy+'/'+String(sy+1).slice(2)};}
  const last=new Date(y,mo+1,0).getDate();const p=n=>String(n).padStart(2,'0');
  return {from:y+'-'+p(mo+1)+'-01',to:y+'-'+p(mo+1)+'-'+p(last),label:m.toLocaleDateString('de-DE',{month:'long',year:'numeric'})};}
const inR=(d,r)=>{d=String(d||'').slice(0,10);return d>=r.from&&d<=r.to&&d<=today();};
const leaderOf=(s,owner)=>s.leiter||s.vertretung||owner;
function days(a,b){const out=[];let d=new Date(a+'T12:00:00'),e=new Date((b||a)+'T12:00:00');let n=0;while(d<=e&&n<400){out.push(isoD(d));d.setDate(d.getDate()+1);n++;}return out;}

async function load(force){
  if(!force&&cache&&Date.now()-cacheAt<60000)return cache;
  const ids=chef()?mates().map(t=>t.id):[...new Set([me,...mates().map(t=>t.id)])];
  if(!ids.includes(me)&&!(X().VIEW&&X().VIEW()))ids.push(me);
  const ses={},mat={},pres={},cov={};
  await Promise.all(ids.map(async t=>{
    try{const q=await db.collection('trainers/'+t+'/sessions').get();ses[t]=q.docs.map(d=>({id:d.id,...d.data()}));}catch{ses[t]=[];}
    try{const q=await db.collection('matchcover/'+t+'/items').get();cov[t]=q.docs.map(d=>({id:d.id,...d.data()}));}catch{cov[t]=[];}
    if(t===me||chef()){try{const q=await db.collection('trainers/'+t+'/matches').get();mat[t]=q.docs.map(d=>({id:d.id,...d.data()}));}catch{mat[t]=[];}
      try{const q=await db.collection('presence/'+t+'/items').get();pres[t]=q.docs.map(d=>({id:d.id,...d.data()}));}catch{pres[t]=[];}}
  }));
  cache={ids,ses,mat,pres,cov};cacheAt=Date.now();return cache;}

function stats(t,C,r){
  const fehl=new Set();(C.pres[t]||[]).filter(x=>x.type==='fehl').forEach(x=>days(x.from,x.to).forEach(d=>{if(inR(d,r))fehl.add(d);}));
  let own=0,vert=0,vertBy=0;
  for(const a of C.ids){for(const s of (C.ses[a]||[])){if(!inR(s.date,r))continue;const L=leaderOf(s,a);
    if(a===t){if(L===t)own++;else vertBy++;}else if(L===t)vert++;}}
  const gone=new Set((C.cov[t]||[]).filter(c=>c.by&&c.by!==t).map(c=>c.id));
  let sp=0,spBy=0;(C.mat[t]||[]).forEach(m=>{if(!inR(m.date,r)||m.cancelled)return;if(gone.has(m.id)){spBy++;return;}if(!fehl.has(String(m.date).slice(0,10)))sp++;});
  let spv=0;for(const a of C.ids){if(a===t)continue;(C.cov[a]||[]).forEach(c=>{if(c.by===t&&inR(c.date,r))spv++;});}sp+=spv;
  (C.pres[t]||[]).forEach(x=>{if(x.type==='spiel'&&inR(x.date,r))sp++;});
  return {own,vert,vertBy,sp,spv,spBy,fehl:fehl.size};}

function tile(n,l,sub){return `<div class="aw-t"><b>${n}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`;}

async function render(force){
  sync();const P=$('#anwP');if(!P)return;if(!ok()){P.hidden=true;return;}P.hidden=false;
  if(busy)return;busy=true;const r=range();
  P.querySelector('#awPer').textContent=r.label;
  P.querySelectorAll('[data-awper]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.awper===per)));
  try{const C=await load(force);const s=stats(me,C,r);
    $('#awMine').innerHTML=tile(s.own,'Eigene Trainings')+tile(s.vert,'Vertretungen','für Kollegen geleitet')+tile(s.sp,'Spiele',s.spv?('davon '+s.spv+' vertreten'):'')+tile(s.fehl,'Fehltage');
    const covs=[];for(const a of C.ids){if(a===me)continue;(C.cov[a]||[]).forEach(c=>{if(c.by===me)covs.push({...c,type:'spielv',owner:a});});}
    const mine=[...(C.pres[me]||[]),...covs].sort((a,b)=>String(b.from||b.date).localeCompare(String(a.from||a.date)));
    $('#awList').innerHTML=mine.length?mine.slice(0,30).map(x=>{const d=x.type==='fehl'?(x.from===x.to||!x.to?fmt(x.from):fmt(x.from)+' – '+fmt(x.to)):fmt(x.date);
      const t=x.type==='fehl'?`<b>${esc(x.grund||'Abwesend')}</b>`:x.type==='spielv'?`<b>${esc('Spiel vertreten für '+nickOf(x.owner))}</b> ${esc(x.label||'')}`:`<b>Spiel</b> ${esc(x.label||'')}`;
      return `<li><span>${t}<small>${d}${x.note?' · '+esc(x.note):''}</small></span><button type="button" class="btn sm ghost" data-awdel="${esc(x.id)}"${x.type==='spielv'?` data-awown="${esc(x.owner)}"`:''} aria-label="Eintrag löschen">✕</button></li>`;}).join(''):'<li class="muted">Noch keine Abwesenheiten oder Zusatzspiele eingetragen.</li>';
    const T=$('#awTeam');
    if(chef()&&mates().length>=1){T.hidden=false;
      const rows=mates().map(t=>({t,s:stats(t.id,C,r)})).sort((a,b)=>(b.s.own+b.s.vert)-(a.s.own+a.s.vert));
      T.innerHTML=`<h3>Alle Trainer <span class="muted">· nicht für die anderen Trainer sichtbar</span></h3><div class="aw-rep"><button type="button" class="btn pri" id="nlzOpen">Bericht als PDF</button></div><div class="aw-tw"><table class="aw-tb"><thead><tr><th>Trainer</th><th>Eigene Trainings</th><th>Vertretungen</th><th>Vertreten worden</th><th>Spiele</th><th>Spiele vertreten</th><th>Fehltage</th></tr></thead><tbody>`+
        rows.map(({t,s})=>`<tr><td>${esc(nickOf(t.id))}</td><td>${s.own}</td><td>${s.vert}</td><td>${s.vertBy}</td><td>${s.sp}</td><td>${s.spv}</td><td>${s.fehl}</td></tr>`).join('')+`</tbody></table></div>
        <p class="muted aw-note">Trainings zählen bis heute. Spiele: Spiele der eigenen Mannschaft (ohne Fehltage und ohne Spiele, die ein Kollege vertreten hat) plus vertretene Spiele und Zusatzspiele.</p>`;
    }else{T.hidden=true;T.innerHTML='';}
  }catch(e){$('#awMine').innerHTML='<p class="muted">Anwesenheit konnte nicht geladen werden.</p>';}
  finally{busy=false;}}
const fmt=d=>{if(!d)return '';const x=new Date(String(d).slice(0,10)+'T12:00:00');return x.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});};

function build(){
  const host=document.querySelector('#v-monat .mn-two');if(!host||$('#anwP'))return;
  host.insertAdjacentHTML('afterend',`<div class="panel aw" id="anwP" hidden>
   <div class="aw-h"><h2>Anwesenheit</h2><div class="aw-per" role="group" aria-label="Zeitraum"><button type="button" data-awper="monat">Monat</button><button type="button" data-awper="saison">Saison</button></div><span class="muted" id="awPer"></span>
   <div class="aw-acts"><button type="button" class="btn" id="awAbs">+ Abwesenheit</button><button type="button" class="btn ghost" id="awCov">+ Spiel vertreten</button><button type="button" class="btn ghost" id="awGame">+ Zusatzspiel</button></div></div>
   <div class="aw-tiles" id="awMine"></div>
   <details class="aw-d"><summary>Meine Einträge</summary><ul class="aw-l" id="awList"></ul></details>
   <div id="awTeam" hidden></div></div>`);
  document.body.insertAdjacentHTML('beforeend',`<div class="dlg" id="awDlg" role="dialog" aria-modal="true" aria-labelledby="awDT"><form class="panel" id="awF">
   <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><h2 id="awDT" style="margin:0">Abwesenheit eintragen</h2><button type="button" class="btn" data-awx aria-label="Schließen">✕</button></div>
   <div id="awFehl"><div class="tp-g2"><div><label class="f" for="awFrom">Von</label><input type="date" id="awFrom" required></div><div><label class="f" for="awTo">Bis</label><input type="date" id="awTo"></div></div>
   <label class="f" for="awGr">Grund</label><select id="awGr">${GRUND.map(g=>`<option>${g}</option>`).join('')}</select></div>
   <div id="awSp" hidden><label class="f" for="awSD">Datum</label><input type="date" id="awSD"><label class="f" for="awSL">Mannschaft / Spiel</label><input type="text" id="awSL" maxlength="80" placeholder="z. B. U17 gegen SV Rheinau"></div>
   <div id="awCv" hidden><label class="f" for="awVC">Für welchen Trainer?</label><select id="awVC"></select><label class="f" for="awVM">Welches Spiel?</label><select id="awVM"></select><p class="muted" id="awVH" style="font-size:12.5px;margin:6px 0 0"></p></div>
   <label class="f" for="awNote">Notiz <span class="muted">(optional)</span></label><input type="text" id="awNote" maxlength="120">
   <div class="actions"><button type="submit" class="btn pri">Speichern</button><span class="muted" id="awMsg"></span></div></form></div>`);
  $('#anwP').addEventListener('click',async e=>{
    const pb=e.target.closest('[data-awper]');if(pb){per=pb.dataset.awper;render();return;}
    const del=e.target.closest('[data-awdel]');if(del){if(!confirm('Diesen Eintrag löschen?'))return;const o=del.dataset.awown;try{await db.doc(o?('matchcover/'+o+'/items/'+del.dataset.awdel):('presence/'+me+'/items/'+del.dataset.awdel)).delete();render(true);}catch{alert('Löschen fehlgeschlagen.');}return;}
    if(e.target.closest('#awAbs'))open('fehl');else if(e.target.closest('#awGame'))open('spiel');else if(e.target.closest('#awCov'))open('spielv');});
  $('#awVC').addEventListener('change',fillMatches);
  const D=$('#awDlg');D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-awx]'))D.classList.remove('on');});
  $('#awF').addEventListener('submit',async e=>{e.preventDefault();const m=$('#awMsg'),mode=D.dataset.mode;let d;
    if(mode==='fehl'){const f=$('#awFrom').value,t=$('#awTo').value||f;if(!f){m.textContent='Bitte ein Datum wählen.';return;}if(t<f){m.textContent='„Bis“ liegt vor „Von“.';return;}
      d={type:'fehl',from:f,to:t,grund:$('#awGr').value,note:$('#awNote').value.trim(),createdAt:Date.now()};}
    else if(mode==='spielv'){const c=$('#awVC').value,o=$('#awVM').selectedOptions[0];if(!c||!o||!o.value){m.textContent='Bitte Trainer und Spiel wählen.';return;}
      m.textContent='Speichere …';try{await db.doc('matchcover/'+c+'/items/'+o.value).set({by:me,date:o.dataset.d,label:o.dataset.l||'',note:$('#awNote').value.trim(),createdAt:Date.now()});D.classList.remove('on');render(true);}catch{m.textContent='Speichern fehlgeschlagen.';}return;}
    else{const dt=$('#awSD').value;if(!dt){m.textContent='Bitte ein Datum wählen.';return;}if(dt>today()){m.textContent='Spiele zählen erst, wenn sie stattgefunden haben.';return;}
      d={type:'spiel',date:dt,label:$('#awSL').value.trim(),note:$('#awNote').value.trim(),createdAt:Date.now()};}
    m.textContent='Speichere …';try{await db.doc('presence/'+me+'/items/'+crypto.randomUUID()).set(d);D.classList.remove('on');render(true);}catch{m.textContent='Speichern fehlgeschlagen.';}});
}
async function fillMatches(){const c=$('#awVC').value,S=$('#awVM'),H=$('#awVH');S.innerHTML='<option value="">Lade …</option>';H.textContent='';if(!c){S.innerHTML='';return;}
  try{const lim=isoD(new Date(Date.now()-120*864e5));const [q,cq]=await Promise.all([db.collection('trainers/'+c+'/matches').get(),db.collection('matchcover/'+c+'/items').get().catch(()=>({docs:[]}))]);
    const taken=new Set(cq.docs.map(d=>d.id));
    const ms=q.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.date&&!x.cancelled&&String(x.date).slice(0,10)<=today()&&String(x.date).slice(0,10)>=lim&&!taken.has(x.id)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    if(!ms.length){S.innerHTML='<option value="">Kein offenes Spiel</option>';H.textContent='Im Spielplan von '+nickOf(c)+' steht kein Spiel (letzte 4 Monate), das noch nicht vertreten wurde. Spiele außerhalb des Spielplans über „+ Zusatzspiel“ eintragen.';return;}
    S.innerHTML=ms.map(x=>{const l=[x.home,x.away].filter(Boolean).join(' – ')||x.opponent||'Spiel';const d=String(x.date).slice(0,10);return `<option value="${esc(x.id)}" data-d="${esc(d)}" data-l="${esc(l)}">${esc(fmt(d)+' · '+l)}</option>`;}).join('');
    H.textContent='Das Spiel zählt bei dir und nicht mehr bei '+nickOf(c)+'.';}
  catch{S.innerHTML='<option value="">Spielplan nicht erreichbar</option>';}}
function open(mode){const D=$('#awDlg');D.dataset.mode=mode;$('#awDT').textContent=mode==='fehl'?'Abwesenheit eintragen':mode==='spielv'?'Spiel vertreten':'Zusatzspiel eintragen';
  $('#awFehl').hidden=mode!=='fehl';$('#awSp').hidden=mode!=='spiel';$('#awCv').hidden=mode!=='spielv';
  if(mode==='spielv'){const ms=mates().filter(t=>t.id!==me);$('#awVC').innerHTML=ms.length?ms.map(t=>`<option value="${esc(t.id)}">${esc(nickOf(t.id))}</option>`).join(''):'<option value="">Keine Kollegen</option>';fillMatches();}$('#awMsg').textContent='';$('#awNote').value='';
  const t=today();$('#awFrom').value=t;$('#awTo').value='';$('#awSD').value=t;$('#awSL').value='';D.classList.add('on');setTimeout(()=>(mode==='fehl'?$('#awFrom'):mode==='spielv'?$('#awVC'):$('#awSD')).focus(),60);}

const css=document.createElement('style');css.textContent=`
.aw{margin-top:18px}.aw-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.aw-h h2{font-size:20px;margin:0}
.aw-per{display:inline-flex;border:1px solid var(--line);border-radius:99px;padding:3px;gap:2px}.aw-per button{border:0;background:transparent;color:var(--mute);font:inherit;font-weight:700;font-size:13px;padding:6px 12px;border-radius:99px;cursor:pointer;min-height:32px}
.aw-per button[aria-pressed="true"]{background:var(--acc);color:#111}.aw-acts{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}.aw-acts .btn{white-space:nowrap}
.aw-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px}
.aw-t{background:var(--sf2);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}.aw-t b{font-size:26px;line-height:1.1}.aw-t span{font-weight:650;font-size:14px}.aw-t small{color:var(--mute);font-size:12px}
.aw-d{margin-top:12px}.aw-d summary{cursor:pointer;font-weight:650;padding:6px 0}.aw-l{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.aw-l li{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--sf2);border-radius:12px;padding:8px 12px}.aw-l li span{display:flex;flex-direction:column}.aw-l small{color:var(--mute);font-size:12.5px}
#awTeam h3{font-size:17px;margin:18px 0 8px}.aw-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}.aw-tb th:first-child,.aw-tb td:first-child{position:sticky;left:0;background:var(--sf,#1b1b1b);z-index:1}.aw-tb{width:100%;border-collapse:collapse;font-size:14px;min-width:640px}
.aw-tb th,.aw-tb td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line)}.aw-tb th{font-size:12px;color:var(--mute);font-weight:700}.aw-tb td:not(:first-child),.aw-tb th:not(:first-child){text-align:center}
.aw-note{font-size:12.5px;margin-top:8px}.aw-rep{margin:-2px 0 10px}
@media(max-width:820px){.aw-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.aw-acts{margin-left:0;width:100%;display:grid;grid-template-columns:1fr 1fr}.aw-acts .btn{white-space:normal;padding-left:8px;padding-right:8px}.aw-acts #awAbs{grid-column:1/-1}}`;
document.head.appendChild(css);

function hook(){build();
  const re=()=>{if(location.hash==='#monat')render();};
  addEventListener('hashchange',re);
  ['mnPrev','mnNext','mnToday'].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>setTimeout(()=>render(),50));});
  window.KD_ANW={render,reset:()=>{cache=null;},load,stats,mates,days};
  let n=0;const iv=setInterval(()=>{if(ok()&&location.hash==='#monat'){render();clearInterval(iv);}if(++n>60)clearInterval(iv);},1000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
})();
