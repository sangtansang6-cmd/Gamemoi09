import {VEHICLE_COUNT} from './vehicle-limits.js';
import {planarUv} from './surface-textures.js';
// Closed fictional race map, not a public street. Distances are game metres.
export const TRACK=Object.freeze({center:1600,length:400,halfWidth:6.5,laps:1,name:'Trường đua Sông Lô · Đường thẳng 400 m',runoff:40,staging:20});
const {center,length,halfWidth,runoff,staging}=TRACK;
export const TRACK_START=Object.freeze({x:center,z:length/2,yaw:0});
export const TRACK_FINISH=Object.freeze({x:center,z:-length/2});
export const TRACK_GATES=Object.freeze([100,200,300,400].map(d=>Object.freeze({x:center,z:TRACK_START.z-d,distance:d})));
export function trackAllowed(x,z,r=0){return [x,z,r].every(Number.isFinite)&&r>=0&&r<halfWidth&&Math.abs(x-center)<=halfWidth-r&&z<=TRACK_START.z+staging-r&&z>=TRACK_FINISH.z-runoff+r;}
export function newTrial(){return {elapsed:0,lap:1,gate:0,done:false,lastZ:TRACK_START.z,lastX:center};}
export function stepTrial(trial,position,dt){
 if(!trial||trial.done||!position||!Number.isFinite(dt)||dt<0)return false;
 trial.elapsed+=Math.min(.1,dt);
 const x=position.x,z=position.z;
 if(!trackAllowed(x,z))return false;
 const lastZ=trial.lastZ??TRACK_START.z,lastX=trial.lastX??center;
 trial.lastZ=z;trial.lastX=x;
 const gate=TRACK_GATES[trial.gate];if(!gate||z>=lastZ||lastZ<gate.z||z>gate.z)return false;
 const crossX=lastX+(x-lastX)*(lastZ-gate.z)/(lastZ-z);
 if(!trackAllowed(crossX,gate.z))return false;
 trial.gate++;
 if(trial.gate===TRACK_GATES.length){trial.done=true;return true;}
 return false;
}
function sanitizeBest(raw){const best={};for(let i=0;i<VEHICLE_COUNT;i++){const n=raw?.[i];if(Number.isFinite(n)&&n>0&&n<=86400)best[i]=Math.round(n*1000)/1000;}return best;}
export function normalizeTrackRecords(raw){
 const legacyBest=sanitizeBest(raw?.course==='straight400'?raw.legacyBest:raw?.best);
 const best=raw?.course==='straight400'?sanitizeBest(raw.best):{};
 return {course:'straight400',best,...(Object.keys(legacyBest).length?{legacyBest}:{})};
}
export function recordTrial(records,index,trial){if(!trial?.done||!Number.isInteger(index)||index<0||index>=VEHICLE_COUNT||!Number.isFinite(trial.elapsed)||trial.elapsed<=0||trial.elapsed>86400)return false;const elapsed=Math.round(trial.elapsed*1000)/1000;if(elapsed<=0)return false;if(records.best[index]&&records.best[index]<=elapsed)return false;records.best[index]=elapsed;return true;}
export function trackTime(seconds){if(!Number.isFinite(seconds)||seconds<0)return '—';const cs=Math.round(seconds*100);return `${Math.floor(cs/6000)}:${((cs%6000)/100).toFixed(2).padStart(5,'0')}`;}
export function trackOutline(){return [{x:0,z:TRACK_START.z+staging},{x:0,z:TRACK_FINISH.z-runoff}];}
export function buildRaceTrack(T,surfaces=null){
 const group=new T.Group();group.name='V181_StraightRace400';group.position.x=center;group.visible=false;
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.84});
 const add=(geo,color,x,y,z)=>{const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.receiveShadow=true;group.add(m);return m;};
 const roadLength=length+staging+runoff,mid=(staging-runoff)/2;
 add(new T.BoxGeometry(48,.20,roadLength+12),0x657a55,0,-.12,mid);
 const road=add(new T.BoxGeometry(halfWidth*2,.04,roadLength),0x343e43,0,-.005,mid);
 if(surfaces){planarUv(T,road.geometry);surfaces.attach(road.material,'asphalt');}
 const byColor=new Map();const box=(color,x,y,z,w,h,d)=>{const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();if(!byColor.has(color))byColor.set(color,[]);byColor.get(color).push(o.matrix.clone());};
 for(const side of [-1,1]){
  box(0xeee9da,side*(halfWidth-.2),.03,mid,.12,.02,roadLength);
  for(let i=0;i<Math.ceil(roadLength/4);i++){const z=TRACK_START.z+staging-2-i*4;box(i%2?0xc42f43:0xf0e9d7,side*(halfWidth+.25),.07,z,.5,.14,3.96);box(0x7b8b91,side*(halfWidth+.65),.64,z,.16,1.12,3.96);}
 }
 for(let i=0;i<Math.ceil(length/12);i++)box(0xc5c9c9,0,.028,TRACK_START.z-i*12,.10,.015,4);
 for(const z of [TRACK_START.z,TRACK_FINISH.z])for(let i=0;i<12;i++)for(let j=0;j<2;j++)box((i+j)%2?0x16191d:0xf1eee5,-halfWidth+(i+.5)*halfWidth*2/12,.046,z+(j-.5)*.7,halfWidth*2/12,.035,.7);
 for(const gate of TRACK_GATES.slice(0,-1))box(0xc5c9c9,0,.024,gate.z,halfWidth*2,.018,.10);
 for(const z of [TRACK_START.z+staging,TRACK_FINISH.z-runoff])box(0x7b8b91,0,.64,z,halfWidth*2+1.3,1.15,.24);
 for(const z of [TRACK_START.z,TRACK_FINISH.z]){
  for(const x of [-8,8])box(0x53636e,x,3.1,z,.3,6.2,.3);
  box(0x203843,0,6.1,z,16.5,.75,.35);
 }
 for(let i=0;i<5;i++){const z=TRACK_START.z-10-i*24;for(let k=0;k<3;k++)box(0x687681,12+k*1.5,.55+k*.45,z,1.5,1.1+k*.9,20);}
 for(const x of [-12,12])for(let z=TRACK_FINISH.z;z<=TRACK_START.z;z+=80){box(0x59696f,x,4,z,.35,8,.35);box(0xf3edd8,x,8,z,2,.35,.6);}
 for(const [color,matrices] of byColor){const m=new T.InstancedMesh(new T.BoxGeometry(),mat(color),matrices.length);matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();group.add(m);}
 return group;
}
