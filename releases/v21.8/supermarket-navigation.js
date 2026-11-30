import {retailAllowed} from './retail.js';
const CENTER=1150, R=.23, STEP=.25, MIN=-5.5, N=45;
const nodes=Array.from({length:N*N},(_,i)=>[MIN+(i%N)*STEP,MIN+Math.floor(i/N)*STEP]);
const walk=(x,z)=>retailAllowed('supermarket',CENTER+x,z,R);
const valid=nodes.map(([x,z])=>walk(x,z));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const segment=(a,b)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.1));for(let i=0;i<=n;i++)if(!walk(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;};
const nearest=p=>{let best=-1,d=Infinity;for(let i=0;i<nodes.length;i++)if(valid[i]){const v=dist(p,nodes[i]);if(v<d&&segment(p,nodes[i])){best=i;d=v;}}return best;};
const cache=new Map();
export function martPath(start,end){if(!walk(...start)||!walk(...end))return [];if(segment(start,end))return [end];const a=nearest(start),b=nearest(end);if(a<0||b<0)return [];const key=`${a}:${b}`;let path=cache.get(key);if(!path){const prev=new Int32Array(nodes.length).fill(-1),queue=[a];prev[a]=a;for(let k=0;k<queue.length&&prev[b]===-1;k++){const i=queue[k];for(const j of [i%N>0?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N])if(j>=0&&j<nodes.length&&valid[j]&&prev[j]===-1&&segment(nodes[i],nodes[j])){prev[j]=i;queue.push(j);}}if(prev[b]===-1)return [];path=[nodes[b]];for(let i=b;i!==a;){i=prev[i];path.unshift(nodes[i]);}if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(key,path);}
 const raw=[start,...path,end],out=[];for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!segment(raw[i],raw[j]))j--;out.push(raw[j]);i=j;}return out;}
export function moveMartAgent(p,target,dt,blockers=[]){const d=dist(p,target);if(d<.045)return [...p];const step=Math.min(d,Math.max(0,Math.min(dt,.1))*1.3),angle=Math.atan2(target[1]-p[1],target[0]-p[0]);for(const offset of [0,.55,-.55,1.05,-1.05,1.6,-1.6]){const q=[p[0]+Math.cos(angle+offset)*step,p[1]+Math.sin(angle+offset)*step];if(!segment(p,q))continue;if(blockers.some(b=>dist(q,b)<.54&&dist(q,b)<dist(p,b)-.001))continue;return q;}return [...p];}
export const martPathCacheSize=()=>cache.size;
