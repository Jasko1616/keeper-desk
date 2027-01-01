/* Keeper Desk – Hilfe-Assistent (KI-Chat für Fragen zur Bedienung)
   Läuft über den KI-Worker (mode:'help'). Bekommt nur die Frage, den bisherigen Hilfe-Verlauf,
   die aktuelle Seite, die Abo-Stufe und die Rolle – keine Übungen, Torhüter oder sonstigen Daten. */
(()=>{
if(!window.KD_AI_URL)return;
const EN=()=>window.KD_LANG==='en';
const IT=()=>window.KD_LANG==='it';
const T=(de,en)=>EN()?en:IT()&&window.KD_T?KD_T(de):de;
const css=`
.kh-btn{position:fixed;right:20px;bottom:78px;z-index:41;border:2px solid var(--k-acc,#c9a96e);border-radius:999px;background:var(--k-card,#18181b);color:var(--k-ink,#f4f4f5);font:inherit;font-weight:800;font-size:15px;padding:10px 16px;cursor:pointer;box-shadow:0 6px 20px rgb(0 0 0/.35);display:flex;align-items:center;gap:7px}
.kh-btn b{color:var(--k-acc,#c9a96e);font-size:14px}
.kh-btn:hover{background:var(--k-card2,#27272a)}
body.kh-solo .kh-btn{bottom:20px}
body:has(.dlg.on) .kh-btn{display:none!important}
.kh-p{position:fixed;right:20px;bottom:132px;z-index:60;width:min(400px,calc(100vw - 24px));height:min(560px,calc(100dvh - 170px));background:var(--k-card,#18181b);color:var(--k-ink,#f4f4f5);border:1px solid var(--k-line,#3f3f46);border-radius:18px;box-shadow:0 20px 60px rgb(0 0 0/.5);display:flex;flex-direction:column;overflow:hidden}
.kh-p[hidden]{display:none}
.kh-h{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--k-line,#3f3f46)}
.kh-h b{flex:1;font-size:15px}.kh-h small{display:block;font-weight:400;font-size:12px;opacity:.6}
.kh-x{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border-radius:12px;border:1px solid color-mix(in srgb,var(--k-ink,#f4f4f5) 22%,transparent);background:transparent;color:inherit;font-size:20px;font-weight:650;line-height:1;cursor:pointer}.kh-x:hover{background:color-mix(in srgb,var(--k-ink,#f4f4f5) 8%,transparent)}
.kh-l{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.kh-m{max-width:88%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}
.kh-m.u{align-self:flex-end;background:var(--k-acc,#c9a96e);color:var(--k-accf,#140f06);border-bottom-right-radius:4px}
.kh-m.a{align-self:flex-start;background:var(--k-card2,#27272a);border-bottom-left-radius:4px}
.kh-m.e{align-self:center;background:none;color:#f87171;font-size:13px;text-align:center}
.kh-m.w{opacity:.6;font-style:italic}
.kh-sg{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}
.kh-sg button{background:none;border:1px solid var(--k-line,#3f3f46);color:inherit;border-radius:999px;padding:6px 10px;font:inherit;font-size:12.5px;cursor:pointer}
.kh-f{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--k-line,#3f3f46)}
.kh-f textarea{flex:1;resize:none;min-height:40px;max-height:110px;border-radius:12px;border:1px solid var(--k-line,#3f3f46);background:var(--k-bg,#09090b);color:inherit;font:inherit;font-size:14px;padding:9px 11px}
.kh-f button{border:0;border-radius:12px;background:var(--k-acc,#c9a96e);color:var(--k-accf,#140f06);font:inherit;font-weight:700;padding:0 14px;cursor:pointer}
.kh-f button:disabled{opacity:.5}
.kh-mail{display:block;text-align:center;font-size:12.5px;padding:0 12px 10px;color:var(--k-acc,#c9a96e)}
@media(max-width:820px){.kh-btn{right:12px;bottom:calc(126px + env(safe-area-inset-bottom));padding:7px 13px;font-size:14px}
 body.kh-solo .kh-btn{bottom:calc(78px + env(safe-area-inset-bottom))}
 .kh-p{right:0;left:0;bottom:0;top:0;width:100vw;height:100dvh;border-radius:0;border:0}}
body.kh-open #chBtn{display:none!important}
body.kh-solo .kh-p{bottom:74px}
@media print{.kh-btn,.kh-p{display:none!important}}
body .ch-btn,body .kh-btn{box-sizing:border-box;width:116px;height:46px;padding:0 12px;justify-content:center;font-size:15px;line-height:1}
@media(max-width:820px){body .ch-btn,body .kh-btn{width:104px;height:40px;padding:0 10px;font-size:14px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const btn=document.createElement('button');btn.type='button';btn.className='kh-btn';
const P=document.createElement('div');P.className='kh-p';P.hidden=true;P.setAttribute('role','dialog');
const KEY='kdHelp';let hist=[];try{hist=JSON.parse(sessionStorage.getItem(KEY)||'[]');}catch(_){}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(hist.slice(-20)));}catch(_){}};
function build(){
  P.setAttribute('aria-label',T('Keeper Desk Hilfe','Keeper Desk help'));
  P.innerHTML=`<div class="kh-h"><b>${T('Keeper Desk Hilfe','Keeper Desk help')}<small>${T('Frag mich alles zur Bedienung','Ask me anything about using the app')}</small></b><button type="button" class="kh-x" aria-label="${T('Schließen','Close')}">×</button></div>
  <div class="kh-l" aria-live="polite"></div><div class="kh-sg"></div>
  <form class="kh-f"><textarea rows="1" placeholder="${T('Deine Frage …','Your question …')}" aria-label="${T('Deine Frage','Your question')}"></textarea><button type="submit">${T('Senden','Send')}</button></form>
  <a class="kh-mail" href="#">${T('Nicht gelöst? Frage an Keeper Desk senden','Not solved? Send your question to Keeper Desk')}</a>`;
  P.querySelector('.kh-x').onclick=()=>close();
  const f=P.querySelector('form'),ta=f.querySelector('textarea');
  f.onsubmit=e=>{e.preventDefault();ask(ta.value);};
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask(ta.value);}});
  ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(110,ta.scrollHeight)+'px';});
  P.querySelector('.kh-mail').onclick=e=>{e.preventDefault();mail();};
  render();}
const SUG=()=>IT()?['Come invito un allenatore?','Come collego YouTube?','Come stampo una seduta in PDF?','Come disdico il mio abbonamento?']:EN()?['How do I invite a coach?','How do I connect YouTube?','How do I print a session as PDF?','How do I cancel my plan?']
  :['Wie lade ich einen Trainer ein?','Wie verbinde ich YouTube?','Wie drucke ich eine Einheit als PDF?','Wie kündige ich mein Abo?'];
function render(){const L=P.querySelector('.kh-l'),S=P.querySelector('.kh-sg');if(!L)return;
  L.innerHTML='';const add=(c,t)=>{const d=document.createElement('div');d.className='kh-m '+c;d.textContent=t;L.appendChild(d);};
  add('a',T('Hallo! Ich bin die Hilfe von Keeper Desk. Stell mir deine Frage – zum Beispiel, wo du etwas findest oder warum etwas nicht klappt.','Hi! I\u2019m the Keeper Desk help. Ask me anything – where to find something or why something isn\u2019t working.'));
  hist.forEach(m=>add(m.role==='user'?'u':'a',m.content));
  if(busy)add('a w',T('Schreibe …','Typing …'));if(errMsg)add('e',errMsg);
  S.innerHTML='';if(!hist.length)SUG().forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>ask(q);S.appendChild(b);});
  L.scrollTop=L.scrollHeight;}
let busy=false,errMsg='';
const page=()=>{const h=(location.hash||'#heute').slice(1).split('/')[0];const a=document.querySelector('.nav a.on,.nav button.on,[aria-current="page"]');return (a&&a.textContent.trim())||h||'heute';};
function ctx(){const w=(window.KD&&KD.ws&&KD.ws())||{};const p=window.KDPLAN;let plan='';try{plan=p?p.name():'';}catch(_){}
  let trial=null;try{trial=p&&p.trialLeft?p.trialLeft():null;}catch(_){}
  return {page:page(),plan,trialLeft:trial,team:!!w.root,admin:!!w.admin,viewer:document.body.classList.contains('viewer'),lang:window.KD_LANG||'de',mobile:matchMedia('(max-width:820px)').matches};}
async function ask(q){q=String(q||'').trim();if(!q||busy)return;const ta=P.querySelector('textarea');ta.value='';ta.style.height='auto';
  errMsg='';hist.push({role:'user',content:q.slice(0,1500)});busy=true;save();render();P.querySelector('form button').disabled=true;
  try{const u=window.KD&&KD.auth&&KD.auth.currentUser;if(!u)throw new Error(T('Bitte zuerst anmelden.','Please sign in first.'));
    const r=await fetch(KD_AI_URL,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+await u.getIdToken()},body:JSON.stringify({mode:'help',messages:hist.slice(-12).map((m,i,a)=>IT()&&m.role==='user'&&i===a.length-1?{...m,content:m.content+'\n\n(Antworte auf Italienisch und nenne die Menünamen auf Italienisch.)'}:m),ctx:ctx()})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.detail||d.error||('Fehler '+r.status));
    hist.push({role:'assistant',content:String(d.text||'').trim()||T('Dazu habe ich leider keine Antwort.','Sorry, I have no answer to that.')});}
  catch(e){hist.pop();errMsg=String(e.message||e);if(errMsg&&errMsg.length<200&&ta)ta.value=q;}
  finally{busy=false;save();render();const b=P.querySelector('form button');if(b)b.disabled=false;}}
function mail(){const u=window.KD&&KD.auth&&KD.auth.currentUser,c=ctx();
  const txt=hist.map(m=>(m.role==='user'?T('Ich: ','Me: '):T('Hilfe: ','Help: '))+m.content).join('\n\n');
  const body=T('Hallo Keeper-Desk-Team,\n\nich komme mit folgender Frage nicht weiter:\n\n','Hello Keeper Desk team,\n\nI\u2019m stuck with this question:\n\n')+(txt||T('(bitte Frage hier eintragen)','(please describe your question here)'))
    +'\n\n---\n'+T('Konto: ','Account: ')+(u?u.email:'')+' · '+T('Seite: ','Page: ')+c.page+' · Abo: '+(c.plan||'–')+' · '+(c.mobile?'Handy':'Laptop');
  location.href='mailto:info@keeper-desk.de?subject='+encodeURIComponent(T('Frage zu Keeper Desk','Question about Keeper Desk'))+'&body='+encodeURIComponent(body.slice(0,1800));}
function open(){if(!P.firstChild)build();else render();if(P.hidden&&window.kdPanel)kdPanel.opened();P.hidden=false;document.body.classList.add('kh-open');setTimeout(()=>{const t=P.querySelector('textarea');if(t&&!matchMedia('(max-width:820px)').matches)t.focus();},50);}
function close(fromPop){if(P.hidden)return;P.hidden=true;document.body.classList.remove('kh-open');if(fromPop!==true&&window.kdPanel)kdPanel.closed();}
if(window.kdPanel)kdPanel.reg({el:()=>P,isOpen:()=>!P.hidden,close,keep:['.kh-btn']});
btn.onclick=()=>P.hidden?open():close();
const lab=()=>{btn.innerHTML='<b>✦</b>'+T('Hilfe','Help');btn.title=T('Hilfe – Frage zu Keeper Desk','Help – ask about Keeper Desk');btn.setAttribute('aria-label',btn.title);};lab();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!P.hidden)close();});
/* erst zeigen, wenn jemand angemeldet ist und die App läuft */
const show=()=>{if(!document.body.contains(btn)){document.body.appendChild(btn);document.body.appendChild(P);}lab();const c=document.getElementById('chBtn');document.body.classList.toggle('kh-solo',!c||c.hidden||getComputedStyle(c).display==='none'&&!document.body.classList.contains('kh-open'));};
/* Hilfe-Knopf immer mit kleinem Abstand direkt über dem Chat-Knopf, egal wo der gerade sitzt */
const place=()=>{if(document.body.classList.contains('kh-open'))return;const c=document.getElementById('chBtn');const on=c&&!c.hidden&&getComputedStyle(c).display!=='none';
  if(!on)return;const r=c.getBoundingClientRect();if(!r.height)return;
  const cb=parseFloat(getComputedStyle(c).bottom);if(!isFinite(cb))return;const v=Math.round(cb+r.height+8)+'px';if(btn.style.bottom!==v)btn.style.bottom=v;};
/* Hilfe-Knopf ausblenden, solange der Team-Chat offen ist – sonst liegt er über dem Senden-Knopf */
const chWatch=()=>{const cp=document.getElementById('chPanel');if(!cp||cp.__khw)return;cp.__khw=1;const up=()=>{btn.style.visibility=cp.hidden?'':'hidden';};new MutationObserver(up).observe(cp,{attributes:true,attributeFilter:['hidden']});up();};
addEventListener('resize',place);if(window.visualViewport)visualViewport.addEventListener('resize',place);
const chk=()=>{const g=document.getElementById('kdGate');const u=window.KD&&KD.auth&&KD.auth.currentUser;if(u&&(!g||g.hidden)){show();place();chWatch();}};
setInterval(chk,1500);setInterval(()=>{try{place();}catch(e){}},300);document.addEventListener('DOMContentLoaded',chk);
window.KD_HELP={open,close};
})();
