import {VEHICLE_COUNT,PAINT_COUNT} from './vehicle-limits.js';
import {planarUv} from './surface-textures.js';
// Fictional closed motor circuit, separate from public city streets. All units are game metres.
export const TRACK=Object.freeze({center:1600,radius:26,straight:32,halfWidth:6.5,laps:3,name:'Trường đua Sông Lô'});
const {center,radius,straight,halfWidth}=TRACK;
export const TRACK_START=Object.freeze({x:center+radius,z:0,yaw:0});
const north=a=>({x:center+radius*Math.cos(a),z:-straight-radius*Math.sin(a)});
const south=a=>({x:center-radius*Math.cos(a),z:straight+radius*Math.sin(a)});
export const TRACK_GATES=Object.freeze([{x:center+radius,z:-straight},north(Math.PI/2),{x:center-radius,z:-straight},{x:center-radius,z:0},{x:center-radius,z:straight},south(Math.PI/2),{x:center+radius,z:straight},{x:TRACK_START.x,z:0}].map(Object.freeze));
export function trackAllowed(x,z,r=0){if(![x,z,r].every(Number.isFinite)||r<0||r>=halfWidth)return false;const d=Math.hypot(x-center,Math.max(0,Math.abs(z)-straight));return d>=radius-halfWidth+r&&d<=radius+halfWidth-r;}
export function newTrial(){return {elapsed:0,lap:1,gate:0,done:false};}
export function stepTrial(trial,position,dt){if(!trial||trial.done||!Number.isFinite(dt)||dt<0)return false;trial.elapsed+=Math.min(.1,dt);const gate=TRACK_GATES[trial.gate];if(!gate||!trackAllowed(position.x,position.z)||Math.hypot(position.x-gate.x,position.z-gate.z)>5)return false;trial.gate++;if(trial.gate===TRACK_GATES.length){if(trial.lap===TRACK.laps){trial.done=true;return true;}trial.lap++;trial.gate=0;}return false;}
export function normalizeTrackRecords(raw){const best={};for(let i=0;i<VEHICLE_COUNT;i++){const n=raw?.best?.[i];if(Number.isFinite(n)&&n>0&&n<=86400)best[i]=Math.round(n*1000)/1000;}return {best};}
export function recordTrial(records,index,trial){if(!trial?.done||!Number.isInteger(index)||index<0||index>=VEHICLE_COUNT||!Number.isFinite(trial.elapsed)||trial.elapsed<=0||trial.elapsed>86400)return false;const elapsed=Math.round(trial.elapsed*1000)/1000;if(elapsed<=0)return false;if(records.best[index]&&records.best[index]<=elapsed)return false;records.best[index]=elapsed;return true;}
export function trackTime(seconds){if(!Number.isFinite(seconds)||seconds<0)return '—';const cs=Math.round(seconds*100);return `${Math.floor(cs/6000)}:${((cs%6000)/100).toFixed(2).padStart(5,'0')}`;}
// Stadium perimeter sampled clockwise from the start; used by ribbon and minimap.
export function trackOutline(r=radius){const points=[{x:r,z:0},{x:r,z:-straight}];for(let i=1;i<=32;i++){const a=i*Math.PI/32;points.push({x:r*Math.cos(a),z:-straight-r*Math.sin(a)});}points.push({x:-r,z:straight});for(let i=1;i<=32;i++){const a=i*Math.PI/32;points.push({x:-r*Math.cos(a),z:straight+r*Math.sin(a)});}points.push({x:r,z:0});return points;}
function ribbon(T,inner,outer,y){const a=trackOutline(inner),b=trackOutline(outer),vertices=[],indices=[];for(let i=0;i<a.length;i++){vertices.push(a[i].x,y,a[i].z,b[i].x,y,b[i].z);if(i){const n=i*2;indices.push(n-2,n-1,n,n-1,n+1,n);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;}
export function buildRaceTrack(T,surfaces=null){const group=new T.Group();group.name='V160_RaceCircuit';group.position.x=center;group.visible=false;const mat=color=>new T.MeshStandardMaterial({color,roughness:.84,side:T.DoubleSide});const add=(geo,color,x,y,z)=>{const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.receiveShadow=true;group.add(m);return m;};
 add(new T.BoxGeometry(106,.2,155),0x657a55,0,-.12,0);const road=add(ribbon(T,radius-halfWidth,radius+halfWidth,.015),0x343e43,0,0,0);if(surfaces){planarUv(T,road.geometry);surfaces.attach(road.material,'asphalt');}for(const r of [radius-halfWidth,radius+halfWidth])add(ribbon(T,r-.12,r+.12,.032),0xe9e8dd,0,0,0);
 // Instanced alternating curbs, rail panels, seats and start checkerboard.
 const byColor=new Map();const box=(color,x,y,z,w,h,d,yaw=0)=>{const m=new T.Object3D();m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=yaw;m.updateMatrix();if(!byColor.has(color))byColor.set(color,[]);byColor.get(color).push(m.matrix);};
 for(const r of [radius-halfWidth-.32,radius+halfWidth+.32]){const pts=trackOutline(r);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z;const len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/2));for(let k=0;k<n;k++){const t=(k+.5)/n,x=a.x+dx*t,z=a.z+dz*t,yaw=Math.atan2(dx,dz);box((i+k)%2?0xc42f43:0xf0e9d7,x,.075,z,.54,.13,len/n-.04,yaw);box(0x7b8b91,x,.68,z,.16,1.16,len/n-.04,yaw);}}}
 for(let i=0;i<12;i++)for(let j=0;j<2;j++)box((i+j)%2?0x16191d:0xf1eee5,radius-halfWidth+(i+.5)*13/12,.046,(j-.5)*.7,13/12,.035,.7);
 // Grandstand with tiers, roof, support columns and infield pit garages.
 for(let k=0;k<4;k++){box(0x687681,39+k*1.5,.55+k*.45,0,1.5,1.1+k*.9,26);for(let j=0;j<22;j++)box((j+k)%3?0x236a80:0xd0a655,39+k*1.5,1.18+k*.9,-12+j*1.1,1.3,.22,.72);}
 box(0x234150,42,5.8,0,10,.25,30);for(const z of [-14,-5,5,14])box(0x9ba8ad,46,2.8,z,.35,5.6,.35);
 for(let i=0;i<3;i++){const z=-12+i*9;box(0xb6bcbd,0,1.75,z,12,3.5,7.5);box(0x203843,0,3.65,z,13,.28,8);box(0x334853,6.05,1.55,z,.1,2.6,5.5);box(0xd54d49,6.16,3.08,z,.12,.52,5.5);}
 for(const x of [-43,43])for(const z of [-55,55]){box(0x59696f,x,4,z,.35,8,.35);box(0xf3edd8,x,8,z,2,.35,.6);}
 for(const [color,matrices] of byColor){const m=new T.InstancedMesh(new T.BoxGeometry(),mat(color),matrices.length);matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();group.add(m);}
 return group;}
