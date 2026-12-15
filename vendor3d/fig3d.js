import * as THREE from './three.module.min.js';
import {OutlineEffect} from './OutlineEffect.js';
const D=Math.PI/180;
function gradMap(){const d=new Uint8Array([150,150,150,255,210,210,210,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;}
const GM=gradMap();
const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:GM});
function limb(r1,r2,len,m,bul){const g=new THREE.Group();bul=bul||0;const pts=[];
 for(let i=0;i<=10;i++){const t=i/10;const r=r1+(r2-r1)*t+bul*Math.sin(Math.PI*Math.min(1,t*1.35))*(1-t*.4);pts.push(new THREE.Vector2(Math.max(.001,r),-len*t));}
 const cy=new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(),20),m);g.add(cy);
 const s1=new THREE.Mesh(new THREE.SphereGeometry(r1*.98,18,12),m);g.add(s1);const s2=new THREE.Mesh(new THREE.SphereGeometry(r2*.98,18,12),m);s2.position.y=-len;g.add(s2);return g;}
export function buildFigure(o){
 const tw=o.kind==='tw',tr=o.kind==='tr';
 const C={jer:o.color||(tw?'#f6d40c':'#e3392d'),pants:tr?(o.color||'#1f7a3a'):tw?'#1d1d1d':'#f2f2f2',sock:tr?(o.color||'#1f7a3a'):tw?'#1d1d1d':(o.color||'#e3392d'),skin:'#e8b48e',hair:'#2b1e15',shoe:'#151515',glove:'#f4f4f4'};
 if(tr){C.jer=o.color||'#1f7a3a';}
 const M={};for(const k in C)M[k]=mat(C[k]);
 const root=new THREE.Group(),pel=new THREE.Group();root.add(pel);pel.position.y=.95;
 // Becken/Hose
 const hipM=new THREE.Mesh(new THREE.SphereGeometry(.15,20,14),M.pants);hipM.scale.set(1.08,.75,.78);hipM.position.y=.0;pel.add(hipM);
 const spine=new THREE.Group();spine.position.y=.04;pel.add(spine);
 const prof=[[.14,-.02],[.142,.06],[.145,.16],[.162,.28],[.18,.38],[.19,.44],[.175,.5],[.12,.545],[.05,.565]].map(([r,y])=>new THREE.Vector2(r,y));
 const torso=new THREE.Mesh(new THREE.LatheGeometry(prof,28),M.jer);torso.scale.z=.64;spine.add(torso);
 const neck=new THREE.Group();neck.position.y=.54;spine.add(neck);
 const nk=limb(.045,.045,.06,M.skin);nk.rotation.x=Math.PI;neck.add(nk);
 const head=new THREE.Group();head.position.y=.13;neck.add(head);
 const hm=new THREE.Mesh(new THREE.SphereGeometry(.1,24,18),M.skin);hm.scale.set(.95,1.15,1.02);head.add(hm);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.106,24,18,0,Math.PI*2,0,Math.PI*.55),M.hair);hair.scale.set(.97,1.12,1.04);hair.rotation.x=-.35;hair.position.set(0,.012,-.008);head.add(hair);
 const eyeM=mat('#2a1d14');for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),eyeM);e.position.set(sx*.035,.015,.098);head.add(e);}
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),M.skin);nose.position.set(0,-.01,.105);nose.scale.set(.8,1,1);head.add(nose);
 for(const sx of[-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),M.skin);ear.scale.set(.5,1,.8);ear.position.set(sx*.095,0,0);head.add(ear);}
 const J={root,pel,spine,neck,head};
 for(const [sd,n] of [[-1,'L'],[1,'R']]){
  // Arm
  const sh=new THREE.Group();sh.position.set(sd*.19,.47,0);spine.add(sh);
  const ua=limb(.052,.04,.29,M.jer,.008);const dl=new THREE.Mesh(new THREE.SphereGeometry(.068,18,12),M.jer);dl.scale.set(1,.9,1);dl.position.y=-.01;sh.add(dl);sh.add(ua);
  const el=new THREE.Group();el.position.y=-.29;sh.add(el);
  const fa=limb(.04,.031,.26,(tw||tr)?M.jer:M.skin,.008);el.add(fa);
  const hand=new THREE.Group();hand.position.y=-.27;el.add(hand);
  if(tw){const g=new THREE.Mesh(new THREE.SphereGeometry(.058,16,12),M.glove);g.scale.set(.75,1.35,1.05);g.position.y=-.04;hand.add(g);const cuff=limb(.045,.045,.03,M.glove);hand.add(cuff);}
  else{const h=new THREE.Mesh(new THREE.SphereGeometry(.038,12,10),M.skin);h.scale.set(.8,1.3,1);h.position.y=-.025;hand.add(h);}
  // Bein
  const hip=new THREE.Group();hip.position.set(sd*.085,-.04,0);pel.add(hip);
  if(tw||tr){hip.add(limb(.078,.052,.44,M.pants,.01));}
  else{const th=new THREE.Group();th.add(limb(.084,.074,.19,M.pants));const sk=limb(.066,.052,.25,M.skin,.006);sk.position.y=-.2;th.add(sk);hip.add(th);}
  const kn=new THREE.Group();kn.position.y=-.44;hip.add(kn);
  kn.add(limb(.05,.034,.43,M.sock,.016));
  const an=new THREE.Group();an.position.y=-.43;kn.add(an);
  const sho=new THREE.Mesh(new THREE.CapsuleGeometry(.042,.15,6,12),M.shoe);sho.rotation.x=Math.PI/2;sho.position.set(0,-.035,.06);sho.scale.set(1.05,1,.8);an.add(sho);
  Object.assign(J,{['sh'+n]:sh,['el'+n]:el,['hand'+n]:hand,['hip'+n]:hip,['kn'+n]:kn,['an'+n]:an});
 }
 root.userData.J=J;return root;}
// Haltungen: Winkel in Grad. arm:[Beugung nach vorn, Abspreizen, Drehung, Ellbogen], leg:[Beugung nach vorn, Abspreizen, Drehung, Knie, Fuß]
export const POSES={
 stand:{pel:[.95,0,0,0],sp:[0,0,0],nk:[0,0,0],aL:[4,7,0,12],aR:[4,7,0,12],lL:[2,3,0,3,0],lR:[2,3,0,3,0]},
 ready:{pel:[.86,0,0,0],sp:[14,0,0],nk:[-12,0,0],aL:[38,24,0,70],aR:[38,24,0,70],lL:[30,10,-8,55,-25],lR:[30,10,8,55,-25]},
 upright:{pel:[.91,0,0,0],sp:[6,0,0],nk:[-4,0,0],aL:[28,20,0,55],aR:[28,20,0,55],lL:[14,8,-6,24,-10],lR:[14,8,6,24,-10]},
 sidestep:{pel:[.86,0,0,0],sp:[12,0,0],nk:[-10,0,0],aL:[38,26,0,70],aR:[38,26,0,70],lL:[22,24,-6,42,-18],lR:[28,3,4,52,-22]},
 back:{pel:[.88,0,0,0],sp:[14,0,0],nk:[-12,0,0],aL:[38,24,0,70],aR:[38,24,0,70],lL:[-22,5,0,35,5],lR:[38,5,0,62,-22]},
 sprint:{pel:[.93,0,0,0],sp:[16,0,0],nk:[-12,0,0],aL:[55,10,0,90],aR:[-40,10,0,85],lL:[-25,4,0,70,0],lR:[60,4,0,55,-10]},
 catchMid:{pel:[.88,0,0,0],sp:[24,0,0],nk:[-4,0,0],aL:[42,4,0,100],aR:[42,4,0,100],lL:[18,6,-5,30,-12],lR:[18,6,5,30,-12]},
 catchW:{pel:[.9,0,0,0],sp:[0,0,0],nk:[-12,0,0],aL:[118,8,0,48],aR:[118,8,0,48],lL:[12,6,-5,22,-8],lR:[12,6,5,22,-8]},
 high:{pel:[.95,0,0,0],sp:[-6,0,0],nk:[-28,0,0],aL:[168,10,0,18],aR:[168,10,0,18],lL:[78,6,0,100,-25],lR:[4,4,0,22,-15],lift:.42},
 pickFront:{pel:[.84,0,0,0],sp:[72,0,0],nk:[-48,0,0],aL:[42,4,0,10],aR:[42,4,0,10],lL:[10,3,0,16,-5],lR:[10,3,0,16,-5]},
 pickSide:{pel:[.55,0,20,0],sp:[38,0,0],nk:[-25,0,0],aL:[62,4,0,15],aR:[62,4,0,15],lL:[82,14,-10,85,-15],lR:[-5,6,40,105,55]},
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
 volley:{pel:[.95,0,-10,0],sp:[-16,0,0],nk:[10,0,0],aL:[25,60,0,20],aR:[10,55,0,20],lL:[4,4,0,16,-5],lR:[88,0,0,12,28]},
 dropkick:{pel:[.95,0,-6,0],sp:[-6,0,0],nk:[16,0,0],aL:[20,55,0,20],aR:[15,50,0,20],lL:[6,4,0,22,-8],lR:[55,0,0,30,22]},
 kick:{pel:[.95,0,-10,0],sp:[-12,0,0],nk:[8,0,0],aL:[20,65,0,20],aR:[10,55,0,20],lL:[5,4,0,18,-5],lR:[75,0,0,25,20]},
 pass:{pel:[.95,0,-6,0],sp:[0,0,0],nk:[18,0,0],aL:[15,42,0,20],aR:[10,38,0,20],lL:[4,4,0,16,-5],lR:[32,8,62,22,0]},
 cross:{pel:[.95,-10,-25,0],sp:[-10,0,-10],nk:[6,0,0],aL:[15,80,0,15],aR:[0,35,0,20],lL:[6,8,0,20,-5],lR:[70,12,10,30,20]},
 feed:{pel:[.95,0,0,0],sp:[6,0,0],nk:[0,0,0],aL:[100,6,0,35],aR:[100,6,0,35],lL:[-12,4,0,12,5],lR:[22,4,0,22,-10]},
 kneel:{pel:[.6,0,0,0],sp:[10,0,0],nk:[-10,0,0],aL:[45,14,0,40],aR:[45,14,0,40],lL:[85,6,0,90,-10],lR:[0,6,0,95,60]},
 lie:{pel:[.2,88,0,0],sp:[0,0,0],nk:[0,0,0],aL:[10,4,0,10],aR:[10,4,0,10],lL:[4,4,0,6,0],lR:[4,4,0,6,0]}
};
export const POSE_NAMES={stand:'Stehen',ready:'Grundstellung',upright:'Grundstellung aufrecht',sidestep:'Sidestep',back:'Rückwärts',sprint:'Sprint',catchMid:'Fangen halbhoch',catchW:'Fangen vor dem Kopf',high:'Fangen hoch (Sprung)',pickFront:'Aufnehmen frontal',pickSide:'Aufnehmen seitlich',collapse:'Fallen seitlich',diveMid:'Hechten halbhoch',diveHigh:'Hechten hoch',tip:'Ablenken / Übergreifen',punch:'Fausten',block:'Blockstellung',kblock:'K-Block',spread:'Spreizblock / Stern',smother:'Abtauchen an die Füße',roll:'Ausrollen',overarm:'Abwurf über Kopf',javelin:'Schlagwurf',volley:'Abschlag Volley',dropkick:'Dropkick',kick:'Schuss',pass:'Pass Innenseite',cross:'Flanke',feed:'Anwerfen aus der Hand',kneel:'Knien',lie:'Liegen'};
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
 const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,.8));const dl=new THREE.DirectionalLight(0xffffff,1.25);dl.position.set(-2,4,3);sc.add(dl);
 const h=FR/2,cam=new THREE.OrthographicCamera(-h,h,h,-h,.1,20);const el=28*D;cam.position.set(0,1.05+Math.sin(el)*6,Math.cos(el)*6);cam.lookAt(0,1.05,0);cam.updateMatrixWorld();
 R={r,fx,sc,cam,size:0};}
 if(R.size!==size){R.r.setSize(size,size,false);R.size=size;}return R;}
function mirror(P){const sw=(a)=>a&&a.slice();const Q={...P,aL:sw(P.aR),aR:sw(P.aL),lL:sw(P.lR),lR:sw(P.lL)};
 Q.pel=[P.pel[0],-(P.pel[1]||0),-(P.pel[2]||0),P.pel[3]||0];Q.sp=[P.sp[0],-P.sp[1],-P.sp[2]];Q.nk=[P.nk[0],-P.nk[1],-P.nk[2]];return Q;}
const CACHE=new Map();
export function sprite(o){const size=o.size||256,key=[o.kind,o.color||'',o.pose,Math.round(o.angle||0),o.m?1:0,size].join('|');if(CACHE.has(key))return CACHE.get(key);
 const Rr=renderer(size);const fig=buildFigure(o);let P=POSES[o.pose]||POSES[o.kind==='tw'?'ready':'stand'];if(o.m)P=mirror(P);applyPose(fig,P);fig.rotation.y=(o.angle||0)*D;Rr.sc.add(fig);
 Rr.fx.render(Rr.sc,Rr.cam);const url=Rr.r.domElement.toDataURL('image/png');Rr.sc.remove(fig);fig.traverse(m=>{if(m.geometry)m.geometry.dispose();});
 const v=new THREE.Vector3(0,0,0).project(Rr.cam);const res={url,fx:(v.x+1)/2,fy:(1-v.y)/2};if(CACHE.size>600)CACHE.clear();CACHE.set(key,res);return res;}
