import * as T from 'three';

// A hunter in an orange vest and cap carrying a rifle. Faces local +Z.
export function makeHunter(){
 const root=new T.Group(),m=(c:string)=>new T.MeshLambertMaterial({color:c});
 const pants=m('#4a4f3a'),boot=m('#3a2a1e'),vest=m('#e2701f'),shirt=m('#5d6b47'),skin=m('#d9a27c'),cap=m('#d9661c'),metal=m('#26231f'),wood=m('#6b4528'),beard=m('#5a3d2a');
 const part=(g:T.BufferGeometry,mat:T.Material,p:[number,number,number],parent:T.Object3D,s:[number,number,number]=[1,1,1],rot:[number,number,number]=[0,0,0])=>{const o=new T.Mesh(g,mat);o.position.set(...p);o.scale.set(...s);o.rotation.set(...rot);o.castShadow=true;parent.add(o);return o};
 const legs:T.Group[]=[];for(const side of [-1,1]){const hip=new T.Group();hip.position.set(side*.2,1.7,0);root.add(hip);const leg=new T.CylinderGeometry(.13,.15,1.55,10);leg.translate(0,-.78,0);part(leg,pants,[0,0,0],hip);part(new T.BoxGeometry(.3,.2,.46),boot,[0,-1.6,.08],hip);legs.push(hip)}
 const body=new T.Group();body.position.y=1.7;root.add(body);
 part(new T.CylinderGeometry(.38,.33,1.15,14),shirt,[0,.6,0],body);part(new T.CylinderGeometry(.41,.36,.85,14,1,true),vest,[0,.68,0],body,[1,1,.92]);part(new T.SphereGeometry(.38,14,8,0,Math.PI*2,0,Math.PI/2),shirt,[0,1.15,0],body,[1,.45,.9]);
 part(new T.CylinderGeometry(.11,.13,.18,10),skin,[0,1.28,0],body);const head=new T.Group();head.position.y=1.5;body.add(head);part(new T.SphereGeometry(.25,18,14),skin,[0,0,0],head,[1,1.08,1]);part(new T.SphereGeometry(.24,14,8,0,Math.PI*2,Math.PI/2,Math.PI/2),beard,[0,-.04,.04],head,[1.02,.9,1.02]);
 part(new T.SphereGeometry(.27,18,10,0,Math.PI*2,0,Math.PI/2),cap,[0,.06,0],head);part(new T.CylinderGeometry(.2,.2,.03,16,1,false,-Math.PI/2,Math.PI),cap,[0,.07,.2],head,[1,1,1.1]);for(const side of [-1,1])part(new T.SphereGeometry(.035,8,6),metal,[side*.09,.04,.22],head);
 const arms=new T.Group();arms.position.y=1.08;body.add(arms);
 for(const side of [-1,1]){const arm=new T.CylinderGeometry(.09,.1,.9,8);arm.translate(0,-.45,0);part(arm,shirt,[side*.44,0,0],arms,[1,1,1],[side>0?-1.1:-.7,0,side*-.25]);part(new T.SphereGeometry(.09,8,6),skin,[side*.3,-.42,side>0?.62:.5],arms)}
 const rifle=new T.Group();rifle.position.set(.05,-.4,.55);arms.add(rifle);part(new T.BoxGeometry(.08,.14,.6),wood,[0,0,-.15],rifle);const barrel=new T.CylinderGeometry(.03,.03,1.1,8);barrel.rotateX(Math.PI/2);part(barrel,metal,[0,.05,.55],rifle);part(new T.BoxGeometry(.06,.07,.18),metal,[0,.1,.05],rifle);
 let phase=0,aim=0;
 return {root,update(dt:number,speed:number,aiming:boolean){phase+=dt*speed*2.2;const sw=speed>.05?Math.sin(phase)*.5:0;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;body.position.y=1.7+Math.abs(Math.sin(phase))*.04*(speed>.05?1:0);aim=T.MathUtils.lerp(aim,aiming?1:0,1-Math.exp(-dt*6));arms.rotation.x=T.MathUtils.lerp(.55,-.12,aim);rifle.rotation.x=T.MathUtils.lerp(-.3,0,aim);head.rotation.x=aim*.08},
  dispose(){root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(o.material as T.Material).dispose()}})}};
}
