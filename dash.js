/* Keeper Desk – Dashboard-Look (gehört zu dash.css): gleitende Markierung, weicher Reiterwechsel, obere Leiste.
   Ändert keine Daten und keine Funktionen. */
(()=>{
const H=document.documentElement;if(!H.classList.contains('nd'))return;
const $=s=>document.querySelector(s),nav=$('.nav'),main=$('main');if(!nav||!main)return;
const RED=matchMedia('(prefers-reduced-motion:reduce)').matches,big=matchMedia('(min-width:821px)');
const el=(t,o)=>Object.assign(document.createElement(t),o);
document.body.prepend(Object.assign(el('div',{id:'ndBg'}),{ariaHidden:'true'}));
/* Gruppen im Menü */
[['a','Täglich'],['b','Katalog'],['c','Mannschaft']].forEach(([c,t])=>nav.prepend(el('span',{className:'nd-h '+c,textContent:t})));
const pill=el('div',{id:'ndPill'});nav.prepend(pill);
const place=snap=>{const a=nav.querySelector('a[aria-current=page]:not(.nav-mal,.nav-ex)');if(!a||!a.offsetWidth){pill.style.width='0';return;}
  if(snap||!pill.style.transform)pill.classList.add('now');
  pill.style.width=a.offsetWidth+'px';pill.style.height=a.offsetHeight+'px';pill.style.transform=`translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  if(pill.classList.contains('now'))requestAnimationFrame(()=>requestAnimationFrame(()=>pill.classList.remove('now')));};
new MutationObserver(()=>place()).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
const ro=new ResizeObserver(()=>place(true));ro.observe(nav);nav.querySelectorAll('a').forEach(a=>ro.observe(a));
/* Weicher Wechsel: alter Inhalt blendet kurz aus, dann wechselt der Reiter wie bisher */
let tm=0;nav.addEventListener('click',e=>{const a=e.target.closest('a[data-v]');if(!a||RED||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const to=a.getAttribute('href');if(!to||to[0]!=='#'||to===(location.hash||'#heute'))return;
  e.preventDefault();nav.querySelectorAll('a[aria-current]').forEach(x=>x.removeAttribute('aria-current'));a.setAttribute('aria-current','page');
  H.classList.add('nd-out');clearTimeout(tm);tm=setTimeout(()=>{location.hash=to;},140);});
let tg=0;const go=()=>{H.classList.add('nd-go');clearTimeout(tg);tg=setTimeout(()=>H.classList.remove('nd-go'),1900);};
addEventListener('hashchange',()=>{clearTimeout(tm);H.classList.remove('nd-out');go();});go();
/* Obere Leiste (Laptop): Bereiche der Trainer und Übungssuche */
const top=el('div',{id:'ndTop'}),tb=$('#teamBar'),mt=$('.m-top');
const S=el('label',{id:'ndS'});S.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="text" id="ndQ" placeholder="Übung suchen" aria-label="Übung suchen" autocomplete="off">';
top.append(S);main.prepend(top);
const mark=document.createComment('teamBar');if(tb)tb.before(mark);
const arrange=()=>{if(tb){if(big.matches)top.prepend(tb);else mark.after(tb);}place(true);};
big.addEventListener('change',arrange);arrange();
if(tb){const mo=()=>tb.classList.toggle('more',big.matches&&tb.scrollLeft+tb.clientWidth<tb.scrollWidth-3);tb.addEventListener('scroll',mo,{passive:true});new ResizeObserver(mo).observe(tb);new MutationObserver(mo).observe(tb,{childList:true});}
const q=S.querySelector('input');
q.addEventListener('input',()=>{const go=()=>{const l=$('#lSearch');if(l){l.value=q.value;l.dispatchEvent(new Event('input',{bubbles:true}));}};
  if(location.hash!=='#uebungen'){location.hash='#uebungen';setTimeout(go,30);}else go();});
addEventListener('hashchange',()=>{if(location.hash!=='#uebungen'&&q.value){q.value='';const l=$('#lSearch');if(l&&l.value){l.value='';l.dispatchEvent(new Event('input',{bubbles:true}));}}});
if(document.fonts)document.fonts.ready.then(()=>place(true));
})();
