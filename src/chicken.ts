import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// A hen built from separate parts (body, neck hackles, head, comb, wattles, wings, tail fan,
// thigh fluff, scaled legs and toes) so each part can move on its own. Head faces local -X.
let seed=91;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function canvas(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat:[number,number]=[1,1]){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=8;return t}
function feathers(g:CanvasRenderingContext2D,size:number,fw:number,fh:number,hue:[number,number],light:[number,number],sparse=0){
 if(!sparse){g.fillStyle=`hsl(${hue[0]},55%,${light[0]}%)`;g.fillRect(0,0,size,size)}
 for(let row=-1;row*fh*.62<size+fh;row++)for(let col=-1;col*fw<size+fw;col++){if(sparse&&r()<sparse)continue;const x=col*fw+(row%2?fw/2:0)+(r()-.5)*fw*.25,y=row*fh*.62;const L=light[0]+r()*(light[1]-light[0]),H=hue[0]+r()*(hue[1]-hue[0]);
  const grad=g.createLinearGradient(x,y,x,y+fh);grad.addColorStop(0,`hsl(${H},50%,${L*.75}%)`);grad.addColorStop(.75,`hsl(${H+4},62%,${L}%)`);grad.addColorStop(1,`hsl(${H-6},45%,${L*.55}%)`);g.fillStyle=grad;
  g.beginPath();g.moveTo(x-fw*.55,y);g.bezierCurveTo(x-fw*.6,y+fh*.8,x-fw*.2,y+fh,x,y+fh);g.bezierCurveTo(x+fw*.2,y+fh,x+fw*.6,y+fh*.8,x+fw*.55,y);g.closePath();g.fill();
  g.strokeStyle='rgba(35,16,6,.16)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(255,226,170,.28)';g.lineWidth=1;g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y+fh*.92);g.stroke();
  g.strokeStyle='rgba(60,28,10,.1)';for(let k=0;k<5;k++){g.beginPath();g.moveTo(x,y+fh*(.25+k*.14));g.lineTo(x-fw*.35,y+fh*(.2+k*.14));g.moveTo(x,y+fh*(.25+k*.14));g.lineTo(x+fw*.35,y+fh*(.2+k*.14));g.stroke()}}
}
function hackles(g:CanvasRenderingContext2D,w:number,h:number){g.fillStyle='#8e5326';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=r()*w,y=r()*h,l=14+r()*22,H=26+r()*12,L=30+r()*30;g.strokeStyle=`hsl(${H},60%,${L}%)`;g.lineWidth=2+r()*2.5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.2,y+l*.5,x+(r()-.5)*4,y+l);g.stroke()}}
export function hen(){
 const root=new T.Group(),model=new T.Group();model.scale.setScalar(1.5);root.add(model);
 const bodyTex=canvas(256,256,g=>{feathers(g,256,17,33,[21,32],[36,52]);},[2,1.4]);
 const wingTex=canvas(256,256,g=>{g.save();g.translate(256,0);g.rotate(Math.PI/2);feathers(g,256,16,64,[18,29],[28,43]);g.restore()},[1.4,1.2]);const neckTex=canvas(256,256,g=>hackles(g,256,256),[2,1.4]);
 const tailTex=canvas(64,256,g=>{const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2e1c10');gr.addColorStop(.4,'#5e3618');gr.addColorStop(1,'#a8642c');g.fillStyle=gr;g.fillRect(0,0,64,256);g.strokeStyle='rgba(240,210,160,.35)';g.lineWidth=2;g.beginPath();g.moveTo(32,0);g.lineTo(32,256);g.stroke();for(let i=0;i<60;i++){g.strokeStyle=`rgba(20,10,4,${.1+r()*.2})`;g.beginPath();const y=r()*256;g.moveTo(32,y);g.lineTo(r()<.5?0:64,y-10);g.stroke()}});
 const legTex=canvas(64,128,g=>{g.fillStyle='#e6bb4e';g.fillRect(0,0,64,128);for(let y=0;y<128;y+=7){for(let x=(y/7)%2*8;x<64;x+=16){g.strokeStyle='rgba(120,80,30,.55)';g.lineWidth=1.2;g.beginPath();g.ellipse(x,y,8,4,0,0,Math.PI);g.stroke()}}},[1,3]);
 const mat=(map:T.Texture,o:T.MeshStandardMaterialParameters={})=>new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.5,roughness:.86,metalness:0,...o});
 const bodyMat=mat(bodyTex,{bumpScale:.009}),wingMat=mat(wingTex,{bumpScale:.009}),neckMat=mat(neckTex,{bumpScale:.004}),tailMat=mat(tailTex,{side:T.DoubleSide,roughness:.68,bumpScale:.009}),legMat=mat(legTex,{roughness:.65,bumpScale:.004});
 const flesh=new T.MeshPhongMaterial({color:'#c32d24',shininess:35,specular:0x442222}),beakMat=new T.MeshPhongMaterial({color:'#d4a85c',shininess:60,specular:0x555544}),eyeMat=new T.MeshPhongMaterial({color:'#d88a1c',shininess:120,specular:0xffffff}),pupil=new T.MeshPhongMaterial({color:'#0b0705',shininess:140,specular:0xffffff}),claw=new T.MeshPhongMaterial({color:'#6b5a40',shininess:40});
 const mesh=(g:T.BufferGeometry,m:T.Material,p:[number,number,number],s:[number,number,number]=[1,1,1],rot:[number,number,number]=[0,0,0],parent:T.Object3D=body)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.rotation.set(...rot);parent.add(o);return o};
 const body=new T.Group();body.position.y=.44;model.add(body);const sphere=new T.SphereGeometry(1,18,14);
 // Torso: poles along the length so feather rows run head-to-tail; the back rises toward the tail and the breast is deep.
 const torso=sphere.clone();torso.rotateZ(Math.PI/2);{const p=torso.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const tx=x;let sy=.27*(1+(tx<0&&y<0?.2*-tx:0)),sx=.4,sz=.245*(1-.25*Math.max(0,tx)**2);y=y*sy+.13*Math.max(0,tx)**2+(y>0?-.03*y:0);p.setXYZ(i,x*sx,y,z*sz)}torso.computeVertexNormals()}
 mesh(torso,bodyMat,[.02,.2,0]);
 mesh(sphere,bodyMat,[.06,.02,0],[.22,.11,.15]);for(const side of [-1,1])mesh(sphere,bodyMat,[.04,.0,side*.09],[.12,.13,.075]);
 // Neck with flared hackle feathers.
 const neck=new T.Group();neck.position.set(-.26,.27,0);body.add(neck);const curve=new T.QuadraticBezierCurve3(new T.Vector3(0,-.04,0),new T.Vector3(-.09,.12,0),new T.Vector3(-.06,.25,0));const tube=new T.TubeGeometry(curve,14,1,18,false);{const p=tube.attributes.position;for(let i=0;i<=14;i++){const t=i/14,c=curve.getPointAt(t),rad=T.MathUtils.lerp(.16,.08,Math.pow(t,.7));for(let j=0;j<=18;j++){const k=i*19+j,v=new T.Vector3(p.getX(k),p.getY(k),p.getZ(k)).sub(c).multiplyScalar(rad);v.z*=.85;p.setXYZ(k,c.x+v.x,c.y+v.y,c.z+v.z)}}tube.computeVertexNormals()}
 mesh(tube,neckMat,[0,0,0],[1,1,1],[0,0,0],neck);
 const head=new T.Group();head.position.set(-.075,.28,0);neck.add(head);
 mesh(sphere,neckMat,[0,0,0],[.088,.074,.064],[0,0,.15],head);mesh(sphere,flesh,[-.045,-.005,0],[.05,.04,.058],[0,0,0],head);
 for(const side of [-1,1]){mesh(sphere,eyeMat,[-.045,.01,side*.056],[.017,.017,.012],[0,0,0],head);mesh(sphere,pupil,[-.047,.011,side*.066],[.009,.009,.005],[0,0,0],head);mesh(sphere,flesh,[-.075,-.055,side*.014],[.022,.036,.011],[0,0,.2],head);mesh(sphere,flesh,[.022,-.03,side*.05],[.011,.014,.005],[0,0,0],head)}
 const beak=new T.ConeGeometry(.024,.075,10);beak.translate(0,.0375,0);mesh(beak,beakMat,[-.08,.005,0],[1,1,.8],[0,0,Math.PI/2+.42],head);const lower=new T.ConeGeometry(.015,.05,8);lower.translate(0,.025,0);mesh(lower,beakMat,[-.08,-.012,0],[1,1,.8],[0,0,Math.PI/2+.75],head);
 for(let i=0;i<6;i++){const t=i/5,size=.55+Math.sin(t*Math.PI)*.6;mesh(sphere,flesh,[-.065+t*.1,.07+Math.sin(t*Math.PI)*.022,0],[.017*size,.03*size,.009],[0,0,-.3+t*.6],head)}
 // Wings pivot at the shoulder so they can open and flap.
 const wings:T.Group[]=[];const wingGeo=sphere.clone();wingGeo.rotateZ(Math.PI/2);for(const side of [-1,1]){const w=new T.Group();w.position.set(-.15,.28,side*.19);body.add(w);mesh(wingGeo,wingMat,[.19,-.07,0],[.28,.14,.05],[side*.06,0,-.22],w);for(let k=0;k<6;k++)mesh(wingGeo,tailMat,[.36+k*.012,-.11+k*.022,side*.01],[.16,.03,.012],[0,0,-.32-k*.05],w);wings.push(w)}
 // Tail: a raised fan of long dark feathers with shorter coverts in front.
 const tail=new T.Group();tail.position.set(.35,.3,0);tail.rotation.z=-.6;body.add(tail);const blade=sphere.clone();blade.translate(0,1,0);
 for(let i=0;i<11;i++){const a=(i/10-.5)*1.25;const f=new T.Group();f.rotation.x=a;tail.add(f);mesh(blade,tailMat,[0,0,0],[.042,.17+.04*Math.cos(a*2),.008],[0,0,-.18-.12*Math.abs(a)],f)}
 for(let i=0;i<8;i++){const a=(i/7-.5)*1.1;const f=new T.Group();f.rotation.x=a;f.position.x=-.05;tail.add(f);mesh(blade,bodyMat,[0,0,0],[.05,.11,.02],[0,0,-.5],f)}
 // Legs live outside the body group so the feet stay planted while the body bobs.
 const legs:{hip:T.Group,toes:T.Group}[]=[];
 for(const side of [-1,1]){const hip=new T.Group();hip.position.set(.04,.44,side*.075);model.add(hip);const shank=new T.CylinderGeometry(.021,.026,.3,10);shank.translate(0,-.15,0);mesh(shank,legMat,[-.005,-.12,0],[1,1,1],[0,0,-.06],hip);mesh(sphere,legMat,[-.003,-.12,0],[.023,.023,.023],[0,0,0],hip);
  const toes=new T.Group();toes.position.set(-.025,-.425,0);hip.add(toes);for(const a of [-.5,0,.5,Math.PI]){const len=a===Math.PI?.045:a===0?.11:.09;const toe=new T.Group();toe.rotation.y=a;toes.add(toe);for(let k=0;k<2;k++){const seg=new T.CylinderGeometry(.008-k*.002,.01-k*.002,len/2,7);seg.rotateZ(Math.PI/2);mesh(seg,legMat,[-len/4-k*len/2,-.002-k*.002,0],[1,1,1],[0,0,k*.06],toe)}const c=new T.ConeGeometry(.005,.022,6);mesh(c,claw,[-len-.008,-.006,0],[1,1,1],[0,0,Math.PI/2+.4],toe)}
  legs.push({hip,toes})}
 // Batch rigid parts within each animated joint (not across joints). In particular the
 // toes, tail feathers and comb no longer need a separate draw call per small piece.
 root.updateMatrixWorld(true);const joints=new Set<T.Object3D>([body,neck,head,tail,...wings,...legs.flatMap(l=>[l.hip,l.toes])]),old=new Set<T.BufferGeometry>();
 for(const joint of joints){const batches=new Map<T.Material,T.Mesh[]>(),inverse=joint.matrixWorld.clone().invert();const visit=(o:T.Object3D)=>{if(joints.has(o))return;if(o instanceof T.Mesh){const bunch=batches.get(o.material)??[];bunch.push(o);batches.set(o.material,bunch)}else o.children.forEach(visit)};joint.children.forEach(visit);for(const [mat,nodes] of batches){const pieces=nodes.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));old.add(o.geometry);o.removeFromParent();return g});const geom=pieces.length===1?pieces[0]:mergeGeometries(pieces);const m=new T.Mesh(geom,mat);m.castShadow=true;joint.add(m);if(pieces.length>1)pieces.forEach(p=>p.dispose())}}old.forEach(g=>g.dispose());
 let step=0,lookAt=0,lookYaw=0,lookPitch=0,peck=0,peckAt=4,turnAt=1.5,flap=0;
 return {root,peckNow(){peck=1},update(dt:number,t:number,moving:boolean,running:boolean,speed:number,air=false,sit=0){
  const amp=running?.95:.62,stride=2*.44*1.5*Math.sin(amp);if(moving)step+=dt*speed/stride*Math.PI*2*.5;
  const cyc=moving?1:0;legs.forEach((l,i)=>{const ph=step+i*Math.PI,swing=Math.sin(ph),lift=Math.max(0,Math.cos(ph));l.hip.rotation.z=cyc*swing*amp*.6;l.hip.position.y=.44-sit*.2+cyc*lift*(running?.07:.04)+(air?.06:0);l.toes.rotation.z=cyc*lift*.7+(air?.6:0);if(air)l.hip.rotation.z=-.5;l.toes.rotation.x=0});
  const foot=(step/Math.PI)%1;const thrust=moving?(foot<.7?foot/.7:1-(foot-.7)/.3)*.05-.025:0;
  body.position.y=.44-sit*.22+(moving?Math.abs(Math.sin(step))*(running?.05:.025):Math.sin(t*3)*.004);body.rotation.x=moving?Math.sin(step)*(running?.05:.07):0;
  if(!moving&&t>peckAt){peck=1;peckAt=t+4+Math.random()*5}if(peck>0)peck=Math.max(0,peck-dt*1.6);const pk=Math.sin(Math.min(1,1-peck)*Math.PI)*(peck>0?1:0);
  body.rotation.z=T.MathUtils.lerp(body.rotation.z,(running?.18:moving?.06:0)+pk*.35,1-Math.exp(-dt*8));
  if(t>turnAt){lookYaw=moving?(Math.random()-.5)*.3:(Math.random()-.5)*1.3;lookPitch=(Math.random()-.4)*.4;turnAt=t+.6+Math.random()*1.8}lookAt=Math.min(1,lookAt+dt*14);
  neck.position.x=-.26+thrust;neck.rotation.z=T.MathUtils.lerp(neck.rotation.z,pk*1.0+(running?.25:0),1-Math.exp(-dt*12));
  head.rotation.y=T.MathUtils.lerp(head.rotation.y,lookYaw,1-Math.exp(-dt*22));head.rotation.z=T.MathUtils.lerp(head.rotation.z,lookPitch*(1-pk)+pk*.5,1-Math.exp(-dt*18));
  flap=T.MathUtils.lerp(flap,running||air?1:0,1-Math.exp(-dt*6));wings.forEach((w,i)=>{const side=i?1:-1;w.rotation.x=side*-(flap*(.35+.45*Math.abs(Math.sin(t*16))));w.rotation.z=flap*.15});
  tail.rotation.x=moving?Math.sin(step)*.07:Math.sin(t*1.3)*.03;tail.rotation.z=-.6+(running?.25:0);
 }};
}
