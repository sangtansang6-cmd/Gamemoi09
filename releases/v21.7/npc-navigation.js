// Pedestrian A* for the authored city grid. Coordinates are game metres.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const gridDist=v=>Math.abs(v-Math.round(v/30)*30);
const road=v=>gridDist(v)<5;
const crossingBand=v=>gridDist(v)>=5&&gridDist(v)<=8;
// On carriageways, prefer perpendicular movement on designated crossing bands.
function edgeAllowed(a,b){
 if(a.x!==b.x&&a.z!==b.z)return false;
 if(a.x!==b.x&&(road(a.x)||road(b.x)))return crossingBand(a.z);
 if(a.z!==b.z&&(road(a.z)||road(b.z)))return crossingBand(a.x);
 return true;
}
export function pedestrianCrossing(a,b){
 const axis=Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?'x':'z';
 const v=axis==='x'?a.x:a.z,w=axis==='x'?b.x:b.z,other=axis==='x'?a.z:a.x;
 if(!road(v)&&road(w)&&crossingBand(other))return {axis,x:Math.round(a.x/30)*30,z:Math.round(a.z/30)*30};
 return null;
}
function segment(a,b,allowed){const n=Math.max(1,Math.ceil(dist(a,b)/.25));for(let i=0;i<=n;i++){const t=i/n;if(!allowed(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
class Heap{a=[];push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p].f<=v.f)break;a[i]=a[p];i=p;}a[i]=v;}pop(){const a=this.a,r=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=v.f)break;a[i]=a[j];i=j;}a[i]=v;}return r;}}
export function createPedestrianPlanner(allowed,{minX=-93,maxX=243,minZ=-93,maxZ=93}={}){
 const cache=new Map();const width=maxX-minX+1,key=(x,z)=>(z-minZ)*width+x-minX;
 const valid=(x,z)=>x>=minX&&x<=maxX&&z>=minZ&&z<=maxZ;
 function clear(x,z){if(!valid(x,z))return false;const k=key(x,z);if(!cache.has(k))cache.set(k,allowed(x,z));return cache.get(k);}
 function snap(p){let best=null,d=Infinity;for(let x=Math.round(p.x)-2;x<=Math.round(p.x)+2;x++)for(let z=Math.round(p.z)-2;z<=Math.round(p.z)+2;z++){const q={x,z},n=dist(p,q);if(n<d&&clear(x,z)&&segment(p,q,allowed)){best=q;d=n;}}return best;}
 return {find(start,goal,avoid=null){
  if(!start||!goal||![start.x,start.z,goal.x,goal.z].every(Number.isFinite)||!allowed(start.x,start.z)||!allowed(goal.x,goal.z))return [];
  const a=snap(start),b=snap(goal);if(!a||!b)return [];
  const first=key(a.x,a.z),last=key(b.x,b.z),heap=new Heap(),scores=new Map([[first,0]]),came=new Map(),heuristic=(x,z)=>Math.abs(x-b.x)+Math.abs(z-b.z);
  heap.push({...a,k:first,g:0,f:heuristic(a.x,a.z)});let expanded=0;
  while(heap.a.length&&expanded<65000){const p=heap.pop();if(scores.get(p.k)!==p.g)continue;expanded++;
   if(p.k===last){const result=[{x:p.x,z:p.z}];let k=p.k;while(came.has(k)){const prev=came.get(k);result.push({x:prev.x,z:prev.z});k=prev.k;}result.reverse();return [{x:start.x,z:start.z},...result,{x:goal.x,z:goal.z}].filter((v,i,arr)=>!i||dist(v,arr[i-1])>1e-7);}
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,z=p.z+dz,q={x,z};if(!clear(x,z)||!edgeAllowed(p,q)||!segment(p,q,allowed))continue;const k=key(x,z);if(avoid&&k!==last&&k!==first&&dist(q,start)>1.1&&dist(q,avoid)<1.5)continue;
    const g=p.g+1+(road(x)||road(z)?1.8:0);if(g>=(scores.get(k)??Infinity))continue;scores.set(k,g);came.set(k,p);heap.push({x,z,k,g,f:g+heuristic(x,z)});
   }
  }return [];
 },cacheSize:()=>cache.size};
}
export function advancePedestrian(position,path,index,budget,{clear,signal}={}){
 let moved=0,heading=null,reason='arrived';budget=Math.max(0,Math.min(1,budget||0));
 while(index<path.length){const target=path[index],d=dist(position,target);if(d<1e-6){index++;continue;}if(budget<=1e-7){reason='moving';break;}
  const step=Math.min(.2,d,budget),next={x:position.x+(target.x-position.x)*step/d,z:position.z+(target.z-position.z)*step/d},cross=pedestrianCrossing(position,next);
  if(cross&&signal&&!signal(cross)){reason='signal';break;}if(clear&&!clear(next.x,next.z)){reason='blocked';break;}
  heading=Math.atan2(-(next.x-position.x),-(next.z-position.z));position.x=next.x;position.z=next.z;moved+=step;budget-=step;if(step>=d-1e-7)index++;
 }
 return {index,moved,heading,reason:index>=path.length?'arrived':reason};
}
