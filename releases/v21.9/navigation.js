import {HIGHWAY_RIVER,HIGHWAY_HALF} from './highway-world.js';
import {ROAD_X,ROAD_Z} from "./city-life.js";
import {RURAL_NODES,RURAL_EDGES,ruralWaterClear,STREAM_X,STREAM_HALF} from './countryside.js';
const cityNodes=ROAD_X.flatMap(x=>ROAD_Z.map(z=>({id:`${x}:${z}`,x,z})));
export const ROAD_NODES=[...cityNodes,...RURAL_NODES.map(({x,z})=>({id:`${x}:${z}`,x,z}))];
export const ROAD_EDGES=[...cityNodes.flatMap(n=>[[30,0],[0,30]].filter(([dx,dz])=>ROAD_X.includes(n.x+dx)&&ROAD_Z.includes(n.z+dz)).map(([dx,dz])=>[n,{x:n.x+dx,z:n.z+dz}])),...RURAL_EDGES];
const byId=new Map(ROAD_NODES.map(node=>[node.id,node]));
const links=new Map(ROAD_NODES.map(n=>[n.id,[]]));for(const [a,b] of ROAD_EDGES){const aa=byId.get(`${a.x}:${a.z}`),bb=byId.get(`${b.x}:${b.z}`);links.get(aa.id).push(bb);links.get(bb.id).push(aa);}
const neighbors=node=>links.get(node.id);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Only river-crossing segments require a water check; the water strip is straight.
function segmentClear(a,b){const crosses=(x,half)=>Math.max(a.x,b.x)>x-half-.2&&Math.min(a.x,b.x)<x+half+.2;if(!crosses(STREAM_X,STREAM_HALF)&&!crosses(HIGHWAY_RIVER,HIGHWAY_HALF))return true;const steps=Math.max(1,Math.ceil(distance(a,b)));for(let i=0;i<=steps;i++){const t=i/steps;if(!ruralWaterClear(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.2))return false;}return true;}
export function nearestRoadNode(point) {
 let best=null,bestDistance=Infinity,fallback=null,fallbackDistance=Infinity;
 for(const n of ROAD_NODES){const d=distance(point,n);if(d<fallbackDistance){fallback=n;fallbackDistance=d;}if(d<bestDistance&&segmentClear(point,n)){best=n;bestDistance=d;}}
 return best||fallback;
}
const routeCache=new Map(),CACHE_LIMIT=128;
let searches=0,hits=0;
export function routeCacheStats(){return {size:routeCache.size,searches,hits};}
function roadPath(first,last){
 const key=first.id+'|'+last.id;
 if(routeCache.has(key)){const cached=routeCache.get(key);routeCache.delete(key);routeCache.set(key,cached);hits++;return cached;}
 searches++;
 const open=[first],came=new Map(),g=new Map([[first.id,0]]),f=new Map([[first.id,distance(first,last)]]);
 while(open.length){
   open.sort((a,b)=>(f.get(a.id)??Infinity)-(f.get(b.id)??Infinity));const current=open.shift();
   if(current.id===last.id){const route=[last];let cursor=last.id;while(came.has(cursor)){cursor=came.get(cursor);route.unshift(byId.get(cursor));}
     routeCache.set(key,route);if(routeCache.size>CACHE_LIMIT)routeCache.delete(routeCache.keys().next().value);return route;}
   for(const next of neighbors(current)){
     const tentative=(g.get(current.id)??Infinity)+distance(current,next);
     if(tentative<(g.get(next.id)??Infinity)){came.set(next.id,current.id);g.set(next.id,tentative);f.set(next.id,tentative+distance(next,last));if(!open.includes(next))open.push(next);}
   }
 }
 return [];
}
export function findRoute(start,goal){
 if(!start||!goal||![start.x,start.z,goal.x,goal.z].every(Number.isFinite))return [];
 const route=roadPath(nearestRoadNode(start),nearestRoadNode(goal));
 return route.length?[{x:start.x,z:start.z},...route.map(({x,z})=>({x,z})),{x:goal.x,z:goal.z}]:[];
}
export function routeLength(route) {let total=0;for(let i=1;i<route.length;i++)total+=distance(route[i-1],route[i]);return total;}
