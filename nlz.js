/* Keeper Desk – Bericht für die NLZ-Leitung (PDF)
   Für den Chef und Beobachter: Anwesenheit, Abwesenheiten mit Grund, Vertretungen,
   Trainingseinheiten, trainierte Bereiche, Spiele mit Bewertungen, Gegentor-Analysen und Torhüter je Trainer. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const X=()=>window.KD_CTX||{};
const call=(k,...a)=>{const v=X()[k];return typeof v==='function'?v(...a):v;};
const arr=v=>Array.isArray(v)?v:[];
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const fd=d=>{if(!d)return '';const x=new Date(String(d).slice(0,10)+'T12:00:00');return isNaN(x)?String(d):p2(x.getDate())+'.'+p2(x.getMonth()+1)+'.'+x.getFullYear();};
const fdw=d=>{if(!d)return '';const x=new Date(String(d).slice(0,10)+'T12:00:00');return isNaN(x)?String(d):['So','Mo','Di','Mi','Do','Fr','Sa'][x.getDay()]+' '+p2(x.getDate())+'.'+p2(x.getMonth()+1)+'.';};
function ok(){try{const c=X();return !!(c.db&&call('db')&&call('me')&&(call('isBoss')||(c.VIEW&&c.VIEW())));}catch{return false;}}

function ranges(){const n=new Date(),y=n.getFullYear(),m=n.getMonth();const last=(yy,mm)=>new Date(yy,mm+1,0).getDate();
  const sy=m>=6?y:y-1;const pm=m===0?11:m-1,py=m===0?y-1:y;
  return {monat:{from:y+'-'+p2(m+1)+'-01',to:y+'-'+p2(m+1)+'-'+p2(last(y,m))},vormonat:{from:py+'-'+p2(pm+1)+'-01',to:py+'-'+p2(pm+1)+'-'+p2(last(py,pm))},saison:{from:sy+'-07-01',to:(sy+1)+'-06-30'}};}

function build(){if($('#nlzDlg'))return;
  document.body.insertAdjacentHTML('beforeend',`<div class="dlg" id="nlzDlg" role="dialog" aria-modal="true" aria-labelledby="nlzT"><form class="panel" id="nlzF" style="width:min(520px,100%)">
  <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><h2 id="nlzT" style="margin:0">Bericht als PDF</h2><button type="button" class="btn" data-nlzx aria-label="Schließen">✕</button></div>
  <p class="muted" style="font-size:14px;margin:6px 0 0">Anwesenheit, Abwesenheiten mit Grund, Vertretungen, Trainingseinheiten, trainierte Bereiche, Spiele mit Bewertungen, Gegentor-Analysen und Torhüter.</p>
  <label class="f" for="nlzR">Zeitraum</label><select id="nlzR"><option value="monat">Dieser Monat</option><option value="vormonat">Voriger Monat</option><option value="saison">Ganze Saison</option><option value="frei">Eigener Zeitraum</option></select>
  <div class="tp-g2" id="nlzFrei" hidden><div><label class="f" for="nlzVon">Von</label><input type="date" id="nlzVon"></div><div><label class="f" for="nlzBis">Bis</label><input type="date" id="nlzBis"></div></div>
  <label class="f" for="nlzW">Trainer</label><select id="nlzW"></select>
  <div class="actions"><button type="submit" class="btn pri" id="nlzGo">PDF erstellen</button><span class="muted" id="nlzMsg" aria-live="polite"></span></div></form></div>`);
  const D=$('#nlzDlg');D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-nlzx]'))D.classList.remove('on');});
  $('#nlzR').addEventListener('change',()=>{$('#nlzFrei').hidden=$('#nlzR').value!=='frei';});
  $('#nlzF').addEventListener('submit',async e=>{e.preventDefault();const m=$('#nlzMsg'),b=$('#nlzGo');
    let r=ranges()[$('#nlzR').value];if($('#nlzR').value==='frei'){const a=$('#nlzVon').value,z=$('#nlzBis').value;if(!a||!z){m.textContent='Bitte Von und Bis wählen.';return;}if(z<a){m.textContent='„Bis“ liegt vor „Von“.';return;}r={from:a,to:z};}
    b.disabled=true;m.textContent='Daten werden gesammelt …';
    try{const doc=await report(r,$('#nlzW').value,t=>{m.textContent=t;});const name='Bericht Torwarttraining '+fd(r.from)+' - '+fd(r.to)+'.pdf';
      await save(doc,name);m.textContent='PDF gespeichert.';}
    catch(x){console.warn('NLZ-Bericht',x);m.textContent='PDF konnte nicht erstellt werden.';}
    finally{b.disabled=false;}});
}
function open(){if(!ok())return;build();const A=window.KD_ANW;const ms=A?A.mates():[];
  $('#nlzW').innerHTML='<option value="">Alle Trainer</option>'+ms.map(t=>`<option value="${call('esc',t.id)}">${call('esc',call('nickOf',t.id))}</option>`).join('');
  const r=ranges().monat;$('#nlzVon').value=r.from;$('#nlzBis').value=iso(new Date());$('#nlzMsg').textContent='';$('#nlzDlg').classList.add('on');}

async function save(doc,name){const bytes=new Uint8Array(doc.output('arraybuffer'));let dl=null;try{dl=await window.claude.use('downloads');}catch{}
  if(dl){try{await dl.save({filename:name,data:bytes});return;}catch{}}
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}

async function getAll(db,path){try{const q=await db.collection(path).get();return q.docs.map(d=>({id:d.id,...d.data()}));}catch{return [];}}

async function report(r,only,prog){
  const db=call('db'),nick=id=>call('nickOf',id),A=window.KD_ANW;const C=await A.load(true);
  const ms=A.mates().filter(t=>!only||t.id===only);const R={from:r.from,to:r.to};
  const inR=d=>{d=String(d||'').slice(0,10);return d>=r.from&&d<=r.to;};
  const D={};
  for(const t of ms){prog('Lade Daten von '+nick(t.id)+' …');
    const [keepers,drills,ratings,analyses]=await Promise.all(['keepers','drills','ratings','analyses'].map(c=>getAll(db,'trainers/'+t.id+'/'+c)));
    D[t.id]={keepers,drills,ratings,analyses};}
  prog('PDF wird erstellt …');
  const {jsPDF}=await call('loadJsPdf');const doc=new jsPDF({unit:'pt',format:'a4'});const W=595.28,H=841.89,M=40;
  const TH=call('pdfTheme'),TC={...((window.KD_THEME&&KD_THEME.cur)||{acc:'#ffd200',bg:'#0c0c0e',pat:'netz',op:7,fh:'Plus Jakarta Sans',fb:'Plus Jakarta Sans'})};
  const ACC=TH.acc,la=c=>(.299*c[0]+.587*c[1]+.114*c[2])/255,NUM=la(ACC)>.6?ACC.map(v=>Math.round(v*.6)):ACC;
  const INK=[22,24,29],MUTE=[107,111,120],LINE=[226,228,232];const F=await call('pdfFonts',doc,TC);const safe=X().pdfSafe||String;
  const font=(b,sz,h)=>{const f=h?(F.h||F.b):F.b;doc.setFont(f||'helvetica',b?'bold':'normal');doc.setFontSize(sz);};
  const T=(x,y,t,b,sz,c,o,h)=>{font(b,sz,h);doc.setTextColor(...(c||INK));doc.text(safe(t),x,y,o);};
  const wrap=(t,w,sz)=>{font(false,sz);return doc.splitTextToSize(safe(t),w);};
  const per=fd(r.from)+' – '+fd(r.to);let page=1,y=0;
  const foot=()=>{doc.setDrawColor(...LINE);doc.line(M,H-30,W-M,H-30);T(M,H-17,'Keeper Desk · Bericht Torwarttraining · '+per,false,8,MUTE);T(W-M,H-17,'Seite '+page,false,8,MUTE,{align:'right'});};
  const newPage=()=>{foot();doc.addPage();page++;y=M;};
  const need=h=>{if(y+h>H-44)newPage();};
  const sec=t=>{need(44);y+=8;T(M,y,t,true,13,INK,undefined,true);y+=5;doc.setDrawColor(...ACC);doc.setLineWidth(1.5);doc.line(M,y,M+28,y);doc.setLineWidth(.5);y+=15;};
  const none=t=>{need(16);T(M,y,t,false,9.5,MUTE);y+=15;};
  const table=(cols,rows,opt={})=>{const sz=opt.sz||9;need(30);font(true,8);doc.setTextColor(...MUTE);cols.forEach(c=>doc.text(safe(c.h),c.x,y,c.a?{align:c.a}:undefined));y+=6;doc.setDrawColor(...LINE);doc.line(M,y,W-M,y);y+=12;
    rows.forEach(row=>{const ls=cols.map((c,i)=>c.w?wrap(row[i],c.w,sz):[safe(row[i])]);const h=Math.max(...ls.map(l=>l.length))*(sz+2.5)+4;need(h);
      cols.forEach((c,i)=>ls[i].forEach((l,j)=>T(c.x,y+j*(sz+2.5),l,c.b,sz,c.c,c.a?{align:c.a}:undefined)));y+=h;});y+=4;};

  // Kopf
  const HH=104,O=24;doc.addImage(await call('pdfHeadImg',TC,W,HH+O),'JPEG',0,0,W,HH+O);doc.setFillColor(...ACC);doc.rect(0,O+HH-3,W,3,'F');
  T(M,O+40,'BERICHT TORWARTTRAINING',true,9,ACC);if(TC.logo){try{doc.addImage(TC.logo,'PNG',W-M-58,O+18,58,58);}catch(e){}}
  T(M,O+68,per,true,22,TH.ink,undefined,true);T(M,O+88,(only?'Trainer: '+nick(only):'Alle Trainer ('+ms.length+')')+' · erstellt am '+fd(iso(new Date())),false,9.5,TH.mute);
  y=O+HH+26;

  // Anwesenheit
  sec('Anwesenheit der Trainer');
  const ST={};ms.forEach(t=>ST[t.id]=A.stats(t.id,C,R));
  table([{h:'Trainer',x:M,b:true},{h:'Eigene Trainings',x:M+175,a:'center'},{h:'Vertretungen',x:M+250,a:'center'},{h:'Vertreten worden',x:M+325,a:'center'},{h:'Spiele',x:M+385,a:'center'},{h:'Spiele vertr.',x:M+440,a:'center'},{h:'Fehltage',x:W-M,a:'right'}],
    ms.map(t=>{const s=ST[t.id];return [nick(t.id),s.own,s.vert,s.vertBy,s.sp,s.spv,s.fehl];}));
  T(M,y,'Trainings und Spiele zählen bis heute. Spiele = eigene Mannschaft (ohne Fehltage und ohne von Kollegen vertretene Spiele) plus vertretene Spiele und Zusatzspiele.',false,7.5,MUTE);y+=16;

  // Abwesenheiten
  sec('Abwesenheiten der Trainer');
  const ab=[];ms.forEach(t=>arr(C.pres[t.id]).filter(x=>x.type==='fehl'&&String(x.from)<=r.to&&String(x.to||x.from)>=r.from).forEach(x=>ab.push([t.id,x])));
  ab.sort((a,b)=>String(a[1].from).localeCompare(String(b[1].from)));
  if(!ab.length)none('Keine Abwesenheiten eingetragen.');
  else table([{h:'Trainer',x:M,b:true},{h:'Zeitraum',x:M+110},{h:'Tage',x:M+250},{h:'Grund',x:M+290,b:true},{h:'Notiz',x:M+400,w:W-M-(M+400)}],
    ab.map(([t,x])=>[nick(t),x.to&&x.to!==x.from?fd(x.from)+' – '+fd(x.to):fd(x.from),A.days(x.from,x.to||x.from).length,x.grund||'Abwesend',x.note||'']));

  // Vertretungen
  sec('Vertretungen');
  const vt=[];for(const a of C.ids)for(const s of arr(C.ses[a])){if(!inR(s.date))continue;const L=s.leiter||s.vertretung||a;if(L!==a&&(!only||L===only||a===only))vt.push(['Training',s.date,L,a,s.titel||'Einheit']);}
  for(const a of C.ids)arr(C.cov[a]).forEach(c=>{if(c.by&&c.by!==a&&inR(c.date)&&(!only||c.by===only||a===only))vt.push(['Spiel',c.date,c.by,a,c.label||'Spiel']);});
  vt.sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
  if(!vt.length)none('Keine Vertretungen in diesem Zeitraum.');
  else table([{h:'Datum',x:M},{h:'Art',x:M+70,b:true},{h:'Geleitet von',x:M+130,b:true},{h:'für',x:M+235},{h:'Einheit / Spiel',x:M+320,w:W-M-(M+320)}],vt.map(v=>[fd(v[1]),v[0],nick(v[2]),nick(v[3]),v[4]]));

  // je Trainer
  const LO=arr(X().LOADS),RT=arr(X().RT),rtGes=X().rtGes||(()=>null),ABS=X().ABS_T||{};
  for(const t of ms){const d=D[t.id];newPage();
    T(M,y+6,'Bereich '+nick(t.id),true,18,INK,undefined,true);y+=14;doc.setDrawColor(...ACC);doc.setLineWidth(2);doc.line(M,y,M+40,y);doc.setLineWidth(.5);y+=18;
    const kn=id=>{const k=d.keepers.find(x=>x.id===id);return k?k.name:'';};
    const ss=arr(C.ses[t.id]).filter(s=>inR(s.date)).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.time||'').localeCompare(String(b.time||'')));
    const min=s=>{try{return call('sessMin',s)||0;}catch{return 0;}};
    sec('Trainingseinheiten ('+ss.length+', '+ss.reduce((a,s)=>a+min(s),0)+' Min.)');
    if(!ss.length)none('Keine Einheiten in diesem Zeitraum.');
    ss.forEach(s=>{const ld=LO.find(l=>l[0]===s.load);const L=s.leiter||s.vertretung||t.id;const ks=arr(s.keepers).map(kn).filter(Boolean).join(', ');
      const parts=arr(s.teile).map(p=>p.titel||p.name||'').filter(Boolean).join(' · ');const pl=parts?wrap(parts,W-2*M-100,8.5):[];
      const nl=s.nach?wrap('Notiz: '+s.nach,W-2*M-100,8.5):[];need(28+(pl.length+nl.length)*10+(ks?11:0));
      T(M,y,fdw(s.date)+(s.time?' '+s.time:''),true,9,MUTE);T(M+100,y,s.titel||'Einheit',true,10.5);T(W-M,y,min(s)+' Min.'+(ld?' · '+ld[2]:''),false,9,MUTE,{align:'right'});y+=12;
      T(M+100,y,'Leitung: '+nick(L)+(L!==t.id?' (Vertretung)':''),false,8.5,L!==t.id?NUM:MUTE);y+=11;
      if(ks){T(M+100,y,'Torhüter: '+ks,false,8.5,MUTE);y+=11;}pl.forEach(l=>{T(M+100,y,l,false,8.5);y+=10;});nl.forEach(l=>{T(M+100,y,l,false,8.5,MUTE);y+=10;});y+=7;});

    // Bereiche
    const dm={};d.drills.forEach(x=>{let v=x;if(typeof x.j==='string'){try{v={...JSON.parse(x.j),id:x.id};}catch{}}dm[x.id]=arr(v.areas);});
    const am={};ss.forEach(s=>arr(s.teile).forEach(p=>{const m=+p.dauer||+p.dur||0;const as=p.src&&dm[p.src]?dm[p.src]:arr(p.areas);as.forEach(a=>am[a]=(am[a]||0)+m);}));
    const top=Object.entries(am).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]);
    if(top.length){sec('Trainierte Bereiche');const mx=top[0][1];top.slice(0,12).forEach(([a,m])=>{need(14);T(M,y,a,false,9.5);doc.setFillColor(...LINE);doc.rect(M+170,y-7,250,7,'F');doc.setFillColor(...NUM);doc.rect(M+170,y-7,Math.max(3,250*m/mx),7,'F');T(W-M,y,m+' Min.',true,9.5,INK,{align:'right'});y+=14;});y+=4;}

    // Spiele
    const mm=arr(C.mat[t.id]).filter(x=>inR(x.date)).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    sec('Spiele ('+mm.length+')');
    if(!mm.length)none('Keine Spiele im Spielplan.');
    mm.forEach(x=>{const cv=arr(C.cov[t.id]).find(c=>c.id===x.id&&c.by&&c.by!==t.id);
      const rs=d.ratings.filter(q=>q.mid===x.id||q.match===x.id);need(28+rs.length*12);
      T(M,y,fdw(x.date)+(x.time?' '+x.time:''),true,9,MUTE);T(M+100,y,[x.home,x.away].filter(Boolean).join(' – ')+(x.result?'   '+x.result:''),true,10.5);T(W-M,y,x.cancelled?'abgesagt':x.round||'',false,9,MUTE,{align:'right'});y+=12;
      if(cv){T(M+100,y,'Vertreten von '+nick(cv.by),false,8.5,NUM);y+=11;}
      rs.forEach(q=>{const g=rtGes(q);const det=RT.filter(([k])=>+q[k]>0).map(([k,n])=>n+' '+q[k]).join(' · ');
        wrap((kn(q.kid)||'Torhüter')+': '+(g!=null?'Gesamt '+String(g).replace('.',',')+' / 10':'Bewertung')+(det?' ('+det+')':'')+(q.txt?' – '+q.txt:''),W-2*M-100,8.5).forEach(l=>{need(11);T(M+100,y,l,false,8.5);y+=10;});});y+=6;});

    // Analysen
    const an=d.analyses.filter(a=>inR(a.date)).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    sec('Gegentor-Analysen ('+an.length+')');
    if(!an.length)none('Keine Analysen in diesem Zeitraum.');
    else table([{h:'Datum',x:M},{h:'Gegner',x:M+70,w:110},{h:'Torhüter',x:M+190,w:90},{h:'Situationen',x:M+290,w:W-M-(M+290)}],an.map(a=>[fd(a.date),a.opp||'',kn(a.keeper),arr(a.sits).map(s=>s.art+(s.note?' ('+s.note+')':'')).join(', ')]));

    // Torhüter
    const ks=d.keepers.filter(k=>k.team!=='Gast');
    if(ks.length){sec('Torhüter');
      table([{h:'Torhüter',x:M,b:true},{h:'Mannschaft',x:M+130},{h:'Einheiten',x:M+230},{h:'Min.',x:M+290},{h:'Abwesenheiten im Zeitraum',x:M+340,w:W-M-(M+340)}],
        ks.map(k=>{const my=ss.filter(s=>arr(s.keepers).includes(k.id));const abs=arr(k.abs).filter(a=>a&&a.von&&a.von<=r.to&&(!a.bis||a.bis>=r.from)).map(a=>((ABS[a.typ]||[a.typ])[0])+' '+fd(a.von)+(a.bis?' – '+fd(a.bis):'')+(a.notiz?' ('+a.notiz+')':'')).join('; ');
          return [k.name||'',k.team||'',my.length,my.reduce((a,s)=>a+min(s),0),abs||'–'];}));}
  }
  foot();return doc;}

document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#nlzOpen'))open();});
window.KD_NLZ={open,report};
})();
