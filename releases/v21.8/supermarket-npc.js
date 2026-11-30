import {martPath,moveMartAgent} from './supermarket-navigation.js';
import {animateMartActor} from './supermarket-animation.js';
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
 function actor(parent,color){const a=new T.Group();parent.add(a);part(a,color,0,1.05,0,.46,.62,.28);part(a,0xe2b38c,0,1.56,0,.32,.32,.32);part(a,0x292c31,0,1.74,0,.35,.12,.35);a.userData.legs=[];a.userData.arms=[];for(const side of [-1,1]){const leg=new T.Group(),arm=new T.Group();leg.position.set(side*.12,.72,0);arm.position.set(side*.32,1.3,0);a.add(leg,arm);part(leg,0x263542,0,-.35,0,.19,.7,.21);part(leg,0x252b30,0,-.66,.05,.21,.12,.31);part(arm,color,0,-.25,0,.13,.5,.18);a.userData.legs.push(leg);a.userData.arms.push(arm);}const basket=new T.Group();basket.position.set(.33,.72,.22);a.add(basket);part(basket,0x377b6c,0,0,0,.28,.19,.23);part(basket,0x9ac2b6,0,.14,0,.28,.035,.04);basket.visible=false;a.userData.basket=basket;return a;}
 for(const n of MART_NPCS.filter(n=>n.id!=='register')){const a=actor(group,n.color);a.position.set(n.body[0],0,n.body[1]);a.rotation.y=Math.PI;}
 for(let i=0;i<16;i++){const a=actor(group,[0x935d46,0x527d9d,0x8c9665,0x7e659b][i%4]);a.visible=false;people.push(a);}
 // Customers keep their assigned pooled actor until they leave; no per-frame meshes.
 const staff=group.children.slice(0,3);const entrance=[0,4.7];
 return {update(s,quality,dt,player=null){const limit=Math.min(({low:3,medium:5,high:10,ultra:16})[quality]||5,[4,6,8,12,16][s.level-1]||0),queue=s.shift?.queue||[],wanted=queue.slice(0,limit);
 for(const a of people){if(a.userData.order&&!wanted.includes(a.userData.order)){a.userData.order=null;a.userData.leaving=true;a.userData.path=[];}}
 for(const q of wanted){if(people.some(a=>a.userData.order===q))continue;const a=people.find(a=>!a.userData.order&&!a.userData.leaving)||people.find(a=>!a.userData.order);if(!a)continue;const spawn=[[-.75,4.7],[0,4.7],[.75,4.7],[-1.5,4.7],[1.5,4.7],[-2.25,4.7],[2.25,4.7],[-3,4.7],[3,4.7],[-3.75,4.7],[3.75,4.7],[0,4],[.75,4],[-.75,4],[1.5,4],[-1.5,4]].find(p=>!people.some(o=>o!==a&&o.visible&&Math.hypot(o.position.x-p[0],o.position.z-p[1])<.56)&&retailAllowed('supermarket',1150+p[0],p[1],.23));if(!spawn)continue;a.userData.order=q;a.userData.leaving=false;a.userData.path=[];a.userData.target='';a.position.set(spawn[0],0,spawn[1]);a.visible=true;}
 // Inactive slots are hidden; leaving agents yield when over the quality cap.
 let active=people.filter(a=>a.userData.order).length;for(const a of people){const d=a.userData;if(!d.order&&!d.leaving){a.visible=false;continue;}if(!d.order&&active>=limit){d.leaving=false;a.visible=false;continue;}if(!d.order)active++;a.visible=true;const i=wanted.indexOf(d.order),q=d.order;const target=d.leaving?entrance:q.age<3?[i%2?3.5:-3.5,3.45]:q.age<7?[i%2?3.5:-3.5,-2.8]:[0,-3.65+Math.max(0,i)*.6];const key=target.join(',');if(d.target!==key||!d.path?.length){d.target=key;d.path=martPath([a.position.x,a.position.z],target);}
 const p=[a.position.x,a.position.z],goal=d.path?.[0]||target;const blockers=people.filter(o=>o!==a&&o.visible).map(o=>[o.position.x,o.position.z]);if(player)blockers.push([player.x-1150,player.z]);for(const o of staff)blockers.push([o.position.x,o.position.z]);const next=moveMartAgent(p,goal,dt,blockers),moving=Math.hypot(next[0]-p[0],next[1]-p[1])>.0001;if(moving){a.rotation.y=Math.atan2(next[0]-p[0],next[1]-p[1]);a.position.x=next[0];a.position.z=next[1];}if(d.path?.length&&Math.hypot(next[0]-goal[0],next[1]-goal[1])<.055)d.path.shift();animateMartActor(a,dt,moving,!!q&&q.age>=3);if(d.leaving&&Math.hypot(a.position.x,a.position.z-4.7)<.1){d.leaving=false;a.visible=false;}}
 for(const a of staff)animateMartActor(a,dt,false,false);
 },root:group};
}
