import * as THREE from './three.module.min.js';
import {OutlineEffect} from './OutlineEffect.js';
const D=Math.PI/180;
function gradMap(){const d=new Uint8Array([172,172,172,255,212,212,212,255,240,240,240,255,255,255,255,255]);const t=new THREE.DataTexture(d,4,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;}
const GM=gradMap();
const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:GM});
function gradF(){const d=new Uint8Array([150,150,150,255,232,232,232,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;}
const GMF=gradF();
const matF=(c,th)=>{const m=new THREE.MeshToonMaterial({color:c,gradientMap:GMF});m.emissive=new THREE.Color(c).multiplyScalar(.2);m.userData.outlineParameters={thickness:th||.0075,color:[0,0,0]};return m;};
function limb(r1,r2,len,m,bul){const g=new THREE.Group();bul=bul||0;const pts=[];
 for(let i=0;i<=10;i++){const t=i/10;const r=r1+(r2-r1)*t+bul*Math.sin(Math.PI*Math.min(1,t*1.35))*(1-t*.4);pts.push(new THREE.Vector2(Math.max(.001,r),-len*t));}
 const cy=new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(),20),m);g.add(cy);
 const s1=new THREE.Mesh(new THREE.SphereGeometry(r1*.98,18,12),m);g.add(s1);const s2=new THREE.Mesh(new THREE.SphereGeometry(r2*.98,18,12),m);s2.position.y=-len;g.add(s2);return g;}
function shade(h,f){const c=new THREE.Color(h);const hsl={};c.getHSL(hsl);c.setHSL(hsl.h,hsl.s,Math.max(0,Math.min(1,hsl.l+f)));return c;}
function numTex(txt,fg,bg){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=fg;x.font='900 92px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,64,70);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;}
function loft(R,seg){seg=seg||28;const pos=[],idx=[];R.forEach(([y,a,b,z])=>{for(let k=0;k<seg;k++){const t=k/seg*Math.PI*2;pos.push(a*Math.cos(t),y,(z||0)+b*Math.sin(t));}});
 for(let i=0;i<R.length-1;i++)for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg,c=(i+1)*seg+k,d=(i+1)*seg+(k+1)%seg;idx.push(a,c,b,b,c,d);}
 const n0=pos.length/3;pos.push(0,R[0][0],R[0][3]||0);const n1=n0+1;const L=R[R.length-1];pos.push(0,L[0],L[3]||0);
 for(let k=0;k<seg;k++){idx.push(n0,k,(k+1)%seg);const o=(R.length-1)*seg;idx.push(n1,o+(k+1)%seg,o+k);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
function prof(pts,len){return pts.map((r,i)=>new THREE.Vector2(Math.max(.001,r),-len*i/(pts.length-1))).reverse();}
function limb2(pr,len,m,zs){const g=new THREE.Group();const me=new THREE.Mesh(new THREE.LatheGeometry(prof(pr,len),22),m);if(zs)me.scale.z=zs;g.add(me);
 const s1=new THREE.Mesh(new THREE.SphereGeometry(pr[0]*.97,18,12),m);if(zs)s1.scale.z=zs;g.add(s1);const s2=new THREE.Mesh(new THREE.SphereGeometry(pr[pr.length-1]*.97,16,10),m);s2.position.y=-len;g.add(s2);return g;}
function ell(r,sx,sy,sz,m,x,y,z){const e=new THREE.Mesh(new THREE.SphereGeometry(r,26,18),m);e.scale.set(sx,sy,sz);e.position.set(x||0,y||0,z||0);return e;}
export function buildFigure(o){
 const tw=o.kind==='tw',tr=o.kind==='tr';
 const jer=tr?(o.color||'#161616'):(o.color||(tw?'#f6d40c':'#e3392d'));
 const C={jer,jerD:'#'+shade(jer,-.14).getHexString(),pants:o.pants||(tr?'#161616':tw?'#202020':'#f2f2f2'),sock:o.sock||(tr?'#f4f4f4':jer),base:'#151515',skin:'#f0c29e',skinD:'#d9a47e',hair:o.hair||'#17110d',shoe:tr?'#f3f3f3':'#141414',sole:tr?'#1b1b1b':'#e9e9e9',glove:'#f6f6f6',gloveD:tw?jer:'#f6f6f6',lip:'#b7705a',strip:tr?'#ffffff':tw?'#151515':'#ffffff'};
 const M={};for(const k in C)M[k]=matF(C[k]);
 const add=(p,m)=>{p.add(m);return m;};
 const root=new THREE.Group(),pel=new THREE.Group();root.add(pel);pel.position.y=.95;
 // Becken / Hose
 add(pel,new THREE.Mesh(loft([[-.16,.1,.085,0],[-.12,.138,.095,0],[-.06,.148,.104,.005],[0,.146,.102,.005],[.06,.138,.096,0]]),M.pants));
 const spine=new THREE.Group();spine.position.y=.03;pel.add(spine);
 add(spine,new THREE.Mesh(loft([[-.02,.147,.1,0],[.07,.14,.096,.004],[.16,.141,.096,.006],[.24,.15,.1,.008],[.30,.156,.103,.008]]),M.jer));
 const chest=new THREE.Group();chest.position.y=.245;spine.add(chest);
 add(chest,new THREE.Mesh(loft([[-.07,.13,.088,.006],[-.03,.142,.096,.008],[.04,.165,.11,.012],[.12,.178,.117,.018],[.2,.205,.117,.015],[.26,.225,.107,.006],[.3,.215,.097,0],[.33,.17,.083,-.004],[.355,.1,.068,-.004],[.375,.055,.05,0]]),M.jer));
 
 const col=add(chest,new THREE.Mesh(new THREE.TorusGeometry(.05,.011,8,20),M.jerD));col.rotation.x=Math.PI/2;col.position.y=.355;col.scale.set(1,.9,1);
 {const hem=add(spine,new THREE.Mesh(new THREE.TorusGeometry(.137,.007,6,28),M.jerD));hem.rotation.x=Math.PI/2;hem.position.y=.015;hem.scale.set(1.03,.74,1);}
 // Seitenstreifen am Trikot
 if(o.num){const fg=tw||o.color==='#f3f3f1'||o.color==='#f6d40c'?'#151515':'#ffffff';const tex=numTex(String(o.num).slice(0,2),fg,jer);
  const nm=new THREE.MeshToonMaterial({map:tex,gradientMap:GM,transparent:true,alphaTest:.4,depthWrite:false});nm.userData.outlineParameters={visible:false};
  for(const [z,w,px,py] of [[1,.093,.07,.16],[-1,.21,0,.13]]){const g=new THREE.PlaneGeometry(w,w,16,1);if(z<0)g.rotateY(Math.PI);const P=g.attributes.position;
   for(let k=0;k<P.count;k++){const x=P.getX(k)+px,u=Math.min(.98,Math.abs(x)/.19);P.setXYZ(k,x,P.getY(k)+py,.016+z*(.116*Math.sqrt(1-u*u)+.004));}g.computeVertexNormals();add(chest,new THREE.Mesh(g,nm));}}
 const neck=new THREE.Group();neck.position.y=.355;chest.add(neck);
 const nk=limb2([.039,.04,.045],.1,M.skin);nk.rotation.x=Math.PI;neck.add(nk);
 const head=new THREE.Group();head.position.y=.152;head.scale.setScalar(.98);neck.add(head);
 add(head,ell(.1,.92,1.1,1.0,M.skin,0,.005,0));
 add(head,ell(.07,1.05,.85,1.0,M.skin,0,-.055,.02));// Kiefer
 // Haare: Oberkopf, Hinterkopf, Seiten, Pony
 const h1=add(head,new THREE.Mesh(new THREE.SphereGeometry(.106,28,20,0,Math.PI*2,0,Math.PI*.5),M.hair));h1.scale.set(.96,1.05,1.05);h1.rotation.x=-.5;h1.position.set(0,.022,-.008);
 add(head,ell(.1,.94,.92,.7,M.hair,0,.01,-.045));
 for(const sx of[-1,1])add(head,ell(.03,.5,1.1,1.2,M.hair,sx*.086,.02,-.01));
 add(head,ell(.05,1.7,.45,.75,M.hair,.012,.083,.058));
 const eyeM=mat('#241810'),wM=mat('#ffffff');
 for(const sx of[-1,1]){add(head,ell(.016,1.1,.85,.45,wM,sx*.034,.014,.088));add(head,ell(.0095,1,1.05,1,eyeM,sx*.033,.016,.095));
  const br=add(head,new THREE.Mesh(new THREE.BoxGeometry(.034,.007,.01),M.hair));br.position.set(sx*.035,.041,.092);br.rotation.z=-sx*.06;
  add(head,ell(.024,.45,1,.75,M.skin,sx*.091,.0,-.006));}
 add(head,ell(.018,.72,1.15,1.15,M.skin,0,-.012,.102));
 const mo=add(head,new THREE.Mesh(new THREE.BoxGeometry(.03,.006,.006),M.lip));mo.position.set(0,-.05,.092);
 const J={root,pel,spine,chest,neck,head};
 for(const [sd,n] of [[-1,'L'],[1,'R']]){
  const sh=new THREE.Group();sh.position.set(sd*.19,.268,-.005);chest.add(sh);
  if(tw){sh.add(limb2([.054,.055,.05,.045,.04,.037],.29,M.base));sh.add(limb2([.062,.063,.06],.15,M.jer));const sl=add(sh,new THREE.Mesh(new THREE.TorusGeometry(.06,.007,6,16),M.jerD));sl.rotation.x=Math.PI/2;sl.position.y=-.15;}
  else{sh.add(limb2([.056,.057,.054],.13,M.jer));const sl=add(sh,new THREE.Mesh(new THREE.TorusGeometry(.054,.007,6,16),M.jerD));sl.rotation.x=Math.PI/2;sl.position.y=-.13;const ar=limb2([.048,.047,.044,.04],.16,M.skin);ar.position.y=-.13;sh.add(ar);}
  const el=new THREE.Group();el.position.y=-.29;sh.add(el);
  el.add(limb2(tw?[.038,.041,.039,.035,.032,.031]:[.038,.041,.039,.034,.03,.027],tw?.272:.26,tw?M.base:M.skin));
  const hand=new THREE.Group();hand.position.y=-.265;el.add(hand);const hs=new THREE.Group();hand.add(hs);
  if(tw){const cuff=add(hs,limb2([.033,.035,.038],.034,M.glove));cuff.position.y=-.006;
   const strap=add(hs,new THREE.Mesh(new THREE.TorusGeometry(.034,.0065,6,22),mat('#1d1d1d')));strap.rotation.x=Math.PI/2;strap.position.y=-.008;
   const bk=add(hs,ell(.05,.44,1.02,1.0,M.glove,sd*.002,-.078,.002));
   const pad=add(hs,ell(.048,.2,.98,.96,matF('#e9e9e9',.004),-sd*.013,-.08,.002));
   const FG=[];for(let f=0;f<4;f++){const L=[.056,.068,.073,.066][f],fz=(f-1.5)*.0215,g=new THREE.Group();g.position.set(0,-.122+Math.abs(f-1.5)*.004,fz);g.rotation.order='XZY';g.rotation.set(-(f-1.5)*.09,0,-sd*.12);
    const c=new THREE.Mesh(new THREE.CapsuleGeometry(.0114,L,4,12),M.glove);c.position.y=-L/2;g.add(c);hs.add(g);FG.push(g);}
   const tg=new THREE.Group();tg.position.set(-sd*.012,-.058,.04);tg.rotation.order='XZY';tg.rotation.set(-.62,0,-sd*.3);const tc=new THREE.Mesh(new THREE.CapsuleGeometry(.0128,.046,4,12),M.glove);tc.position.y=-.032;tg.add(tc);hs.add(tg);FG.push(tg);
   J['fist'+n]=[FG,add(hs,ell(.05,.62,.88,1.0,M.glove,0,-.12,.004))];J['fist'+n][1].visible=false;J['fing'+n]=FG;}
  else{add(hs,ell(.046,.36,1.0,.94,M.skin,0,-.05,0));const fi=add(hs,ell(.037,.3,1.1,.92,M.skin,-sd*.004,-.112,.0));fi.rotation.z=-sd*.12;const th=add(hs,ell(.012,1,2.3,1,M.skin,-sd*.01,-.045,.036));th.rotation.x=.55;}
  // Bein
  const hip=new THREE.Group();hip.position.set(sd*.08,-.045,0);pel.add(hip);
  if(tw){hip.add(limb2([.08,.082,.077,.07,.062,.055,.05],.44,M.base,.95));hip.add(limb2([.092,.092,.088],.21,M.pants));const hm=add(hip,new THREE.Mesh(new THREE.TorusGeometry(.089,.006,6,18),M.pants));hm.rotation.x=Math.PI/2;hm.position.y=-.21;const ss=add(hip,new THREE.Mesh(new THREE.BoxGeometry(.012,.2,.03),M.jer));ss.position.set(sd*.09,-.1,0);}
  else if(tr)hip.add(limb2([.084,.086,.081,.074,.066,.058,.053],.44,M.pants,.95));
  else{hip.add(limb2([.085,.083,.079],.19,M.pants));const hm2=add(hip,new THREE.Mesh(new THREE.TorusGeometry(.084,.007,6,18),M.pants));hm2.rotation.x=Math.PI/2;hm2.position.y=-.19;const sk=limb2([.072,.066,.058,.051],.25,M.skin,.95);sk.position.y=-.19;hip.add(sk);}
  const kn=new THREE.Group();kn.position.y=-.44;hip.add(kn);if(tr){kn.add(limb2([.055,.062,.06],.13,M.pants));const hm=add(kn,new THREE.Mesh(new THREE.TorusGeometry(.06,.006,6,18),M.pants));hm.rotation.x=Math.PI/2;hm.position.y=-.13;}
  kn.add(limb2([.048,.056,.055,.047,.039,.033,.031],.43,M.sock,.95));
  if(tw){const band=add(kn,new THREE.Mesh(new THREE.TorusGeometry(.056,.009,6,16),M.base));band.rotation.x=Math.PI/2;band.position.y=-.06;}
  if(!tw&&!tr){const band=add(kn,new THREE.Mesh(new THREE.TorusGeometry(.055,.009,6,16),M.strip));band.rotation.x=Math.PI/2;band.position.y=-.07;}
  const an=new THREE.Group();an.position.y=-.43;kn.add(an);
  const up=[[-.062,.028,.028,.05],[-.045,.035,.044,.042],[-.015,.039,.056,.03],[.025,.041,.045,.043],[.075,.043,.033,.051],[.125,.041,.026,.055],[.165,.034,.02,.055],[.193,.017,.012,.053]];
  const boot=add(an,new THREE.Mesh(loft(up,22),M.shoe));boot.rotation.x=Math.PI/2;
  const so=up.map(([z,w,h,c])=>[z,w*1.06,.0075,z>.12?.073-(z-.12)*.06:.076]);so[0][1]*=.95;const sole=add(an,new THREE.Mesh(loft(so,22),M.sole));sole.rotation.x=Math.PI/2;
  const sw=add(an,new THREE.Mesh(new THREE.BoxGeometry(.004,.01,.075),mat(tw?'#ffffff':tr?'#151515':C.jer)));sw.position.set(sd*.043,-.045,.055);sw.rotation.x=.25;
  Object.assign(J,{['sh'+n]:sh,['el'+n]:el,['hand'+n]:hand,['hip'+n]:hip,['kn'+n]:kn,['an'+n]:an});
 }
 root.userData.J=J;return root;}
// Haltungen: Winkel in Grad. arm:[Beugung nach vorn, Abspreizen, Drehung, Ellbogen], leg:[Beugung nach vorn, Abspreizen, Drehung, Knie, Fuß]
export const POSES={
 stand:{pel:[1,0,0,0],sp:[3,0,0],nk:[-3,0,0],aL:[8,14,6,22,15,15,0,6],aR:[8,14,2,22,15,15,0,-6],lL:[3,7,12,5,0,0],lR:[3,7,12,5,0,0]},
 ready:{pel:[.8,0,0,32],sp:[6,1,1],nk:[-30,0,0],aL:[17,25.5,0,86.5,0,0,0,-10],aR:[13.5,22.5,8,91,0,0,0,-38],lL:[72.5,19,0,74,-30,0],lR:[76.5,19.5,0,74,-30,0],wb:1},
 upright:{pel:[.9,0,0,8],sp:[6,0,0],nk:[-8,0,0],aL:[-15,16.5,-.5,91.5,0,0,0,-35],aR:[-9.5,25,-13,87.5,0,0,0,-40],lL:[27.5,13.5,14.5,36.5,-12,0],lR:[27.5,13.5,14.5,36.5,-12,0],wb:1},
 sidestep:{pel:[.8,0,0,24],sp:[8,0,0],nk:[-30,0,0],aL:[18,14,-6,83.5,0,0,0,-12],aR:[18,14,-6,83.5,0,0,0,-12],lL:[75.5,2,4.5,102.5,-20,0],lR:[67,25,24,74,-28,0],wb:1},
 back:{pel:[.9,0,0,20],sp:[8,0,0],nk:[-22,0,0],aL:[10,21.5,1.5,99.5,-88,0,0,80],aR:[10,21.5,1.5,99.5,-88,0,0,80],lL:[22.5,9.5,0,55,0],lR:[64.5,9,-.5,62.5,-24]},
 sprint:{pel:[.92,0,-4,0],sp:[22,4,0],nk:[-18,0,0],aL:[62,10,0,98],aR:[-48,10,0,88],lL:[-30,4,0,80,10],lR:[66,4,0,58,-14]},
 catchMid:{pel:[.9,0,0,22],sp:[16,0,0],nk:[-30,0,0],aL:[37,2.5,-10,141,-26,0,0,40],aR:[49,7,-10.5,133.5,-4,0,0,77],lL:[57.5,22,22,64,-20,0],lR:[57.5,22,22,64,-20,0],grip:0.5,bo:0.1},
 catchW:{pel:[.9,0,0,2],sp:[2,0,0],nk:[-14,0,0],aL:[109.5,-19,-48,52.5,0,0,0,38],aR:[108.5,-10,-32.5,53.5,0,0,0,38],lL:[21,7,4,34.5,-10,0],lR:[21,7,4,34.5,-10,0],grip:0.15,wb:1},
 high:{pel:[1,0,0,-4],sp:[-4,0,0],nk:[-26,0,0],aL:[142.5,5,-14.5,0,-40,0,0,70],aR:[142.5,5,-14.5,0,-40,0,0,70],lL:[123.5,6,0,114,-24,0],lR:[1.5,3,10,16.5,50,0],lift:0.4},
 pickFront:{pel:[.9,0,0,62],sp:[24,0,0],nk:[-55,0,0],aL:[69.5,-29.5,-10,0,10,0,0,80],aR:[69.5,-29.5,-10,0,10,0,0,80],lL:[79,2.5,3.5,48.5,-8],lR:[79,2.5,3.5,48.5,-8]},
 pickSide:{pel:[.6,0,20,24],sp:[40,0,0],nk:[-50,0,0],aL:[34,2,2.5,42,0,0,0,-64],aR:[58,-28.5,-3.5,10.5,0,0,0,-54],lL:[127.5,-13.5,-1,108,-4,40],lR:[18.5,15.5,-22.5,64.5,70,0],wb:1},
 collapse:{pel:[.3,82,0,0],sp:[6,0,-6],nk:[0,-6,25],aL:[69.5,-39,-38.5,74.5,0,0,0,40],aR:[67,-40.5,-39,68,0,0,0,40],lL:[66,9,-.5,89.5,0],lR:[19.5,-14,-10.5,29,0]},
 diveMid:{pel:[.6,50,0,-16],sp:[10,0,-10],nk:[-10,1,9.5],aL:[183.5,-8,-11,0,0,0,0,85],aR:[173,9.5,7.5,0,0,0,0,87],lL:[0,27.5,0,85,18,0],lR:[-19,-10,0,0,30,0],lift:0.5,grip:0.1,wb:1},
 diveHigh:{pel:[.6,61,0,-10],sp:[6,0,-4],nk:[-10,-15,10],aL:[187,-7.5,16.5,0,0,0,0,85],aR:[171,11.5,-1,0,0,0,0,86],lL:[2,9,-4.5,84,40,13],lR:[-8,2,55,1,53,-60],lift:0.85,grip:0.1,wb:1},
 tip:{pel:[1,12,0,0],sp:[-6,0,-10],nk:[-28,0,6],aL:[0,41,-26.5,59.5,-60,0,0,70],aR:[158.5,4,14.5,0,-20,0,0,60],lL:[79.5,-4,.5,111.5,-20],lR:[17,22,1.5,37.5,-30],lift:0.45},
 punch:{pel:[1,0,0,-4],sp:[-4,0,0],nk:[-26,0,0],aL:[129.5,19.5,-15,0,0,0,0,64],aR:[129.5,19.5,-15,0,0,0,0,64],lL:[119.5,6,0,139,-24,0],lR:[8,5.5,14.5,13,33,0],lift:0.4,fist:1,wb:1},
 block:{pel:[.7,0,0,24],sp:[10,0,0],nk:[-30,0,0],aL:[25,37.5,2,9.5,-60,0,0,80],aR:[25,37.5,2,9.5,-60,0,0,80],lL:[53,78,65,71.5,-24],lR:[53,78,65,71.5,-24],hf:{L:'arm',R:'arm'}},
 kblock:{pel:[.6,0,0,4],sp:[59,0,0],nk:[-56,3,-2],aL:[31.5,52.5,0,14,180,-180,0,-50],aR:[27.5,42,0,22,180,-180,0,-43],lL:[96,-15.5,-14,115.5,-4,40],lR:[16.5,1,-53,102,60,-31],wb:1},
 longBlock:{pel:[.4,0,10,2],sp:[43,0,-4],nk:[-42.5,-1.5,2],aL:[29,52,0,12,180,-180,0,-63],aR:[20,55.5,52,16,180,-180,0,-90],lL:[25,43,-12.5,116,40,0],lR:[7,69,71,0,-12,0],lift:0,wb:1},
 spread:{pel:[1,0,0,8],sp:[6,0,0],nk:[-16,0,0],aL:[15,79,-2.5,0,-60,0,0,80],aR:[15,79,-2.5,0,-60,0,0,80],lL:[19.5,33,1,0,-10],lR:[19.5,33,1,0,-10],lift:0.18},
 smother:{pel:[.3,77,0,-12],sp:[4,0,-6],nk:[2,-.5,14.5],aL:[166,-16.5,-16.5,0,-180,-180,0,86],aR:[173,8,18,0,-180,-180,0,91],lL:[0,12.5,0,94,42,-3],lR:[-2,-5,-2,28,-25,20],lift:0.06,grip:0.1,wb:1},
 roll:{pel:[.3,0,0,-60],sp:[30,0,0],nk:[-10,0,0],aL:[49,-3,-27,22.5,0,0],aR:[49,-3,-27,22.5,0,0],lL:[120,10,8,120,-20],lR:[120,10,8,120,-20]},
 overarm:{pel:[.9,0,-40,4],sp:[30,30,-8],nk:[-34,1,-10.5],aL:[8,123.5,62,21,0,0,0,-27],aR:[197.5,255.5,-50,46,0,0,0,-47],lL:[47,-3,0,50,-10,0],lR:[-23.5,8.5,0,39,14,0],grip:0.45,bh:'R'},
 javelin:{pel:[.9,0,-35,8],sp:[4,25,-8],nk:[-6,-25,0],aL:[34,51.5,63,55.5,0,0,0,0],aR:[-34.5,105.5,-15.5,0,-40,0,0,-158],lL:[54.5,-9.5,-14.5,32.5,-12,0],lR:[-31.5,18.5,5.5,24.5,42,0],grip:0.5,bh:'R'},
 volley:{pel:[1,-10,-10,13],sp:[-33,-11.5,.5],nk:[32,-1.5,-3],aL:[16,-3,.5,39.5,0,0,0,0],aR:[-7,16.5,-12.5,57.5,0,0,0,0],lL:[6,4,0,12,-6,0],lR:[93,2.5,0,107,60,0]},
 dropkick:{pel:[.9,0,-6,14],sp:[10,0,0],nk:[-6,0,0],aL:[9.5,55,17,45.5,0,0,0,60],aR:[-17,48,9,30,0,0,0,60],lL:[40.5,1,.5,49.5,-8],lR:[81,17.5,0,37,24]},
 kick:{pel:[.9,0,-10,20],sp:[12,-8,-4],nk:[-24,6,0],aL:[16,64,19.5,64,0,0,0,60],aR:[-49.5,17.5,11,0,0,0,0,60],lL:[73.5,-17,-11.5,49,-10],lR:[-1.5,2.5,0,81,30]},
 pass:{pel:[.9,0,-8,10],sp:[8,0,0],nk:[-14,0,0],aL:[4.5,47.5,1,53.5,0,0,0,60],aR:[-35,33,17,48,0,0,0,60],lL:[34,3.5,2,43.5,-8],lR:[45,34,82,61.5,0]},
 cross:{pel:[.9,-26,-31,16],sp:[-6,0,-12],nk:[4,0,0],aL:[35,92.5,0,10,0,0,0,-31],aR:[-27,21.5,14.5,34,8,-20,0,0],lL:[32,3.5,-12.5,43.5,-6,0],lR:[-13,3.5,0,135,60,0]},
 feed:{pel:[.9,0,0,6],sp:[8,0,0],nk:[-6,0,0],aL:[-36.5,13.5,-1.5,43,-20,0,0,-94],aR:[30,1.5,-19,62,-20,0,0,-10],lL:[-12,4,6,14,5,0],lR:[22,4,6,24,-10,0]},
 rebHold:{pel:[.9,0,0,6],sp:[6,0,0],nk:[-8,0,0],aL:[26,21,6,90.5,0,0,0,-10],aR:[26,21,6,90.5,0,0,0,-14],lL:[29.5,8,1.5,43,-10,0],lR:[29.5,8,1.5,43,-10,0]},
 kneel:{pel:[.6,0,0,0],sp:[8,0,0],nk:[-8,0,0],aL:[16,20,.5,9,0,0,0,0],aR:[2.5,14,5.5,97,0,0,0,0],lL:[92,6,0,92,-4,10],lR:[-4,4,0,86,70,0]},
 kneelBoth:{pel:[.5,0,0,0],sp:[4,0,0],nk:[-4,0,0],aL:[2.5,13.5,0,71,0,0,0,-24],aR:[2,13.5,0,71,0,0,0,-24],lL:[0,6,0,92,60,0],lR:[0,6,0,92,60,0],wb:1},
 sit:{pel:[.2,0,0,-14],sp:[26,0,0],nk:[-20,0,0],aL:[9,13,-18.5,68,0,0,0,-16],aR:[9,13,-18.5,74,0,0,0,-16],lL:[78,6,10,10,-10,0],lR:[78,6,10,10,-10,0],wb:1},
 pushup:{pel:[.4,0,0,68],sp:[2,0,0],nk:[-30,0,0],aL:[64,12,0,8,-70],aR:[64,12,0,8,-70],lL:[2,4,0,4,40],lR:[2,4,0,4,40],hf:{L:[0,0,1,1,0,0],R:[0,0,1,-1,0,0]},wb:1},
 holdBall:{pel:[.9,0,0,4],sp:[6,0,0],nk:[-10,0,0],aL:[-11,.5,-18,111.5,0,0,0,0],aR:[-11,.5,-18,111.5,0,0,0,0],lL:[16,8,12,24,-10],lR:[16,8,12,24,-10],grip:0.5,bo:0.08},
 catchOver:{pel:[.9,0,0,0],sp:[0,0,0],nk:[-22,0,0],aL:[123.5,11.5,-5.5,56.5,-30,0,0,70],aR:[122.5,8,-1,53,-30,0,0,70],lL:[16,8,3.5,28.5,-10,0],lR:[16,8,3.5,28.5,-10,0],grip:0.45},
 stride:{pel:[.8,0,0,14],sp:[8,0,6],nk:[-24,0,-6],aL:[21,30,40,106,0,0,0,-10],aR:[-14,24.5,28,115.5,0,0,0,-24],lL:[61,9,6.5,100,-20,0],lR:[29,33,0,38,0,0],wb:1},
 crouch:{pel:[.5,0,0,40],sp:[34,0,0],nk:[-60,0,0],aL:[59.5,10.5,-13,21,-60],aR:[59.5,10.5,-13,21,-60],lL:[131.5,-34.5,-41,132.5,-30],lR:[131.5,-34.5,-41,132.5,-30]},
 sitHeels:{pel:[.4,0,0,0],sp:[6,0,0],nk:[-6,0,0],aL:[23.5,-.5,-10.5,16],aR:[23.5,-.5,-10.5,16],lL:[80,8,0,150,60],lR:[80,8,0,150,60]},
 straddle:{pel:[.2,0,0,-10],sp:[24,0,0],nk:[-16,0,0],aL:[12,14,-.5,79,0,0,0,2],aR:[15,17,-.5,80,0,0,0,2],lL:[84,6,0,6,-10,48],lR:[84,6,0,6,-10,48],wb:1},
 handsHip:{pel:[1,0,0,0],sp:[2,0,0],nk:[-2,0,0],aL:[-8.5,41,-75,77,0,0,0,-36],aR:[-8.5,41,-75,77,0,0,0,-30],lL:[2,4,.5,0,0,0],lR:[2,4,.5,0,0,0]},
 shotBack:{pel:[.9,-15,-10,-6],sp:[7,-14,0],nk:[22,18,-16],aL:[-34,146,0,55.5,0,0,0,-55],aR:[4,7.5,5,42,-180,-180,0,-180],lL:[30,8,10,4,-10,0],lR:[28.5,3.5,-30,97.5,60,0],wb:1},
 shotPrep:{pel:[.8,15,30,13],sp:[18,12,-14],nk:[16,-10,18],aL:[-27.5,15,0,25,180,180,0,-152],aR:[12,140,0,19,-180,180,0,-54],lL:[-14,24,-3,110,55,0],lR:[30.5,2.5,0,55,-10,0],wb:1},
 shotFollow:{pel:[.9,0,0,-4],sp:[28,0,0],nk:[8,0,0],aL:[12,6.5,2,100.5,0,0,0,4],aR:[-55,22,0,70,0,0,0,-7],lL:[0,4,10,37,0,0],lR:[74,31.5,0,15.5,58,0],wb:1},
 pass1:{pel:[.8,8,0,6],sp:[-22,12,-6],nk:[48,-10,-8],aL:[-40,60,0,25,0,0,0,-81],aR:[2.5,38.5,0,35,0,0,0,-65],lL:[20,11,-24,92,-46,60],lR:[28,10,10,70,-10,0],wb:1},
 pass2:{pel:[.9,0,-10,4],sp:[-6,-5,0],nk:[5,0,-.5],aL:[-50,25,0,25,0,0,0,-74],aR:[119.5,-9.5,0,15,-180,-180,0,73],lL:[81,-28.5,0,69.5,-31,36],lR:[30,4,10,75,-10,0],wb:1},
 throwIn:{pel:[.9,0,0,-6],sp:[-16,0,0],nk:[8,0,0],aL:[140.5,-.5,-.5,101.5,0,0,0,0],aR:[148,8,-1,92.5,0,0,0,0],lL:[38,6,8,42,-10,0],lR:[-28,6,8,34,20,0],grip:0.45,bo:0.02,wb:1},
 lie:{pel:[.2,0,0,90],sp:[-14,0,0],nk:[-14.5,1.5,-6.5],aL:[94,7,-5,77.5,0,0,0,1],aR:[96.5,7,-5,74.5,0,0,0,1],lL:[14,6,0,6,40,0],lR:[14,6,0,6,40,0],wb:1}
};
export const POSE_NAMES={stand:'Stehen',ready:'Grundstellung',upright:'Grundstellung aufrecht',sidestep:'Sidestep',back:'Rückwärts',sprint:'Sprint',catchMid:'Fangen halbhoch',catchW:'Fangen vor dem Kopf',high:'Fangen hoch (Sprung)',pickFront:'Aufnehmen frontal',pickSide:'Aufnehmen seitlich',collapse:'Fallen seitlich',diveMid:'Hechten halbhoch',diveHigh:'Hechten hoch',tip:'Ablenken / Übergreifen',punch:'Fausten',block:'Blockstellung',kblock:'Kurzer Block',longBlock:'Langer Block',spread:'Spreizblock / Stern',smother:'Flache Bälle',roll:'Ausrollen',overarm:'Abwurf über Kopf',javelin:'Schlagwurf',volley:'Abschlag Volley',dropkick:'Dropkick',kick:'Schuss',throwIn:'Einwurf',shotBack:'Schuss 1',shotPrep:'Schuss 2',shotFollow:'Schuss 3',pass:'Pass Innenseite',pass1:'Pass 1',pass2:'Pass 2',cross:'Flanke',feed:'Anwerfen aus der Hand',rebHold:'Hand-Rebounder halten',kneel:'Knien',holdBall:'Ball sichern (Brust)',catchOver:'Fangen über Kopf',stride:'Ausfallschritt / Abdruck',crouch:'Hocke',sitHeels:'Fersensitz',straddle:'Grätschsitz',handsHip:'Hände in die Hüfte',kneelBoth:'Kniestand',sit:'Sitzen',pushup:'Liegestütz',lie:'Liegen'};
export function applyPose(fig,P,fast){const J=fig.userData.J;
 J.pel.position.y=P.pel[0];J.pel.rotation.set(0,0,0);J.pel.rotation.z=-(P.pel[1]||0)*D;J.pel.rotation.y=(P.pel[2]||0)*D;J.pel.rotation.x=(P.pel[3]||0)*D;
 const ch=P.ch||[0,0,0];J.spine.rotation.set(P.sp[0]*.55*D,P.sp[1]*.4*D,P.sp[2]*.5*D);J.chest.rotation.set((P.sp[0]*.45+ch[0])*D,(P.sp[1]*.6+ch[1])*D,(P.sp[2]*.5+ch[2])*D);J.neck.rotation.set(P.nk[0]*D,P.nk[1]*D,P.nk[2]*D);J.head.rotation.set((P.hd||[0,0,0])[0]*D,(P.hd||[0,0,0])[1]*D,(P.hd||[0,0,0])[2]*D);
 for(const [n,sd] of [['L',-1],['R',1]]){const a=P['a'+n],l=P['l'+n];
  const sh=J['sh'+n];sh.rotation.set(0,0,0,'XZY');sh.rotation.order='ZXY';sh.rotation.z=sd*a[1]*D;sh.rotation.x=-a[0]*D;sh.rotation.y=sd*(a[2]||0)*D;
  J['el'+n].rotation.set(-Math.max(8,a[3])*D,0,0);J['hand'+n].rotation.set((a[4]||0)*D,-(a[7]||0)*sd*D,(a[5]||0)*sd*D);
  const kv=l[7]||0,hp=J['hip'+n];hp.rotation.order='ZXY';hp.rotation.set(-l[0]*D,sd*((l[2]!=null&&l[2]!==0)?l[2]:7)*D,sd*(l[1]-kv*.6)*D);
  if(l[5])hp.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),sd*l[5]*D));if(a[6])sh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),sd*a[6]*D));J['kn'+n].rotation.order='ZXY';J['kn'+n].rotation.set(Math.max(4,l[3])*D,0,sd*kv*D);J['an'+n].rotation.order='YXZ';J['an'+n].rotation.set((l[4]||0)*D,sd*(l[6]||0)*D,0);}
 if(fast){fig.updateMatrixWorld(true);return;}
 if(P.hf){fig.position.set(0,0,0);fig.rotation.set(0,0,0);fig.updateMatrixWorld(true);for(const n of['L','R']){let h=P.hf[n];if(!h)continue;
  if(h==='arm'){const e=J['el'+n].getWorldPosition(new THREE.Vector3()),w=J['hand'+n].getWorldPosition(new THREE.Vector3()),fa=w.sub(e).normalize(),z=new THREE.Vector3(0,0,1),tt=n==='L'?fa.clone().cross(z):z.clone().cross(fa);h=[fa.x,fa.y,fa.z,tt.x,tt.y,tt.z];}
  const f=new THREE.Vector3(h[0],h[1],h[2]).normalize(),t0=new THREE.Vector3(h[3],h[4],h[5]),t=t0.sub(f.clone().multiplyScalar(t0.dot(f))).normalize(),Y=f.clone().negate(),X=new THREE.Vector3().crossVectors(Y,t);
  const want=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,t));const pq=J['el'+n].getWorldQuaternion(new THREE.Quaternion());J['hand'+n].quaternion.copy(pq.invert().multiply(want));}}
 if(P.wb!==1){fig.position.set(0,0,0);fig.rotation.set(0,0,0);fig.updateMatrixWorld(true);for(const n of['L','R']){const hd=J['hand'+n],el=J['el'+n];
  const fa=hd.getWorldPosition(new THREE.Vector3()).sub(el.getWorldPosition(new THREE.Vector3())).normalize(),q=hd.getWorldQuaternion(new THREE.Quaternion()),fd=new THREE.Vector3(0,-1,0).applyQuaternion(q);
  const want=new THREE.Quaternion().setFromUnitVectors(fd,fa).multiply(q),pq=el.getWorldQuaternion(new THREE.Quaternion());hd.quaternion.copy(pq.invert().multiply(want));}}
 for(const [n,sd] of[['L',-1],['R',1]])if(J['fing'+n]){const g=P.grip||0;J['fing'+n].forEach((f,k)=>{if(k<4){f.rotation.z=-sd*(.12+g*.8);f.rotation.x=-(k-1.5)*.09*(1-g*.4);}else{f.rotation.z=-sd*(.3+g*.35);}});}
 for(const n of['L','R'])if(J['fist'+n]){const[F,b]=J['fist'+n];F.forEach(m=>m.visible=!P.fist);b.visible=!!P.fist;}
 fig.position.y=0;fig.updateMatrixWorld(true);
 let box=new THREE.Box3().setFromObject(fig);fig.position.y=-box.min.y+(P.lift||0);fig.updateMatrixWorld(true);
 if(P.flat!==0&&!(P.lift>.05)){let ch=false;for(const n of['L','R']){const an=J['an'+n],kn=J['kn'+n],w=an.getWorldPosition(new THREE.Vector3());
  const shin=kn.getWorldPosition(new THREE.Vector3()).sub(w).normalize();if(w.y>.2||shin.y<.6)continue;
  const fw=new THREE.Vector3(0,0,1).applyQuaternion(kn.getWorldQuaternion(new THREE.Quaternion()));fw.y=0;if(fw.lengthSq()<1e-4)continue;fw.normalize();const fy=(P['l'+n]&&P['l'+n][6])||0;if(fy)fw.applyAxisAngle(new THREE.Vector3(0,1,0),(n==='L'?-1:1)*fy*D);
  const tilt=(P.ft&&P.ft[n])||0;const want=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(),fw.clone().negate(),new THREE.Vector3(0,1,0)));
  if(tilt){want.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-tilt*D));}
  const pq=kn.getWorldQuaternion(new THREE.Quaternion());an.quaternion.copy(pq.invert().multiply(want));ch=true;}
  if(ch){fig.position.y=0;fig.updateMatrixWorld(true);box=new THREE.Box3().setFromObject(fig);fig.position.y=-box.min.y+(P.lift||0);fig.updateMatrixWorld(true);}}}
let R=null;export const FR=3.1;const SS=2;
function down(cv,size,crop){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,size,size);
 if(crop){const d=x.getImageData(0,0,size,size).data;let x0=size,y0=size,x1=-1,y1=-1;for(let y=0;y<size;y++)for(let i=0;i<size;i++)if(d[(y*size+i)*4+3]>8){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1>=0){const pad=Math.round(size*.03),w=x1-x0+1,h=y1-y0+1,S=Math.max(w,h)+pad*2,o=document.createElement('canvas');o.width=o.height=S;o.getContext('2d').drawImage(c,x0,y0,w,h,(S-w)/2,(S-h)/2,w,h);return o.toDataURL('image/png');}}
 return c.toDataURL('image/png');}
export function renderer(size){if(!R){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);
 const fx=new OutlineEffect(r,{defaultThickness:.0055,defaultColor:[.05,.05,.05]});
 const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1.0));const dl=new THREE.DirectionalLight(0xffffff,1.35);dl.position.set(-2,4,3);sc.add(dl);
 const h=FR/2,cam=new THREE.OrthographicCamera(-h,h,h,-h,.1,20);const el=16*D;cam.position.set(0,1.2+Math.sin(el)*6,Math.cos(el)*6);cam.lookAt(0,1.2,0);cam.updateMatrixWorld();
 R={r,fx,sc,cam,size:0};}
 if(R.size!==size){R.r.setSize(size,size,false);R.size=size;}return R;}
export function mirror(P){const sw=(a)=>a&&a.slice();const Q={...P,aL:sw(P.aR),aR:sw(P.aL),lL:sw(P.lR),lR:sw(P.lL)};
 Q.pel=[P.pel[0],-(P.pel[1]||0),-(P.pel[2]||0),P.pel[3]||0];if(P.hf){const m=v=>v==='arm'?'arm':v&&[-v[0],v[1],v[2],-v[3],v[4],v[5]];Q.hf={L:m(P.hf.R),R:m(P.hf.L)};}Q.sp=[P.sp[0],-P.sp[1],-P.sp[2]];Q.nk=[P.nk[0],-P.nk[1],-P.nk[2]];return Q;}
const CACHE=new Map();let BT=null;
function ballTex(){if(BT)return BT;const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#161616';
 for(const [px,py] of [[32,64],[96,30],[96,98],[160,64],[224,30],[224,98],[0,10],[256,10],[128,0],[128,128]]){x.beginPath();for(let k=0;k<5;k++){const t=k/5*Math.PI*2-Math.PI/2;x.lineTo(px+15*Math.cos(t),py+13*Math.sin(t));}x.fill();}
 BT=new THREE.CanvasTexture(cv);BT.colorSpace=THREE.SRGBColorSpace;return BT;}
function hsh(t){let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h;}
export function sprite(o){const size=(o.size||256)*SS,key=[o.kind,o.color||'',o.pose,Math.round(o.angle||0),o.m?1:0,size,o.num||'',o.ball?1:0,o.crop?1:0,o.P?hsh(JSON.stringify(o.P)):''].join('|');if(CACHE.has(key))return CACHE.get(key);
 const Rr=renderer(size);const fig=buildFigure(o);let P=o.P||POSES[o.pose]||POSES[o.kind==='tw'?'ready':'stand'];if(o.m)P=mirror(P);applyPose(fig,P);
 if(o.pose==='rebHold'){const J=fig.userData.J,a=J.handL.localToWorld(new THREE.Vector3(0,-.06,0)),c=J.handR.localToWorld(new THREE.Vector3(0,-.06,0)),m=a.clone().add(c).multiplyScalar(.5);
  const q=J.spine.getWorldQuaternion(new THREE.Quaternion()),fw=new THREE.Vector3(0,0,1).applyQuaternion(q);const pl=rebPlate();pl.position.copy(fig.worldToLocal(m.clone().add(fw.clone().multiplyScalar(.05))));pl.quaternion.copy(q);pl.rotateX(-.25);fig.add(pl);}
 if(o.ball){const J=fig.userData.J,Pp=P,hp=(h)=>h.localToWorld(new THREE.Vector3(0,-.075,0));const a=hp(J.handL),c=hp(J.handR);
  let m;const pn=(h,sd)=>h.localToWorld(new THREE.Vector3(-sd,0,0)).sub(h.getWorldPosition(new THREE.Vector3()));
  if(Pp.bh==='L'||Pp.bh==='R'){const h=Pp.bh==='L'?J.handL:J.handR,sd=Pp.bh==='L'?-1:1;m=hp(h).add(pn(h,sd).normalize().multiplyScalar(.1));}
  else{m=a.clone().add(c).multiplyScalar(.5);const n=pn(J.handL,-1).normalize().add(pn(J.handR,1).normalize()).multiplyScalar(.5);if(n.length()<.4){n.copy(new THREE.Vector3(0,0,1).applyQuaternion(J.chest.getWorldQuaternion(new THREE.Quaternion())));}else n.normalize();m.add(n.multiplyScalar(Pp.bo!=null?Pp.bo:.12));}
  const bmt=new THREE.MeshToonMaterial({map:ballTex(),gradientMap:GMF});bmt.emissive=new THREE.Color('#5a5a5a');bmt.userData.outlineParameters={thickness:.0075,color:[0,0,0]};const bl=new THREE.Mesh(new THREE.SphereGeometry(.11,28,20),bmt);
  bl.position.copy(fig.worldToLocal(m));bl.rotation.set(.4,.8,0);fig.add(bl);}fig.rotation.y=(o.angle||0)*D;Rr.sc.add(fig);
 Rr.fx.render(Rr.sc,Rr.cam);const url=down(Rr.r.domElement,size/SS,o.crop);Rr.sc.remove(fig);fig.traverse(m=>{if(m.geometry)m.geometry.dispose();});
 const v=new THREE.Vector3(0,0,0).project(Rr.cam);const res={url,fx:(v.x+1)/2,fy:(1-v.y)/2};if(CACHE.size>600)CACHE.clear();CACHE.set(key,res);return res;}

/* ---------- Material in 3D ---------- */
export function rebPlate(col){const g=new THREE.Group(),W=.62,H=.42,r=.08;const sh=new THREE.Shape();sh.moveTo(-W/2+r,-H/2);sh.lineTo(W/2-r,-H/2);sh.quadraticCurveTo(W/2,-H/2,W/2,-H/2+r);sh.lineTo(W/2,H/2-r);sh.quadraticCurveTo(W/2,H/2,W/2-r,H/2);sh.lineTo(-W/2+r,H/2);sh.quadraticCurveTo(-W/2,H/2,-W/2,H/2-r);sh.lineTo(-W/2,-H/2+r);sh.quadraticCurveTo(-W/2,-H/2,-W/2+r,-H/2);
 const pl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:10}),mat(col||'#ff6a00'));pl.position.z=-.009;g.add(pl);
 const rim=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:false,curveSegments:10}),mat('#ffffff'));rim.scale.set(.9,.86,1);rim.position.z=.012;g.add(rim);
 const inner=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.005,bevelEnabled:false,curveSegments:10}),mat(col||'#ff6a00'));inner.scale.set(.84,.78,1);inner.position.z=.014;g.add(inner);
 const hm=mat('#1b1b1b');for(const sx of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.055,.014,8,16,Math.PI),hm);h.rotation.set(0,sx>0?Math.PI/2:-Math.PI/2,Math.PI/2);h.position.set(sx*(W/2-.07),0,-.012);g.add(h);}
 return g;}
let NT=null;function netTex(){if(NT)return NT;const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle='rgba(255,255,255,.10)';x.fillRect(0,0,64,64);x.strokeStyle='rgba(255,255,255,1)';x.lineWidth=5;
 x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke();NT=new THREE.CanvasTexture(cv);NT.wrapS=NT.wrapT=THREE.RepeatWrapping;NT.colorSpace=THREE.SRGBColorSpace;return NT;}
function netMat(rx,ry){const t=netTex().clone();t.needsUpdate=true;t.repeat.set(rx,ry);const m=new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.9});m.userData.outlineParameters={visible:false};return m;}
function quad(a,b,c,d,m){const g=new THREE.BufferGeometry();const p=[...a,...b,...c,...a,...c,...d];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();return new THREE.Mesh(g,m);}
function bar(p1,p2,r,m){const a=new THREE.Vector3(...p1),b=new THREE.Vector3(...p2),len=a.distanceTo(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,14),m);c.position.copy(a).add(b).multiplyScalar(.5);
 c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());const g=new THREE.Group();g.add(c);for(const p of[a,b]){const s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);s.position.copy(p);g.add(s);}return g;}
function goal(W,H,Dp,r){const g=new THREE.Group(),white=mat('#ffffff'),grey=mat('#d9d9d9'),w=W/2;
 g.add(bar([-w,0,0],[-w,H,0],r,white),bar([w,0,0],[w,H,0],r,white),bar([-w,H,0],[w,H,0],r,white));
 g.add(bar([-w,H,0],[-w,H*.85,-Dp*.45],r*.5,grey),bar([w,H,0],[w,H*.85,-Dp*.45],r*.5,grey),bar([-w,0,-Dp],[w,0,-Dp],r*.5,grey),bar([-w,0,0],[-w,0,-Dp],r*.5,grey),bar([w,0,0],[w,0,-Dp],r*.5,grey));
 const k=1/.18;g.add(quad([-w,0,-Dp],[w,0,-Dp],[w,H*.85,-Dp*.45],[-w,H*.85,-Dp*.45],netMat(W*k,H*k)));
 g.add(quad([-w,H,0],[w,H,0],[w,H*.85,-Dp*.45],[-w,H*.85,-Dp*.45],netMat(W*k,Dp*k*.5)));
 for(const sx of[-1,1])g.add(quad([sx*w,0,0],[sx*w,0,-Dp],[sx*w,H*.85,-Dp*.45],[sx*w,H,0],netMat(Dp*k,H*k)));
 return g;}
export function buildEquip(t,o){o=o||{};const g=new THREE.Group();
 if(t==='ba'){const b=new THREE.Mesh(new THREE.SphereGeometry(.11,24,18),new THREE.MeshToonMaterial({map:ballTex(),gradientMap:GM}));b.position.y=.11;b.rotation.set(.4,.8,0);g.add(b);}
 else if(t==='mb'){const b=new THREE.Mesh(new THREE.SphereGeometry(.14,24,18),mat('#6b4a33'));b.position.y=.14;g.add(b);const s=new THREE.Mesh(new THREE.TorusGeometry(.14,.012,6,28),mat('#3a2a1e'));s.position.y=.14;g.add(s);}
 else if(t==='hu'){const c=new THREE.Mesh(new THREE.ConeGeometry(.11,.28,24,1,false),mat(o.color||'#ff7a12'));c.position.y=.15;g.add(c);const tip=new THREE.Mesh(new THREE.CylinderGeometry(.018,.03,.02,12),mat(o.color||'#ff7a12'));tip.position.y=.29;g.add(tip);
  const base=new THREE.Mesh(new THREE.BoxGeometry(.26,.025,.26),mat(o.color||'#ff7a12'));base.position.y=.012;g.add(base);const st=new THREE.Mesh(new THREE.CylinderGeometry(.052,.068,.05,24,1,true),mat('#ffffff'));st.position.y=.165;g.add(st);}
 else if(t==='st'){const n=8;for(let i=0;i<n;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.6/n,12),mat(i%2?'#151515':'#ffd21a'));c.position.y=.06+1.6/n*(i+.5);g.add(c);}
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.06,20),mat('#2a2a2a'));base.position.y=.03;g.add(base);}
 else if(t==='hd'){const or=mat('#ff8a00'),w=.35,h=.32;g.add(bar([-w,0,0],[-w,h,0],.016,or),bar([w,0,0],[w,h,0],.016,or),bar([-w,h,0],[w,h,0],.022,mat('#ffb21f')),bar([-w,0,-.12],[-w,0,.12],.016,or),bar([w,0,-.12],[w,0,.12],.016,or));}
 else if(t==='ri'){const r=new THREE.Mesh(new THREE.TorusGeometry(.32,.022,10,40),mat(o.color||'#e0262b'));r.rotation.x=Math.PI/2;r.position.y=.022;g.add(r);}
 else if(t==='du'){const w=mat('#f4f4f4'),b=mat('#161616');const body=new THREE.Mesh(new THREE.CapsuleGeometry(.2,1.1,8,20),w);body.scale.z=.55;body.position.y=.75;g.add(body);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.205,.205,.22,24,1,true),b);band.scale.z=.55;band.position.y=.55;g.add(band);const band2=band.clone();band2.position.y=1.05;g.add(band2);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.13,20,14),w);hd.position.y=1.52;g.add(hd);const base=new THREE.Mesh(new THREE.CylinderGeometry(.25,.28,.06,24),b);base.position.y=.03;g.add(base);}
 else if(t==='rb'){const fr=mat('#222222'),W=1.0,H=1.0,tilt=.35;const tl=[-W/2,H,-H*tilt],tr=[W/2,H,-H*tilt];
  g.add(bar([-W/2,.05,0],tl,.02,fr),bar([W/2,.05,0],tr,.02,fr),bar(tl,tr,.02,fr),bar([-W/2,.05,0],[W/2,.05,0],.02,fr),bar([-W/2,0,0],[-W/2,0,-.6],.02,fr),bar([W/2,0,0],[W/2,0,-.6],.02,fr),bar(tl,[-W/2,0,-.6],.015,fr),bar(tr,[W/2,0,-.6],.015,fr));
  const m=netMat(9,9);m.map.image&&0;g.add(quad([-W/2,.05,0],[W/2,.05,0],tr,tl,new THREE.MeshBasicMaterial({map:netMat(9,9).map,color:'#bbbbbb',transparent:true,side:THREE.DoubleSide,depthWrite:false})));}
 else if(t==='pw'){const wood=mat('#b07d52'),dark=mat('#8d6040');const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,.55,.18),wood);b.position.y=.3;b.rotation.x=-.12;g.add(b);
  for(const sx of[-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.4),dark);l.position.set(sx*1.1,.25,-.12);g.add(l);}}
 else if(t==='hr'){const p=rebPlate(o.color);p.position.y=.23;p.rotation.x=-.35;g.add(p);}
 else if(t==='sd'){const c=mat(o.color||'#ffd21a'),rod=mat('#9aa0a6');const sh=new THREE.Shape();const P=[[0,1.78],[.09,1.76],[.12,1.68],[.1,1.6],[.07,1.56],[.24,1.5],[.27,1.4],[.25,1.0],[.2,.62],[.2,.55],[0,.55]];
  sh.moveTo(0,P[0][1]);for(const [x,y] of P.slice(1))sh.lineTo(x,y);for(const [x,y] of P.slice(0,-1).reverse())sh.lineTo(-x,y);
  const pn=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:8}),c);pn.position.z=-.01;g.add(pn);
  g.add(bar([0,0,-.03],[0,.62,-.03],.014,rod));const tip=new THREE.Mesh(new THREE.ConeGeometry(.018,.08,8),rod);tip.rotation.x=Math.PI;tip.position.set(0,.0,-.03);g.add(tip);}
 else if(t==='mh'){const c=mat(o.color||'#ff7a12');const pr=[[.105,0],[.1,.012],[.075,.04],[.05,.058],[.036,.062],[.034,.05]].map(([r,y])=>new THREE.Vector2(r,y));const m=new THREE.Mesh(new THREE.LatheGeometry(pr,28),c);m.material.side=THREE.DoubleSide;g.add(m);}
 else if(t==='pl'){const c=mat(o.color||'#ffd21a');const d=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.008,28),c);d.position.y=.004;g.add(d);}
 else if(t==='tb'){const b=new THREE.Mesh(new THREE.SphereGeometry(.034,18,14),mat(o.color||'#d7ef3a'));b.position.y=.034;g.add(b);const sm=new THREE.Mesh(new THREE.TorusGeometry(.034,.003,6,24),mat('#ffffff'));sm.position.y=.034;sm.rotation.set(.9,.4,0);g.add(sm);}
 else if(t==='bh'){const bm=new THREE.MeshToonMaterial({map:ballTex(),gradientMap:GM});const P=[[0,0],[.22,.05],[-.21,.08],[.08,-.2],[-.12,-.18],[.15,.21],[-.2,.2]];P.forEach(([x,z],i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.11,20,14),bm);b.position.set(x,.11,z);b.rotation.set(i,i*2,0);g.add(b);});[[.05,.07],[-.08,-.02],[.1,-.08]].forEach(([x,z],i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.11,20,14),bm);b.position.set(x,.3,z);b.rotation.set(i*3,i,0);g.add(b);});const b=new THREE.Mesh(new THREE.SphereGeometry(.11,20,14),bm);b.position.set(0,.48,0);g.add(b);}
 else if(t==='kl'){const y=mat(o.color||'#ffd21a'),L=4,W=.45;for(const sx of[-1,1]){const st=new THREE.Mesh(new THREE.BoxGeometry(.035,.008,L),y);st.position.set(sx*W/2,.004,0);g.add(st);}
  for(let i=0;i<=9;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(W,.012,.035),y);r.position.set(0,.006,-L/2+i*L/9);g.add(r);}}
 else if(t==='stt'){const n=8,P=[-.75,.75];for(const px of P){for(let i=0;i<n;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.6/n,12),mat(i%2?'#151515':(o.color||'#ffd21a')));c.position.set(px,.06+1.6/n*(i+.5),0);g.add(c);}
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.06,20),mat('#2a2a2a'));base.position.set(px,.03,0);g.add(base);}}
 else if(t==='pb'){const c=o.color||'#2f6fd6',m=mat(c),top=mat('#1d1d1d');const b=new THREE.Mesh(new THREE.BoxGeometry(.75,.5,.6),m);b.position.y=.25;g.add(b);const tp=new THREE.Mesh(new THREE.BoxGeometry(.76,.03,.61),top);tp.position.y=.505;g.add(tp);
  for(const sx of[-1,1]){const h=new THREE.Mesh(new THREE.BoxGeometry(.18,.05,.005),top);h.position.set(sx*.2,.36,.302);g.add(h);}}
 else if(t==='sl'){const n=8,c2=o.color||'#ffd21a';for(let i=0;i<n;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.6/n,12),mat(i%2?'#151515':c2));c.rotation.z=Math.PI/2;c.position.set(-.8+1.6/n*(i+.5),.022,0);g.add(c);}}
 else if(t==='mt')g.add(goal(1.5,.95,.8,.035));
 else if(t==='gt')g.add(goal(7.32,2.44,2.0,.06));
 return g;}
export const EQ={tb:{fr:.16,f:4.2},bh:{fr:1.0,f:2.9},kl:{fr:4.6,f:2.0},stt:{fr:2.4,f:2.1},pb:{fr:1.3,f:2.4},sd:{fr:2.1,f:2.1},mh:{fr:.32,f:3.4},pl:{fr:.3,f:3.4},hr:{fr:.9,f:2.9},ba:{fr:.42,f:3.1},mb:{fr:.5,f:2.9},hu:{fr:.6,f:2.9},st:{fr:2.1,f:2.1},sl:{fr:2.0,f:2.3},hd:{fr:1.05,f:2.5},ri:{fr:.95,f:2.7},du:{fr:2.1,f:2.1},rb:{fr:1.8,f:2.0},pw:{fr:3.0,f:2.0},mt:{fr:2.4,f:2.0},gt:{fr:9.2,f:1.97}};
export function equipSprite(o){const size=o.size||256,key=['eq',o.t,Math.round(o.angle||0),size,o.color||''].join('|');if(CACHE.has(key))return CACHE.get(key);
 const Rr=renderer(size),E=EQ[o.t]||{fr:2},h=E.fr/2,cam=new THREE.OrthographicCamera(-h,h,h,-h,.1,60),el=28*D,cy=E.fr*.32;cam.position.set(0,cy+Math.sin(el)*20,Math.cos(el)*20);cam.lookAt(0,cy,0);cam.updateMatrixWorld();
 const g=buildEquip(o.t,o);g.rotation.y=(o.angle||0)*D;Rr.sc.add(g);Rr.fx.render(Rr.sc,cam);const url=Rr.r.domElement.toDataURL('image/png');Rr.sc.remove(g);g.traverse(m=>{if(m.geometry)m.geometry.dispose();});
 const v=new THREE.Vector3(0,0,0).project(cam);const res={url,fx:(v.x+1)/2,fy:(1-v.y)/2,fr:E.fr,f:E.f};CACHE.set(key,res);return res;}

export const DEFAULT_POSES=JSON.parse(JSON.stringify(POSES));const DEFAULT_NAMES={...POSE_NAMES};
export function clearCache(){CACHE.clear();}
export function setPoses(d){d=d||{};for(const k of Object.keys(POSES))if(!(k in DEFAULT_POSES))delete POSES[k];
 for(const k in DEFAULT_POSES)POSES[k]=JSON.parse(JSON.stringify(DEFAULT_POSES[k]));for(const k of Object.keys(POSE_NAMES))if(!(k in DEFAULT_NAMES))delete POSE_NAMES[k];
 const ov=d.over||{};for(const k in ov)if(ov[k]&&ov[k].pel)POSES[k]=JSON.parse(JSON.stringify(ov[k]));
 for(const c of (Array.isArray(d.custom)?d.custom:[]))if(c&&c.k&&c.p&&c.p.pel){POSES[c.k]=JSON.parse(JSON.stringify(c.p));POSE_NAMES[c.k]=c.n||c.k;}
 CACHE.clear();}
