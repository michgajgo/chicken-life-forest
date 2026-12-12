import {height,trail,trail2,itemInfo,type createWorld} from './world';
type World=ReturnType<typeof createWorld>;
export function localMap(world:World){
 const tile=document.createElement('canvas');tile.width=tile.height=96;const bg=tile.getContext('2d')!,pix=bg.createImageData(96,96);let bx=NaN,bz=NaN,water=NaN;
 return (cv:HTMLCanvasElement,x:number,z:number,yaw:number,flood:number,nests:{x:number,z:number}[],hunter:{active:boolean,x:number,z:number})=>{
  const g=cv.getContext('2d')!,W=cv.width,k=W/82,X=(a:number)=>W/2+(a-x)*k,Y=(a:number)=>W/2+(a-z)*k;
  if(!Number.isFinite(bx)||Math.abs(bx-x)>13||Math.abs(bz-z)>13||Math.abs(water-flood)>1){bx=Math.round(x/8)*8;bz=Math.round(z/8)*8;water=flood;for(let i=0;i<96*96;i++){const a=bx+(i%96-48)*1.25,b=bz+(Math.floor(i/96)-48)*1.25,h=height(a,b),s=height(a-1,b-1)-h,contour=Math.cos(h*2.8)**20,shade=Math.min(16,Math.max(-16,s*24+h*.55))-contour*8;let c=h<flood?[100,149,155]:[146,165,113];pix.data.set([c[0]+shade,c[1]+shade,c[2]+shade,255],i*4)}bg.putImageData(pix,0,0)}
  g.drawImage(tile,X(bx-60),Y(bz-60),120*k,120*k);for(let pass=0;pass<2;pass++){g.lineWidth=pass?3.4:5.7;g.strokeStyle=pass?'#f4e5bc':'#9e8e65';g.beginPath();for(let j=-43;j<=43;j++){const b=z+j;(j===-43?g.moveTo:g.lineTo).call(g,X(trail(b)),Y(b))}for(let j=-43;j<=43;j++){const a=x+j;(j===-43?g.moveTo:g.lineTo).call(g,X(a),Y(trail2(a)))}g.stroke()}
  const dot=(a:number,b:number,r:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.arc(X(a),Y(b),r,0,6.29);g.fill()};world.forEach(x,z,41,c=>{for(const tr of c.trunks)if(tr.id)dot(tr.x,tr.z,2.2,'#456548aa');for(const it of c.items)if(it.kind!=='tree'&&!it.fall)dot(it.x,it.z,2.6,itemInfo[it.kind].food?'#ffe391':'#805a34')});for(const n of nests)dot(n.x,n.z,5,'#c68641');if(hunter.active)dot(hunter.x,hunter.z,6,'#d74d42');
  g.save();g.translate(W/2,W/2);g.rotate(-yaw);g.fillStyle='#293e33';g.strokeStyle='#fff8dd';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-13);g.lineTo(8,9);g.lineTo(0,5);g.lineTo(-8,9);g.closePath();g.fill();g.stroke();g.restore();
 };
}
