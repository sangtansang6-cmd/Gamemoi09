import {busRoute} from './transport-district.js';
// In-game taxi service; deterministic route and fare. No external booking/payment.
import {ROAD_EDGES,findRoute,routeLength} from './navigation.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const copy=p=>({x:p.x,z:p.z});
export function taxiStop(p,clear){
 if(!p||![p.x,p.z].every(Number.isFinite))return null;
 let best=null,d=Infinity;
 for(const [a,b] of ROAD_EDGES){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;if(!l)continue;const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));const point={x:a.x+dx*t,z:a.z+dz*t};const distance=dist(p,point);if(distance>=d||!clear(point.x,point.z,1.05))continue;
  const foot=[{x:point.x+dz/Math.sqrt(l)*2.5,z:point.z-dx/Math.sqrt(l)*2.5},{x:point.x-dz/Math.sqrt(l)*2.5,z:point.z+dx/Math.sqrt(l)*2.5}].filter(q=>clear(q.x,q.z,.4)).sort((q,r)=>dist(q,p)-dist(r,p))[0];if(!foot)continue;best={point,foot,ends:[copy(a),copy(b)]};d=distance;
 }return best&&d<=25?best:null;
}
export function clearTaxiRoute(route,clear){return route.length>=2&&route.every((b,i)=>{if(!i)return clear(b.x,b.z,1.05);const a=route[i-1],n=Math.max(1,Math.ceil(dist(a,b)/.5));for(let j=1;j<=n;j++)if(!clear(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,1.05))return false;return true;});}
function routeStops(from,to,clear){
 const candidates=[];const same=from.ends.every(p=>to.ends.some(q=>dist(p,q)<1e-6));
 if(same)candidates.push([from.point,to.point]);
 for(const a of from.ends)for(const b of to.ends)candidates.push([from.point,...findRoute(a,b),to.point]);
 return candidates.filter(r=>clearTaxiRoute(r,clear)).sort((a,b)=>routeLength(a)-routeLength(b))[0]||null;
}
export function planTaxi(origin,destination,base,clear,free=false){const pickup=taxiStop(origin,clear),drop=taxiStop(destination,clear),depot=taxiStop(base,clear);if(!pickup||!drop||!depot)return null;const approach=routeStops(depot,pickup,clear),trip=routeStops(pickup,drop,clear);if(!approach||!trip)return null;const meters=routeLength(trip);if(meters<3)return null;return {pickup,drop,approach,trip,meters, fare:free?0:10+Math.ceil(meters/20)*3};}
export function taxiMotion(route){return {index:1,position:copy(route[0]),yaw:0,done:false};}
export function advanceTaxi(m,route,dt,speed=9){let budget=Math.max(0,Math.min(.1,dt))*speed;while(!m.done){const next=route[m.index];if(!next){m.done=true;break;}const d=dist(m.position,next);if(d>1e-6)m.yaw=Math.atan2(m.position.x-next.x,m.position.z-next.z);if(d<=budget+1e-8){m.position=copy(next);budget=Math.max(0,budget-d);m.index++;if(m.index>=route.length)m.done=true;}else{m.position.x+=(next.x-m.position.x)*budget/d;m.position.z+=(next.z-m.position.z)*budget/d;break;}}return m;}
export function settleTaxi(profile,ride){if(!ride||ride.phase!=='arrived'||ride.paid||!Number.isSafeInteger(ride.fare)||ride.fare<0||profile.cash<ride.fare)return false;profile.cash-=ride.fare;ride.paid=true;return true;}

// Traffic-aware limit, shared signal phase provided by the city simulation.
export function taxiTrafficLimit(m,route,{junctions=[],phase=()=> 'green',blockers=[],gap=1,pace=1}={}){
 const p=m.position;let i=m.index;while(i<route.length&&dist(p,route[i])<1e-6)i++;
 if(i>=route.length)return {limit:0,speed:0,reason:'stop'};
 const next=route[i],remaining=dist(p,next),ux=(next.x-p.x)/remaining,uz=(next.z-p.z)/remaining,axis=Math.abs(ux)>.5?'x':'z';
 let limit=remaining,reason='road';
 const restrict=(v,r)=>{if(v<limit){limit=Math.max(0,v);reason=r;}};
 for(const [x,z] of junctions){const ox=x-p.x,oz=z-p.z,along=ox*ux+oz*uz,lateral=Math.abs(ox*uz-oz*ux);if(lateral>2.6||along<5.4||along>remaining+0.1||along>20)continue;const line=along-5.5;if(phase(axis,x,z)!=='green')restrict(line,'signal');else if(blockers.some(o=>Math.hypot(o.x-x,o.z-z)<3.3))restrict(line,'junction');}
 for(const o of blockers){const ox=o.x-p.x,oz=o.z-p.z,along=ox*ux+oz*uz,lateral=Math.abs(ox*uz-oz*ux);if(along>0&&along<14&&lateral<(o.pedestrian?1.3:1.8))restrict(along-(o.pedestrian?3:5)*gap,'traffic');}
 return {limit,speed:Math.min(9*pace,Math.sqrt(9*Math.max(0,limit))),reason};
}
export function taxiSnapshot(ride,avatar,car){if(!ride||!['approaching','ready','riding','arrived'].includes(ride.phase))return null;return {version:1,...(ride.busFrom?{busFrom:ride.busFrom}:{}),origin:copy(ride.origin),destination:ride.destination.id,free:ride.fare===0,phase:ride.phase,index:ride.motion.index,position:copy(ride.motion.position),avatar:copy(avatar),car:copy(car),carYaw:car.yaw??0};}
// Rebuild route from trusted map data, not arbitrary saved route coordinates.
export function restoreTaxi(raw,resolve,base,clear,cash){
 if(raw?.version!==1||!['approaching','ready','riding','arrived'].includes(raw.phase)||typeof raw.free!=='boolean'||!raw.origin||!raw.position||![raw.origin.x,raw.origin.z,raw.position.x,raw.position.z].every(Number.isFinite))return null;
 const destination=resolve(raw.destination);if(!destination)return null;const bus=raw.busFrom!==undefined?busRoute(raw.busFrom,raw.destination):null;if(raw.busFrom!==undefined&&(!bus||raw.free||raw.phase==='approaching'||dist(raw.origin,resolve(bus.from))>.01))return null;const plan=planTaxi(raw.origin,destination,base,clear,raw.free);if(!plan)return null;if(bus)plan.fare=bus.fare;if(raw.phase!=='arrived'&&cash<plan.fare)return null;
 const route=['riding','arrived'].includes(raw.phase)?plan.trip:plan.approach;const index=raw.index;
 if(!Number.isInteger(index)||index<1||index>route.length)return null;
 const a=route[index-1],b=route[Math.min(index,route.length-1)],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((raw.position.x-a.x)*dx+(raw.position.z-a.z)*dz)/l)):0;
 if(raw.phase==='arrived'&&(index!==route.length||dist(raw.position,plan.drop.point)>.05))return null;
 if(dist(raw.position,{x:a.x+dx*t,z:a.z+dz*t})>.05||!clear(raw.position.x,raw.position.z,1.05)||raw.phase==='ready'&&(index!==route.length||dist(raw.position,plan.pickup.point)>.05))return null;
 const motion={index,position:copy(raw.position),yaw:l?Math.atan2(-dx,-dz):0,done:index===route.length};
 return {plan,destination,...(bus?{busFrom:bus.from}:{}),origin:copy(raw.origin),fare:plan.fare,phase:raw.phase,motion,paid:raw.phase==='arrived',boarding:0,exitTime:raw.phase==='arrived'?.35:0,speed:0};
}

export function taxiReceipts(raw){return Array.isArray(raw)?raw.filter(v=>v&&typeof v.destination==='string'&&v.destination.length<=80&&Number.isSafeInteger(v.fare)&&v.fare>=0&&Number.isFinite(v.meters)&&v.meters>=0&&Number.isFinite(v.minutes)).slice(-12).map(v=>({destination:v.destination,fare:v.fare,meters:Math.round(v.meters),minutes:((Math.round(v.minutes)%1440)+1440)%1440})):[];}
export function recordTaxiReceipt(profile,ride,minutes){if(!ride?.paid||ride.phase!=='arrived'||ride.receiptRecorded)return false;ride.receiptRecorded=true;profile.taxiReceipts=taxiReceipts([...taxiReceipts(profile.taxiReceipts),{destination:ride.destination.id,fare:ride.fare,meters:ride.plan.meters,minutes}]);return true;}
