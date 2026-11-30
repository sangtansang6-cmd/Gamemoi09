import {retailAllowed} from './retail.js';
export const MART_NPCS=Object.freeze([
 {id:'manager',name:'Chị Hương',role:'Quản lý',point:[3.5,-3.7],body:[3.5,-4.7],color:0x275c62},
 {id:'stock',name:'Anh Tuấn',role:'Thủ kho',point:[-3.5,-3.7],body:[-3.5,-4.7],color:0x366ca6},
 {id:'register',name:'Chị Mai',role:'Thu ngân',point:[0,-3.8],body:[0,-5.65],color:0x4e756e},
 {id:'delivery',name:'Anh Dũng',role:'Giao hàng',point:[3.5,3.5],body:[4,4.5],color:0xb48239}
].map(Object.freeze));
export function martNpcAt(x,z){return MART_NPCS.find(n=>Math.hypot(x-1150-n.point[0],z-n.point[1])<1.15)?.id||null;}
const routes=[[[0,4.7],[-3.4,3.7],[-3.4,-2.9],[-3.4,-3.7],[0,-3.7]],[[0,4.7],[3.4,3.7],[3.4,-2.9],[3.4,-3.7],[0,-3.7]]];
export function customerPoint(age,i){const route=routes[i%2];const t=Math.max(0,Math.min(1,age/7))*(route.length-1),k=Math.min(route.length-2,Math.floor(t)),f=t-k;const a=route[k],b=route[k+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+Math.min(i,4)*.55*(age>=7?1:0)];}
// A single lightweight pool per room; all customers share geometry/material via part().
export function createMartVisual(T,room,part){
 const people=[], group=new T.Group();room.add(group);
 function actor(parent,color){const a=new T.Group();parent.add(a);part(a,color,0,1.05,0,.46,.62,.28);part(a,0xe2b38c,0,1.56,0,.32,.32,.32);part(a,0x292c31,0,1.74,0,.35,.12,.35);for(const side of [-1,1]){part(a,0x263542,side*.12,.37,0,.19,.7,.21);part(a,color,side*.32,1.05,0,.13,.5,.18);part(a,0x252b30,side*.12,.06,.05,.21,.12,.31);}return a;}
 for(const n of MART_NPCS.filter(n=>n.id!=='register')){const a=actor(group,n.color);a.position.set(n.body[0],0,n.body[1]);a.rotation.y=Math.PI;}
 for(let i=0;i<16;i++){const a=actor(group,[0x935d46,0x527d9d,0x8c9665,0x7e659b][i%4]);a.visible=false;people.push(a);}
 // Decorative wall signs and goods (no new walkable obstacles).
 for(const [x,c] of [[-4,0x348c7d],[0,0x1f6a70],[4,0xc79e53]]){part(group,c,x,2.65,-5.77,2.6,.35,.06);part(group,0xf4e9c6,x,2.35,-5.75,2.4,.04,.06);}
 const truck=new T.Group();group.add(truck);truck.position.set(4.7,2.55,5.6);truck.scale.setScalar(.38);part(truck,0x2b8e83,0,0,0,2.6,1.1,1.1);part(truck,0xe5e4d9,-.95,.35,0,.75,.8,1.05);part(truck,0x8cbec8,-1.33,.45,0,.06,.4,.83);for(const x of [-.85,.85])for(const z of [-.48,.48])part(truck,0x20252a,x,-.57,z,.55,.55,.25);truck.visible=false;
 return {update(s,quality,dt){const limit=Math.min(({low:3,medium:5,high:10,ultra:16})[quality]||5,[4,6,8,12,16][s.level-1]||0),queue=s.shift?.queue||[];for(let i=0;i<people.length;i++){const a=people[i],q=queue[i];a.visible=!!q&&i<limit;if(!a.visible)continue;const [x,z]=customerPoint(q.age,i);if(retailAllowed('supermarket',1150+x,z,.12)){if(!a.userData.started){a.position.set(x,0,z);a.userData.started=true;}else{const dx=x-a.position.x,dz=z-a.position.z;if(Math.hypot(dx,dz)>.05){a.rotation.y=Math.atan2(dx,dz);const t=Math.min(1,dt*5),nx=a.position.x+dx*t,nz=a.position.z+dz*t;if(retailAllowed('supermarket',1150+nx,nz,.12))a.position.set(nx,0,nz);else a.position.set(x,0,z);}}}}for(let i=queue.length;i<people.length;i++)people[i].userData.started=false;truck.visible=!!s.delivery;truck.position.x=4.7-(s.delivery?Math.min(1,s.delivery.remaining/30):0)*1.5;}};
}
