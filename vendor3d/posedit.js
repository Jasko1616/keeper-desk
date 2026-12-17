import * as THREE from './three.module.min.js';
import {OutlineEffect} from './OutlineEffect.js';
import {buildFigure,applyPose,mirror} from './fig3d.js';
const D=Math.PI/180;
const LEN={pel:4,sp:3,nk:3,aL:8,aR:8,lL:8,lR:8};
// L = rechte Körperseite, R = linke Körperseite (Figur schaut nach +z)
function bake(P,P0,kind,straight){const f=buildFigure({kind:kind||'tw'});const Q=JSON.parse(JSON.stringify(P0));if(straight){delete Q.wb;delete Q.hf;}applyPose(f,Q);const J=f.userData.J;
 for(const [n,sd] of [['L',-1],['R',1]]){if(straight&&straight!==n&&straight!==true)continue;const e=new THREE.Euler().setFromQuaternion(J['hand'+n].quaternion,'XYZ');const a=P['a'+n];
  a[4]=Math.round(e.x/D);a[7]=Math.round(-e.y/D/sd);a[5]=Math.round(e.z/D/sd);}
 f.traverse(m=>{if(m.geometry)m.geometry.dispose();});delete P.hf;P.wb=1;return P;}
export function normPose(P0,kind){
 const P=JSON.parse(JSON.stringify(P0));
 for(const k in LEN){P[k]=Array.isArray(P[k])?P[k].slice():[];while(P[k].length<LEN[k])P[k].push(0);if(k==='pel'&&!P0.pel)P.pel[0]=.9;}
 if(P.wb===1&&!P.hf)return P;
 return bake(P,P0,kind);}
const GROUPS=[
 {id:'koerper',n:'Becken / Körper',s:[['Becken kippen (vor/zurück)','pel',3,-90,90],['Becken seitlich neigen','pel',1,-90,90],['Becken drehen','pel',2,-90,90],['Höhe in der Luft','lift',null,0,1.4,.02]]},
 {id:'ruecken',n:'Rücken',s:[['Rücken beugen (vor/zurück)','sp',0,-45,90],['Rücken drehen','sp',1,-60,60],['Rücken seitlich neigen','sp',2,-45,45]]},
 {id:'kopf',n:'Kopf',s:[['Kopf nicken','nk',0,-60,70],['Kopf drehen','nk',1,-80,80],['Kopf neigen','nk',2,-45,45]]},
 {id:'armR',n:'Linker Arm',side:'R',s:[['Schulter vor / zurück','aR',0,-90,190],['Arm abspreizen','aR',1,-30,180],['Arm drehen','aR',2,-90,90],['Ellbogen beugen','aR',3,0,150]]},
 {id:'armL',n:'Rechter Arm',side:'L',s:[['Schulter vor / zurück','aL',0,-90,190],['Arm abspreizen','aL',1,-30,180],['Arm drehen','aL',2,-90,90],['Ellbogen beugen','aL',3,0,150]]},
 {id:'handR',n:'Linke Hand',side:'R',hand:1,s:[['Handgelenk vor / zurück knicken','aR',4,-180,180],['Handgelenk seitlich kippen','aR',5,-180,180],['Hand drehen (Daumen)','aR',7,-180,180],['Finger krümmen','grip',null,0,1,.05]]},
 {id:'handL',n:'Rechte Hand',side:'L',hand:1,s:[['Handgelenk vor / zurück knicken','aL',4,-180,180],['Handgelenk seitlich kippen','aL',5,-180,180],['Hand drehen (Daumen)','aL',7,-180,180],['Finger krümmen','grip',null,0,1,.05]]},
 {id:'beinR',n:'Linkes Bein',side:'R',s:[['Hüfte vor / zurück','lR',0,-60,130],['Bein abspreizen','lR',1,-30,90],['Knie / Fuß nach außen drehen','lR',2,-60,90],['Knie beugen','lR',3,0,150],['Fußspitze heben / senken','lR',4,-60,60],['Fuß nach außen / innen drehen','lR',6,-60,60],['Knie nach innen / außen (X-/O-Beine)','lR',7,-30,30],['Ganzes Bein drehen','lR',5,-60,60]]},
 {id:'beinL',n:'Rechtes Bein',side:'L',s:[['Hüfte vor / zurück','lL',0,-60,130],['Bein abspreizen','lL',1,-30,90],['Knie / Fuß nach außen drehen','lL',2,-60,90],['Knie beugen','lL',3,0,150],['Fußspitze heben / senken','lL',4,-60,60],['Fuß nach außen / innen drehen','lL',6,-60,60],['Knie nach innen / außen (X-/O-Beine)','lL',7,-30,30],['Ganzes Bein drehen','lL',5,-60,60]]},
];
const HANDLES=[['head','kopf','Kopf'],['chest','ruecken','Rücken'],['pel','koerper','Becken'],
 ['elL','armL'],['handL','handL'],['elR','armR'],['handR','handR'],['knL','beinL'],['anL','beinL'],['knR','beinR'],['anR','beinR']];
const IK={handL:['aL',[0,1,2,3]],elL:['aL',[0,1,2]],handR:['aR',[0,1,2,3]],elR:['aR',[0,1,2]],anL:['lL',[0,1,2,3]],knL:['lL',[0,1,2]],anR:['lR',[0,1,2,3]],knR:['lR',[0,1,2]],head:['nk',[0,1,2]],chest:['sp',[0,1,2]]};
const LIM={aL:{3:[0,150]},aR:{3:[0,150]},lL:{3:[0,150]},lR:{3:[0,150]},sp:{0:[-45,90],1:[-60,60],2:[-45,45]},nk:{0:[-60,70],1:[-80,80],2:[-45,45]}};

export function createEditor(host,opt){
 opt=opt||{};const kind=opt.kind||'tw';let P=normPose(opt.pose,kind);const hist=[];
 host.innerHTML='';host.style.cssText+=';display:flex;gap:14px;min-height:0;height:100%';
 const left=document.createElement('div');left.style.cssText='position:relative;flex:1 1 auto;min-width:0;background:#5c9e4c;border-radius:14px;overflow:hidden;touch-action:none;user-select:none';
 const right=document.createElement('div');right.style.cssText='flex:0 0 300px;overflow:auto;font-size:13px';
 host.append(left,right);
 const cv=document.createElement('canvas');cv.style.cssText='display:block;width:100%;height:100%';left.appendChild(cv);
 const ov=document.createElement('div');ov.style.cssText='position:absolute;inset:0;pointer-events:none';left.appendChild(ov);
 const tip=document.createElement('div');tip.style.cssText='position:absolute;left:10px;bottom:8px;color:#fff;font-size:12px;opacity:.9;text-shadow:0 1px 2px #0006;pointer-events:none';
 tip.textContent='Punkte ziehen = Gelenk bewegen · freie Fläche ziehen = Figur drehen';left.appendChild(tip);
 const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 const fx=new OutlineEffect(r,{defaultThickness:.0055,defaultColor:[.05,.05,.05]});
 const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1.0));const dl=new THREE.DirectionalLight(0xffffff,1.35);dl.position.set(-2,4,3);sc.add(dl);
 const gnd=new THREE.Mesh(new THREE.CircleGeometry(.75,48),new THREE.MeshBasicMaterial({color:0x4f8f42}));gnd.rotation.x=-Math.PI/2;gnd.position.y=.001;gnd.material.userData.outlineParameters={visible:false};sc.add(gnd);
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,30);
 const fig=buildFigure({kind,color:opt.color||undefined,pants:opt.pants||undefined,sock:opt.sock||undefined});sc.add(fig);let yaw=(opt.angle||0);const H=2.7;
 function size(){const w=left.clientWidth||600,h=left.clientHeight||500;r.setSize(w,h,false);const a=w/h,hh=H/2;cam.left=-hh*a;cam.right=hh*a;cam.top=hh;cam.bottom=-hh;
  const el=16*D;cam.position.set(0,1.05+Math.sin(el)*8,Math.cos(el)*8);cam.lookAt(0,1.05,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
 function full(){applyPose(fig,P);fig.rotation.y=yaw*D;fig.updateMatrixWorld(true);}
 const hEls={};
 for(const [j,g,t] of HANDLES){const d=document.createElement('div');const big=j==='pel'||j==='chest'||j==='head';
  d.style.cssText=`position:absolute;width:${big?18:14}px;height:${big?18:14}px;margin:-${big?9:7}px 0 0 -${big?9:7}px;border-radius:50%;background:${big?'#ffd400':'#ff7a00'};border:2px solid #fff;box-shadow:0 1px 4px #0007;pointer-events:auto;cursor:grab;touch-action:none`;
  d.title=t||GROUPS.find(x=>x.id===g).n;d.dataset.j=j;ov.appendChild(d);hEls[j]=d;}
 function jPos(j){const J=fig.userData.J;if(j==='chest')return J.neck.getWorldPosition(new THREE.Vector3());if(j==='head')return J.head.localToWorld(new THREE.Vector3(0,.03,0));
  if(j.startsWith('hand'))return J[j].localToWorld(new THREE.Vector3(0,-.07,0));if(j.startsWith('an'))return J[j].localToWorld(new THREE.Vector3(0,-.05,.06));return J[j].getWorldPosition(new THREE.Vector3());}
 function place(){const w=left.clientWidth,h=left.clientHeight;for(const j in hEls){const v=jPos(j).project(cam);hEls[j].style.left=((v.x+1)/2*w)+'px';hEls[j].style.top=((1-v.y)/2*h)+'px';hEls[j].style.outline=(sel&&GROUPS.find(g=>g.id===sel)&&HANDLES.find(x=>x[0]===j)[1]===sel)?'3px solid #ffffffaa':'none';}}
 let raf=0;function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;full();fx.render(sc,cam);place();});}
 // Panel
 let sel='koerper';
 function val(k,i){return i==null?(P[k]||0):P[k][i];}
 function setv(k,i,v){if(i==null)P[k]=v;else P[k][i]=v;}
 function panel(){const g=GROUPS.find(x=>x.id===sel);
  right.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px">${GROUPS.map(x=>`<button type="button" data-g="${x.id}" class="btn sm${x.id===sel?' pri':''}" style="padding:5px 9px;font-size:12px">${x.n}</button>`).join('')}</div>
  <div style="font-weight:700;margin:4px 0 8px">${g.n}</div>`+g.s.map(([lab,k,i,mn,mx,st],n)=>`<label style="display:block;margin:0 0 9px"><span style="display:flex;justify-content:space-between"><span>${lab}</span><b data-o="${n}">${Math.round(val(k,i)*(st&&st<1?100:1))}${st&&st<1?'%':'°'}</b></span>
   <input type="range" data-s="${n}" min="${mn}" max="${mx}" step="${st||1}" value="${val(k,i)}" style="width:100%"></label>`).join('')+
  (g.hand?`<button type="button" class="btn sm" data-str="${g.side}" style="margin:4px 0 8px">Hand gerade zum Unterarm ausrichten</button><label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-fist ${P.fist?'checked':''}> Faust (beide Hände)</label>`:'')+
  `<button type="button" data-mir class="btn sm" style="margin-top:8px">⇄ Ganze Haltung spiegeln (links ↔ rechts)</button>`;}
 right.addEventListener('pointerdown',e=>{if(e.target.matches('input[type=range]'))push();});
 right.addEventListener('input',e=>{const t=e.target;if(t.dataset.s==null)return;const g=GROUPS.find(x=>x.id===sel),[,k,i,,,st]=g.s[+t.dataset.s];setv(k,i,+t.value);
  const o=right.querySelector(`[data-o="${t.dataset.s}"]`);if(o)o.textContent=Math.round(+t.value*(st&&st<1?100:1))+(st&&st<1?'%':'°');draw();changed();});
 right.addEventListener('change',e=>{const t=e.target;if(t.dataset.fist!=null){push();P.fist=t.checked?1:0;draw();changed();}});
 right.addEventListener('click',e=>{const st=e.target.closest('[data-str]');if(st){push();bake(P,P,kind,st.dataset.str);panel();draw();changed();return;}const b=e.target.closest('[data-g]');if(b){sel=b.dataset.g;panel();draw();return;}if(e.target.closest('[data-mir]')){push();P=normPose(mirror(P),kind);panel();draw();changed();}});
 function changed(){opt.onChange&&opt.onChange(api.get());}
 function push(){hist.push(JSON.stringify(P));if(hist.length>60)hist.shift();}
 // Drag
 let drag=null;const ray=new THREE.Raycaster();
 function ndc(e){const b=left.getBoundingClientRect();return new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));}
 left.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-j]');left.setPointerCapture(e.pointerId);
  if(h){const j=h.dataset.j;const grp=HANDLES.find(x=>x[0]===j)[1];if(sel!==grp){sel=grp;panel();}push();
   const p0=jPos(j),pel=fig.userData.J.pel.getWorldPosition(new THREE.Vector3()),n=new THREE.Vector3();cam.getWorldDirection(n);
   drag={j,plane:new THREE.Plane().setFromNormalAndCoplanarPoint(n,p0),rel:p0.clone().sub(pel),moved:false};h.style.cursor='grabbing';}
  else drag={rot:true,x:e.clientX,yaw0:yaw};});
 left.addEventListener('pointermove',e=>{if(!drag)return;
  if(drag.rot){yaw=drag.yaw0+(e.clientX-drag.x)*.6;draw();return;}
  if(!IK[drag.j]){return;}
  ray.setFromCamera(ndc(e),cam);const t=new THREE.Vector3();if(!ray.ray.intersectPlane(drag.plane,t))return;
  full();const pel=fig.userData.J.pel.getWorldPosition(new THREE.Vector3());const tgt=t.sub(pel);solve(drag.j,tgt);drag.moved=true;draw();});
 const end=()=>{if(drag&&drag.moved){panel();changed();}if(drag&&drag.j&&hEls[drag.j])hEls[drag.j].style.cursor='grab';drag=null;};
 left.addEventListener('pointerup',end);left.addEventListener('pointercancel',end);
 function solve(j,tgt){const [k,idx]=IK[j];const J=fig.userData.J;
  const cost=()=>{applyPose(fig,P,true);const pel=J.pel.getWorldPosition(new THREE.Vector3());let c=jPos(j).sub(pel).distanceToSquared(tgt);for(const i of idx){const v=P[k][i];c+=1e-7*v*v;}return c;};
  let best=cost();
  for(const st of [16,8,4,2,1,.5])for(let it=0;it<6;it++){let imp=false;for(const i of idx){for(const d of [st,-st]){const o=P[k][i];let nv=o+d;const L=(LIM[k]||{})[i];if(L)nv=Math.max(L[0],Math.min(L[1],nv));if(nv===o)continue;P[k][i]=nv;const c=cost();if(c<best-1e-9){best=c;imp=true;}else P[k][i]=o;}}if(!imp)break;}
  for(const i of idx)P[k][i]=Math.round(P[k][i]*2)/2;}
 const ro=new ResizeObserver(()=>{size();draw();});ro.observe(left);
 size();panel();draw();
 const api={get(){const Q=JSON.parse(JSON.stringify(P));return Q;},set(Q){push();P=normPose(Q,kind);panel();draw();},undo(){if(!hist.length)return;P=JSON.parse(hist.pop());panel();draw();changed();},
  dispose(){ro.disconnect();cancelAnimationFrame(raf);fig.traverse(m=>{if(m.geometry)m.geometry.dispose();});r.dispose();host.innerHTML='';}};
 return api;}
