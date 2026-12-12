import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Trees are built once in local coordinates. Near trees share their woody skeleton and
// sprays of foliage; distant trees use portraits painted from the same branch structure.
export function makeTimber(seed:number, pine:boolean, leaves:T.BufferGeometry){
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z),up=v(0,1,0);
 const wood:T.BufferGeometry[]=[],sprays:T.BufferGeometry[]=[],segments:{a:T.Vector3,b:T.Vector3,r:number}[]=[],fans:{p:T.Vector3,r:number}[]=[];
 const twig=(a:T.Vector3,b:T.Vector3,r:number,tip:number)=>{
  const d=b.clone().sub(a),g=new T.CylinderGeometry(tip,r,d.length(),r>.025?9:5,1,true);g.translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(a.x,a.y,a.z);wood.push(g);segments.push({a,b,r});
 };
 const crown=(p:T.Vector3,w:number,h:number,d:number,angle:number)=>{const g=leaves.clone();g.scale(w,h,d);g.rotateY(angle);g.translate(p.x,p.y,p.z);sprays.push(g);fans.push({p,r:w});};
 const point=(p:T.Vector3,a:number,length:number,rise:number)=>v(p.x+Math.cos(a)*length,p.y+rise,p.z+Math.sin(a)*length);
 const foot=v(0,-.025,0),fork=v((rand()-.5)*.045,pine?.46:.38,(rand()-.5)*.045),upper=point(fork,rand()*6,.032,pine?.51:.37);
 twig(foot,fork,pine?.04:.057,pine?.024:.038);twig(fork,upper,pine?.024:.038,.012);
 for(let i=0;i<4;i++){const a=i*1.57+rand();twig(point(foot,a,.082,.015),v(0,.105,0),.023,.025)}
 if(pine){
  for(let j=0;j<11;j++){const f=j/11,n=7-Math.floor(f*3);for(let i=0;i<n;i++){const y=.23+f*.79+(rand()-.5)*.05,a=i*6.283/n+j*1.36+rand()*.42,L=(.31*(1-f)+.028)*(.78+rand()*.4),start=v(fork.x*y,y,fork.z*y),elbow=point(start,a,L*.58,-L*.21),tip=point(elbow,a,L*.42,-L*.07);twig(start,elbow,.010*(1-f)+.002,.004);const mid=elbow.clone().lerp(tip,.19);crown(mid,L*.85,L*.46,L*.5,-a);}}
  crown(upper,.04,.095,.04,0);
 }else{
  for(let i=0;i<8;i++){const a=i*2.399+rand()*.5,base=fork.clone().lerp(upper,i/10),l=(.12+rand()*.09)*(1-i*.06),joint=point(base,a,l,.12+rand()*.07),end=point(joint,a+.4*(rand()-.5),l*.59,.10+rand()*.09);twig(base,joint,.023-i*.0011,.011);twig(joint,end,.012,.005);
   for(const side of [-1,1]){const b=a+side*(.46+rand()*.6),tip=point(end,b,.06+rand()*.07,.035+rand()*.075);twig(end,tip,.005,.0015);const spread=.15+rand()*.055;crown(tip,spread,spread*.71,spread*.85,b)}
  }crown(upper.clone().add(v(0,.12,0)),.2,.16,.18,1);
 }
 const surface=mergeGeometries(wood),foliage=mergeGeometries(sprays);[...wood,...sprays].forEach(g=>g.dispose());
 const cv=document.createElement('canvas');cv.width=256;cv.height=320;const g=cv.getContext('2d')!;g.scale(256/192,320/256);const x=(p:T.Vector3)=>96+p.x*174,y=(p:T.Vector3)=>251-p.y*210;
 for(const {a,b,r} of segments){const w=Math.max(.32,r*159),dx=x(b)-x(a),dy=y(b)-y(a),l=Math.hypot(dx,dy)||1,rx=-dy*w/l,ry=dx*w/l;const grd=g.createLinearGradient(x(a)-rx,y(a)-ry,x(a)+rx,y(a)+ry);grd.addColorStop(0,'#433c2e');grd.addColorStop(.5,'#655a45');grd.addColorStop(1,'#a18a63');g.fillStyle=grd;g.beginPath();g.moveTo(x(a)-rx,y(a)-ry);g.lineTo(x(a)+rx,y(a)+ry);g.lineTo(x(b)+rx*.5,y(b)+ry*.5);g.lineTo(x(b)-rx*.5,y(b)-ry*.5);g.fill()}
 fans.sort((a,b)=>a.p.z-b.p.z);for(const {p,r} of fans){const w=r*165,cy=y(p);for(let i=0;i<(pine?145:250);i++){const a=rand()*6.28,rr=Math.sqrt(rand()),xx=x(p)+Math.cos(a)*rr*w,yy=cy+Math.sin(a)*rr*w*(pine?.73:.78)+(pine?rr*rr*w*.16:0),light=23+10*(1-rr)+p.y*9+15*p.z-11*Math.sin(a)+6*Math.cos(a)+rand()*15;g.fillStyle=`hsl(${pine?121+rand()*14:81+rand()*23} ${pine?22:34}% ${light}%)`;g.beginPath();if(pine){const l=w*(.12+rand()*.18),dx=Math.cos(a)*l*.7;g.moveTo(xx,yy);g.lineTo(xx+w*.045,yy+l*.25);g.lineTo(xx+dx,yy+l);g.lineTo(xx-w*.035,yy+l*.23)}else g.ellipse(xx,yy,w*(.032+rand()*.09),w*.062,a*.47,0,6.29);g.fill()}}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const portrait=new T.MeshLambertMaterial({map:tex,alphaTest:.36,side:T.DoubleSide});
 // Rotate distant portraits about the vertical, so the flat side never faces the camera.
 portrait.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`vec3 center=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float ss=length(instanceMatrix[0].xyz);vec3 toward=cameraPosition-center;vec3 right=normalize(vec3(toward.z,0.,-toward.x));vec4 mvPosition=viewMatrix*vec4(center+ss*(position.x*right+vec3(0.,position.y,0.)),1.);gl_Position=projectionMatrix*mvPosition;`)};
 const far=new T.PlaneGeometry(192/174,256/210);far.translate(0,(256/2-5)/210,0);
 return {surface,foliage,far,portrait,image:cv,dispose(){tex.dispose();portrait.dispose()}};
}
