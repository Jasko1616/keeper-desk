import * as THREE from './three.module.min.js';
import {OutlineEffect} from './OutlineEffect.js';
const D=Math.PI/180;
function gradMap(){const d=new Uint8Array([165,165,165,255,222,222,222,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;}
const GM=gradMap();
const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:GM});
function limb(r1,r2,len,m,bul){const g=new THREE.Group();bul=bul||0;const pts=[];
 for(let i=0;i<=10;i++){const t=i/10;const r=r1+(r2-r1)*t+bul*Math.sin(Math.PI*Math.min(1,t*1.35))*(1-t*.4);pts.push(new THREE.Vector2(Math.max(.001,r),-len*t));}
 const cy=new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(),20),m);g.add(cy);
 const s1=new THREE.Mesh(new THREE.SphereGeometry(r1*.98,18,12),m);g.add(s1);const s2=new THREE.Mesh(new THREE.SphereGeometry(r2*.98,18,12),m);s2.position.y=-len;g.add(s2);return g;}
function shade(h,f){const c=new THREE.Color(h);const hsl={};c.getHSL(hsl);c.setHSL(hsl.h,hsl.s,Math.max(0,Math.min(1,hsl.l+f)));return c;}
function numTex(txt,fg,bg){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,128,128);x.fillStyle=fg;x.font='900 92px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,64,70);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;}
export function buildFigure(o){
 const tw=o.kind==='tw',tr=o.kind==='tr';
 const jer=tr?(o.color||'#1f7a3a'):(o.color||(tw?'#f6d40c':'#e3392d'));
 const C={jer,jerD:'#'+shade(jer,-.14).getHexString(),pants:tr?jer:tw?'#1d1d1d':'#f2f2f2',sock:tr?jer:tw?'#1d1d1d':jer,skin:'#e8b48e',skinD:'#d39a74',hair:o.hair||'#2b1e15',shoe:'#151515',sole:'#e9e9e9',glove:'#f6f6f6',gloveD:tw?jer:'#f6f6f6',lip:'#b7705a'};
 const M={};for(const k in C)M[k]=mat(C[k]);
 const add=(p,m)=>{p.add(m);return m;};
 const root=new THREE.Group(),pel=new THREE.Group();root.add(pel);pel.position.y=.95;
 // Becken + Hose
 const hipM=add(pel,new THREE.Mesh(new THREE.SphereGeometry(.15,22,16),M.pants));hipM.scale.set(1.08,.78,.8);
 
 const spine=new THREE.Group();spine.position.y=.04;pel.add(spine);
 // Rumpf: Brust breiter, Taille schmaler
 const prof=[[.142,-.03],[.14,.05],[.142,.14],[.158,.26],[.178,.36],[.192,.43],[.186,.49],[.15,.53],[.09,.555],[.055,.565]].map(([r,y])=>new THREE.Vector2(r,y));
 const torso=add(spine,new THREE.Mesh(new THREE.LatheGeometry(prof,32),M.jer));torso.scale.z=.62;
 // Kragen + Saum
 const col=add(spine,new THREE.Mesh(new THREE.TorusGeometry(.052,.013,8,20),M.jerD));col.rotation.x=Math.PI/2;col.position.y=.556;col.scale.set(1,.9,1);
 if(!tw&&!tr){const hem=add(spine,new THREE.Mesh(new THREE.TorusGeometry(.142,.008,6,28),M.jerD));hem.rotation.x=Math.PI/2;hem.position.y=-.025;hem.scale.set(1,.62,1);}
 // Nummer vorne/hinten
 if(o.num){const fg=tw||o.color==='#f3f3f1'||o.color==='#f6d40c'?'#151515':'#ffffff';const tex=numTex(String(o.num).slice(0,2),fg,jer);
  for(const z of [1,-1]){const pl=add(spine,new THREE.Mesh(new THREE.PlaneGeometry(.15,.15),new THREE.MeshToonMaterial({map:tex,gradientMap:GM,transparent:false})));pl.position.set(0,.3,z*.125);if(z<0)pl.rotation.y=Math.PI;pl.scale.setScalar(z<0?1.45:.75);}}
 const neck=new THREE.Group();neck.position.y=.54;spine.add(neck);
 const nk=limb(.05,.047,.075,M.skin);nk.rotation.x=Math.PI;neck.add(nk);
 const head=new THREE.Group();head.position.y=.14;neck.add(head);
 const hm=add(head,new THREE.Mesh(new THREE.SphereGeometry(.1,28,20),M.skin));hm.scale.set(.93,1.13,1.02);
 const jaw=add(head,new THREE.Mesh(new THREE.SphereGeometry(.072,20,14),M.skin));jaw.position.set(0,-.06,.02);jaw.scale.set(1,.8,1);
 // Haare mit Volumen
 const hair=add(head,new THREE.Mesh(new THREE.SphereGeometry(.108,28,20,0,Math.PI*2,0,Math.PI*.56),M.hair));hair.scale.set(.98,1.1,1.06);hair.rotation.x=-.42;hair.position.set(0,.018,-.012);
 const hb=add(head,new THREE.Mesh(new THREE.SphereGeometry(.1,20,14),M.hair));hb.scale.set(.95,.9,.75);hb.position.set(0,.005,-.04);
 const fr=add(head,new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),M.hair));fr.scale.set(1.6,.5,.7);fr.position.set(0,.085,.06);
 const eyeM=mat('#241810'),wM=mat('#ffffff');
 for(const sx of[-1,1]){const w=add(head,new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),wM));w.position.set(sx*.034,.014,.088);w.scale.set(1.1,.75,.5);
  const e=add(head,new THREE.Mesh(new THREE.SphereGeometry(.009,8,6),eyeM));e.position.set(sx*.034,.013,.096);
  const br=add(head,new THREE.Mesh(new THREE.BoxGeometry(.034,.007,.01),M.hair));br.position.set(sx*.035,.04,.094);br.rotation.z=-sx*.12;
  const ear=add(head,new THREE.Mesh(new THREE.SphereGeometry(.024,10,8),M.skin));ear.scale.set(.45,1,.75);ear.position.set(sx*.092,.0,-.005);}
 const nose=add(head,new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),M.skin));nose.position.set(0,-.012,.104);nose.scale.set(.75,1.1,1.1);
 const mouth=add(head,new THREE.Mesh(new THREE.BoxGeometry(.03,.006,.006),M.lip));mouth.position.set(0,-.05,.093);
 const J={root,pel,spine,neck,head};
 for(const [sd,n] of [[-1,'L'],[1,'R']]){
  // Arm
  const sh=new THREE.Group();sh.position.set(sd*.19,.47,0);spine.add(sh);
  const dl=add(sh,new THREE.Mesh(new THREE.SphereGeometry(.07,20,14),M.jer));dl.scale.set(1,.92,1);dl.position.y=-.012;
  if(tw||tr)sh.add(limb(.054,.042,.29,M.jer,.01));
  else{sh.add(limb(.056,.052,.15,M.jer));const sl=add(sh,new THREE.Mesh(new THREE.TorusGeometry(.052,.007,6,16),M.jerD));sl.rotation.x=Math.PI/2;sl.position.y=-.15;const ar=limb(.046,.041,.14,M.skin,.006);ar.position.y=-.15;sh.add(ar);}
  const el=new THREE.Group();el.position.y=-.29;sh.add(el);
  el.add(limb(.041,.031,.26,(tw||tr)?M.jer:M.skin,.01));
  const hand=new THREE.Group();hand.position.y=-.27;el.add(hand);
  if(tw){const cuff=add(hand,limb(.046,.05,.05,M.gloveD));cuff.position.y=.02;
   const palm=add(hand,new THREE.Mesh(new THREE.SphereGeometry(.06,18,12),M.glove));palm.scale.set(.62,1.05,1.15);palm.position.set(0,-.06,.005);
   const fing=add(hand,new THREE.Mesh(new THREE.CapsuleGeometry(.03,.06,4,10),M.glove));fing.scale.set(1.05,1,1.6);fing.position.set(0,-.12,.006);
   const th=add(hand,new THREE.Mesh(new THREE.CapsuleGeometry(.016,.04,4,8),M.glove));th.position.set(-sd*.0,-.05,.06);th.rotation.x=.6;}
  else{const h=add(hand,new THREE.Mesh(new THREE.SphereGeometry(.036,12,10),M.skin));h.scale.set(.75,1.25,1.05);h.position.y=-.03;const th=add(hand,new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),M.skin));th.position.set(0,-.02,.03);}
  // Bein
  const hip=new THREE.Group();hip.position.set(sd*.085,-.04,0);pel.add(hip);
  if(tw||tr)hip.add(limb(.08,.052,.44,M.pants,.012));
  else{hip.add(limb(.09,.082,.19,M.pants));const hm2=add(hip,new THREE.Mesh(new THREE.TorusGeometry(.082,.008,6,18),M.pants));hm2.rotation.x=Math.PI/2;hm2.position.y=-.19;const sk=limb(.07,.062,.12,M.skin,.006);sk.position.y=-.19;hip.add(sk);}
  const kn=new THREE.Group();kn.position.y=-.44;hip.add(kn);
  if(!tw&&!tr){const kk=add(hip,limb(.064,.052,.14,M.skin));kk.position.y=-.3;}
  kn.add(limb(.05,.034,.43,M.sock,.018));
  const band=add(kn,new THREE.Mesh(new THREE.TorusGeometry(.05,.009,6,16),tw?M.sock:M.jerD));band.rotation.x=Math.PI/2;band.position.y=-.04;
  const an=new THREE.Group();an.position.y=-.43;kn.add(an);
  const sho=add(an,new THREE.Mesh(new THREE.CapsuleGeometry(.042,.15,6,12),M.shoe));sho.rotation.x=Math.PI/2;sho.position.set(0,-.032,.06);sho.scale.set(1.05,1,.75);
  const sole=add(an,new THREE.Mesh(new THREE.BoxGeometry(.075,.012,.22),M.sole));sole.position.set(0,-.066,.06);
  Object.assign(J,{['sh'+n]:sh,['el'+n]:el,['hand'+n]:hand,['hip'+n]:hip,['kn'+n]:kn,['an'+n]:an});
 }
 root.userData.J=J;return root;}
// Haltungen: Winkel in Grad. arm:[Beugung nach vorn, Abspreizen, Drehung, Ellbogen], leg:[Beugung nach vorn, Abspreizen, Drehung, Knie, Fuß]
export const POSES={
 stand:{pel:[.95,0,0,0],sp:[0,0,0],nk:[0,0,0],aL:[4,7,0,12],aR:[4,7,0,12],lL:[2,3,0,3,0],lR:[2,3,0,3,0]},
 ready:{pel:[.86,0,0,0],sp:[16,0,0],nk:[-14,0,0],aL:[34,16,-20,78],aR:[34,16,-20,78],lL:[30,10,-8,55,-25],lR:[30,10,8,55,-25]},
 upright:{pel:[.91,0,0,0],sp:[6,0,0],nk:[-4,0,0],aL:[26,14,-15,62],aR:[26,14,-15,62],lL:[14,8,-6,24,-10],lR:[14,8,6,24,-10]},
 sidestep:{pel:[.86,0,0,0],sp:[12,0,0],nk:[-10,0,0],aL:[38,26,0,70],aR:[38,26,0,70],lL:[22,24,-6,42,-18],lR:[28,3,4,52,-22]},
 back:{pel:[.88,0,0,0],sp:[14,0,0],nk:[-12,0,0],aL:[38,24,0,70],aR:[38,24,0,70],lL:[-22,5,0,35,5],lR:[38,5,0,62,-22]},
 sprint:{pel:[.93,0,0,0],sp:[16,0,0],nk:[-12,0,0],aL:[55,10,0,90],aR:[-40,10,0,85],lL:[-25,4,0,70,0],lR:[60,4,0,55,-10]},
 catchMid:{pel:[.88,0,0,0],sp:[24,0,0],nk:[-4,0,0],aL:[40,-6,0,105],aR:[40,-6,0,105],lL:[18,6,-5,30,-12],lR:[18,6,5,30,-12]},
 catchW:{pel:[.9,0,0,0],sp:[0,0,0],nk:[-12,0,0],aL:[118,8,0,48],aR:[118,8,0,48],lL:[12,6,-5,22,-8],lR:[12,6,5,22,-8]},
 high:{pel:[.95,0,0,0],sp:[-6,0,0],nk:[-28,0,0],aL:[168,10,0,18],aR:[168,10,0,18],lL:[78,6,0,100,-25],lR:[4,4,0,22,-15],lift:.42},
 pickFront:{pel:[.84,0,0,0],sp:[72,0,0],nk:[-48,0,0],aL:[42,4,0,10],aR:[42,4,0,10],lL:[10,3,0,16,-5],lR:[10,3,0,16,-5]},
 pickSide:{pel:[.55,0,15,0],sp:[40,0,0],nk:[-22,0,0],aL:[55,-4,0,12],aR:[55,-4,0,12],lL:[78,20,-12,90,-12],lR:[2,4,50,108,60]},
 collapse:{pel:[.25,84,0,0],sp:[8,0,0],nk:[0,0,-8],aL:[95,2,0,25],aR:[85,-2,0,25],lL:[30,4,0,55,0],lR:[20,0,0,45,0],lift:.0},
 diveMid:{pel:[.62,80,0,0],sp:[0,0,0],nk:[0,0,-10],aL:[165,-4,0,15],aR:[165,4,0,15],lL:[18,10,0,40,0],lR:[2,0,0,12,0],lift:.42},
 diveHigh:{pel:[.62,62,0,0],sp:[0,0,-6],nk:[0,0,-12],aL:[175,-2,0,8],aR:[160,10,0,25],lL:[30,10,0,60,0],lR:[0,0,0,10,0],lift:.8},
 tip:{pel:[.95,14,0,0],sp:[-8,0,-6],nk:[-30,0,0],aL:[70,10,0,50],aR:[178,22,0,4],lL:[70,6,0,95,-20],lR:[6,6,0,18,-10],lift:.45},
 punch:{pel:[.95,0,0,0],sp:[-4,0,0],nk:[-22,0,0],aL:[142,6,0,4],aR:[142,6,0,4],lL:[76,6,0,100,-20],lR:[6,6,0,20,-10],lift:.4},
 block:{pel:[.65,0,0,0],sp:[25,0,0],nk:[-20,0,0],aL:[25,48,0,15],aR:[25,48,0,15],lL:[45,32,-15,85,-25],lR:[45,32,15,85,-25]},
 kblock:{pel:[.58,0,0,0],sp:[20,0,0],nk:[-14,0,0],aL:[22,40,0,12],aR:[22,40,0,12],lL:[62,28,-18,88,-20],lR:[6,4,55,112,55]},
 spread:{pel:[.95,0,0,0],sp:[14,0,0],nk:[-12,0,0],aL:[30,72,0,8],aR:[30,72,0,8],lL:[14,34,0,14,-10],lR:[14,34,0,14,-10],lift:.18},
 smother:{pel:[.25,84,0,0],sp:[4,0,0],nk:[0,0,-6],aL:[168,0,0,12],aR:[160,6,0,15],lL:[26,6,0,50,0],lR:[12,0,0,35,0],lift:.0},
 roll:{pel:[.7,0,-20,0],sp:[42,10,0],nk:[-28,0,0],aL:[-20,38,0,20],aR:[38,6,0,6],lL:[72,5,0,92,-18],lR:[-28,5,0,62,40]},
 overarm:{pel:[.92,0,-25,0],sp:[-14,-15,-10],nk:[-6,-10,0],aL:[75,28,0,12],aR:[190,20,0,6],lL:[38,5,0,16,-12],lR:[-24,6,0,24,18]},
 javelin:{pel:[.93,0,-30,0],sp:[-6,20,-8],nk:[0,-15,0],aL:[85,15,0,10],aR:[-30,95,0,95],lL:[28,4,0,8,-8],lR:[-22,6,0,22,12]},
 volley:{pel:[.95,0,-10,0],sp:[-4,0,0],nk:[10,0,0],aL:[25,60,0,20],aR:[10,55,0,20],lL:[4,4,0,16,-5],lR:[88,0,0,12,28]},
 dropkick:{pel:[.95,0,-6,0],sp:[-6,0,0],nk:[16,0,0],aL:[20,55,0,20],aR:[15,50,0,20],lL:[6,4,0,22,-8],lR:[55,0,0,30,22]},
 kick:{pel:[.93,0,-10,0],sp:[14,0,0],nk:[-6,0,0],aL:[30,62,0,25],aR:[-12,52,0,20],lL:[16,4,0,26,-10],lR:[68,0,0,32,25]},
 pass:{pel:[.95,0,-6,0],sp:[0,0,0],nk:[18,0,0],aL:[15,42,0,20],aR:[10,38,0,20],lL:[4,4,0,16,-5],lR:[32,8,62,22,0]},
 cross:{pel:[.95,-10,-25,0],sp:[-10,0,-10],nk:[6,0,0],aL:[15,80,0,15],aR:[0,35,0,20],lL:[6,8,0,20,-5],lR:[70,12,10,30,20]},
 feed:{pel:[.95,0,0,0],sp:[6,0,0],nk:[-4,0,0],aL:[58,-14,0,70],aR:[58,-14,0,70],lL:[-12,4,0,12,5],lR:[22,4,0,22,-10]},
 rebHold:{pel:[.93,0,0,0],sp:[8,0,0],nk:[-6,0,0],aL:[78,10,0,30],aR:[78,10,0,30],lL:[14,8,-6,22,-8],lR:[14,8,6,22,-8]},
 kneel:{pel:[.6,0,0,0],sp:[8,0,0],nk:[-8,0,0],aL:[20,10,0,30],aR:[20,10,0,30],lL:[85,8,0,88,-2],lR:[-4,6,0,100,70]},
 lie:{pel:[.2,88,0,0],sp:[6,0,0],nk:[-6,0,-12],aL:[95,4,0,40],aR:[30,4,0,40],lL:[35,4,0,60,0],lR:[20,4,0,35,0]}
};
export const POSE_NAMES={stand:'Stehen',ready:'Grundstellung',upright:'Grundstellung aufrecht',sidestep:'Sidestep',back:'Rückwärts',sprint:'Sprint',catchMid:'Fangen halbhoch',catchW:'Fangen vor dem Kopf',high:'Fangen hoch (Sprung)',pickFront:'Aufnehmen frontal',pickSide:'Aufnehmen seitlich',collapse:'Fallen seitlich',diveMid:'Hechten halbhoch',diveHigh:'Hechten hoch',tip:'Ablenken / Übergreifen',punch:'Fausten',block:'Blockstellung',kblock:'K-Block',spread:'Spreizblock / Stern',smother:'Abtauchen an die Füße',roll:'Ausrollen',overarm:'Abwurf über Kopf',javelin:'Schlagwurf',volley:'Abschlag Volley',dropkick:'Dropkick',kick:'Schuss',pass:'Pass Innenseite',cross:'Flanke',feed:'Anwerfen aus der Hand',rebHold:'Hand-Rebounder halten',kneel:'Knien',lie:'Liegen'};
export function applyPose(fig,P){const J=fig.userData.J;
 J.pel.position.y=P.pel[0];J.pel.rotation.set(0,0,0);J.pel.rotation.z=-(P.pel[1]||0)*D;J.pel.rotation.y=(P.pel[2]||0)*D;J.pel.rotation.x=(P.pel[3]||0)*D;
 J.spine.rotation.set(P.sp[0]*D,P.sp[1]*D,P.sp[2]*D);J.neck.rotation.set(P.nk[0]*D,P.nk[1]*D,P.nk[2]*D);
 for(const [n,sd] of [['L',-1],['R',1]]){const a=P['a'+n],l=P['l'+n];
  const sh=J['sh'+n];sh.rotation.set(0,0,0,'XZY');sh.rotation.order='ZXY';sh.rotation.z=sd*a[1]*D;sh.rotation.x=-a[0]*D;sh.rotation.y=sd*(a[2]||0)*D;
  J['el'+n].rotation.set(-a[3]*D,0,0);
  const hp=J['hip'+n];hp.rotation.order='ZXY';hp.rotation.set(-l[0]*D,sd*(l[2]||0)*D,sd*l[1]*D);
  J['kn'+n].rotation.set(l[3]*D,0,0);J['an'+n].rotation.set((l[4]||0)*D,0,0);}
 fig.position.y=0;fig.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(fig);fig.position.y=-box.min.y+(P.lift||0);fig.updateMatrixWorld(true);}
let R=null;export const FR=2.7;
export function renderer(size){if(!R){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);
 const fx=new OutlineEffect(r,{defaultThickness:.0085,defaultColor:[.05,.05,.05]});
 const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1.0));const dl=new THREE.DirectionalLight(0xffffff,1.35);dl.position.set(-2,4,3);sc.add(dl);
 const h=FR/2,cam=new THREE.OrthographicCamera(-h,h,h,-h,.1,20);const el=28*D;cam.position.set(0,1.05+Math.sin(el)*6,Math.cos(el)*6);cam.lookAt(0,1.05,0);cam.updateMatrixWorld();
 R={r,fx,sc,cam,size:0};}
 if(R.size!==size){R.r.setSize(size,size,false);R.size=size;}return R;}
function mirror(P){const sw=(a)=>a&&a.slice();const Q={...P,aL:sw(P.aR),aR:sw(P.aL),lL:sw(P.lR),lR:sw(P.lL)};
 Q.pel=[P.pel[0],-(P.pel[1]||0),-(P.pel[2]||0),P.pel[3]||0];Q.sp=[P.sp[0],-P.sp[1],-P.sp[2]];Q.nk=[P.nk[0],-P.nk[1],-P.nk[2]];return Q;}
const CACHE=new Map();let BT=null;
function ballTex(){if(BT)return BT;const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#161616';
 for(const [px,py] of [[32,64],[96,30],[96,98],[160,64],[224,30],[224,98],[0,10],[256,10],[128,0],[128,128]]){x.beginPath();for(let k=0;k<5;k++){const t=k/5*Math.PI*2-Math.PI/2;x.lineTo(px+15*Math.cos(t),py+13*Math.sin(t));}x.fill();}
 BT=new THREE.CanvasTexture(cv);BT.colorSpace=THREE.SRGBColorSpace;return BT;}
export function sprite(o){const size=o.size||256,key=[o.kind,o.color||'',o.pose,Math.round(o.angle||0),o.m?1:0,size,o.num||'',o.ball?1:0].join('|');if(CACHE.has(key))return CACHE.get(key);
 const Rr=renderer(size);const fig=buildFigure(o);let P=POSES[o.pose]||POSES[o.kind==='tw'?'ready':'stand'];if(o.m)P=mirror(P);applyPose(fig,P);
 if(o.pose==='rebHold'){const J=fig.userData.J,a=J.handL.localToWorld(new THREE.Vector3(0,-.06,0)),c=J.handR.localToWorld(new THREE.Vector3(0,-.06,0)),m=a.clone().add(c).multiplyScalar(.5);
  const q=J.spine.getWorldQuaternion(new THREE.Quaternion()),fw=new THREE.Vector3(0,0,1).applyQuaternion(q);const pl=rebPlate();pl.position.copy(m).add(fw.clone().multiplyScalar(.05));pl.quaternion.copy(q);pl.rotateX(-.25);fig.add(pl);}
 if(o.ball){const J=fig.userData.J,a=new THREE.Vector3(),c=new THREE.Vector3();a.copy(J.handL.localToWorld(new THREE.Vector3(0,-.08,0)));c.copy(J.handR.localToWorld(new THREE.Vector3(0,-.08,0)));const m=a.distanceTo(c)>.32?c.clone():a.clone().add(c).multiplyScalar(.5);
  const fw=new THREE.Vector3(0,0,1).applyQuaternion(J.spine.getWorldQuaternion(new THREE.Quaternion()));const bl=new THREE.Mesh(new THREE.SphereGeometry(.11,24,18),new THREE.MeshToonMaterial({map:ballTex(),gradientMap:GM}));
  bl.position.copy(m).add(fw.multiplyScalar(.07));fig.add(bl);}fig.rotation.y=(o.angle||0)*D;Rr.sc.add(fig);
 Rr.fx.render(Rr.sc,Rr.cam);const url=Rr.r.domElement.toDataURL('image/png');Rr.sc.remove(fig);fig.traverse(m=>{if(m.geometry)m.geometry.dispose();});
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
 else if(t==='mt')g.add(goal(1.5,.95,.8,.035));
 else if(t==='gt')g.add(goal(7.32,2.44,2.0,.06));
 return g;}
export const EQ={tb:{fr:.16,f:4.2},bh:{fr:1.0,f:2.9},kl:{fr:4.6,f:2.0},stt:{fr:2.4,f:2.1},pb:{fr:1.3,f:2.4},sd:{fr:2.1,f:2.1},mh:{fr:.32,f:3.4},pl:{fr:.3,f:3.4},hr:{fr:.9,f:2.9},ba:{fr:.42,f:3.1},mb:{fr:.5,f:2.9},hu:{fr:.6,f:2.9},st:{fr:2.1,f:2.1},hd:{fr:1.05,f:2.5},ri:{fr:.95,f:2.7},du:{fr:2.1,f:2.1},rb:{fr:1.8,f:2.0},pw:{fr:3.0,f:2.0},mt:{fr:2.4,f:2.0},gt:{fr:9.2,f:1.97}};
export function equipSprite(o){const size=o.size||256,key=['eq',o.t,Math.round(o.angle||0),size,o.color||''].join('|');if(CACHE.has(key))return CACHE.get(key);
 const Rr=renderer(size),E=EQ[o.t]||{fr:2},h=E.fr/2,cam=new THREE.OrthographicCamera(-h,h,h,-h,.1,60),el=28*D,cy=E.fr*.32;cam.position.set(0,cy+Math.sin(el)*20,Math.cos(el)*20);cam.lookAt(0,cy,0);cam.updateMatrixWorld();
 const g=buildEquip(o.t,o);g.rotation.y=(o.angle||0)*D;Rr.sc.add(g);Rr.fx.render(Rr.sc,cam);const url=Rr.r.domElement.toDataURL('image/png');Rr.sc.remove(g);g.traverse(m=>{if(m.geometry)m.geometry.dispose();});
 const v=new THREE.Vector3(0,0,0).project(cam);const res={url,fx:(v.x+1)/2,fy:(1-v.y)/2,fr:E.fr,f:E.f};CACHE.set(key,res);return res;}
