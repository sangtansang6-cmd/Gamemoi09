import {natureCaster} from './lighting.js';
// V16.4: original, deterministic vegetation; no external assets or gameplay state.
import {chunkKey} from './streaming.js';
export const NATURE_LEVELS=Object.freeze({low:0,medium:1,high:2,ultra:3});
function rng(x,z,salt=0){let s=(Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663)^salt)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const greens=[0x477543,0x5c8747,0x3c663d,0x76994e,0x38604a];
const flowers=[0xe3b64b,0xc94f70,0xf4e4b1,0xaf779c,0xe77a52];
export function treeParts(x,z,base=0){
 const r=rng(x,z,39),species=Math.floor(r()*3),out=[];
 const add=(kind,color,dx,y,dz,w,h,d,tier=0,ry=0,rz=0)=>out.push({kind,color,x:x+dx,y:base+y,z:z+dz,w,h,d,tier,ry,rz});
 const trunk=species===0?0x78644b:0x68513b;
 add('trunk',trunk,0,1.46,0,.23,2.92,.23);
 if(species===0){ // Palm: radial, downward curved silhouette.
  add('crown',0x557c43,0,3.0,0,.53,.37,.53);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+r()*.18;add('frond',greens[i%5],0,3.16+(i%2)*.13,0,1.3,.9,.9,0,a);}
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.3;add('frond',greens[(i+2)%5],0,3.43,0,.92,.8,.65,2,a);}
 }else{ // Broadleaf and tiered ornamental trees, same footprint as the old palm.
  const n=species===1?5:4;
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n+r()*.3,dx=Math.cos(a)*.54,dz=Math.sin(a)*.54;
   add('crown',greens[(i+species)%5],dx,2.85+r()*.4,dz,1.23,1.18,1.18,0,a);
   add('crown',greens[(i+2)%5],dx*1.22,3.13+r()*.35,dz*1.22,.63,.68,.66,1,a);
   add('branch',trunk,dx*.5,2.34,dz*.5,.11,.95,.11,2,-a,-.62);
  }
  add('crown',greens[species],0,3.55,0,species===1?1.28:.92,.98,1.04);
  if(species===2)add('crown',0x789a52,0,3.97,0,.62,.68,.64,1);
 }
 return {species,parts:out};
}
// Patch contents stay inside authored grass/flower rectangles, no changes to collision or navigation.
export function patchParts(x,z,w,d,y,flower=false){const r=rng(x,z,flower?742:281),out=[];const n=Math.max(1,Math.floor(w*d*(flower?3:4)));
 for(let i=0;i<n;i++){const px=x+(r()-.5)*Math.max(0,w-.28),pz=z+(r()-.5)*Math.max(0,d-.28),a=r()*Math.PI*2,s=.7+r()*.55,tier=i%4;out.push({kind:'grass',color:greens[Math.floor(r()*greens.length)],x:px,y,z:pz,w:.24*s,h:.17*s,d:.24*s,tier,ry:a,rz:0});
 if(flower&&i%2===0){out.push({kind:'flower',color:flowers[Math.floor(r()*flowers.length)],x:px,y:y+.14*s,z:pz,w:.18*s,h:.18*s,d:.18*s,tier:Math.floor(i/2)%4,ry:a,rz:0});}}
 return out;
}
function bladeGeometry(T){const p=[];for(let i=0;i<5;i++){const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),wx=-dz*.12,wz=dx*.12;const x=dx*.12,z=dz*.12;const A=[x-wx,0,z-wz],B=[x+wx,0,z+wz],C=[x+dx*.15-wx*.55,.48,z+dz*.15-wz*.55],D=[x+dx*.15+wx*.55,.48,z+dz*.15+wz*.55],E=[x+dx*.38,.92+(i%3)*.04,z+dz*.38];p.push(...A,...B,...C,...B,...D,...C,...C,...D,...E);}return geometry(T,p);}
function flowerGeometry(T){const p=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a),wx=-dz,wz=dx;p.push(0,0,0,dx*.4+wx*.23,.12,dz*.4+wz*.23,dx*.55,.24,dz*.55,0,0,0,dx*.55,.24,dz*.55,dx*.4-wx*.23,.12,dz*.4-wz*.23);}return geometry(T,p);}
function frondGeometry(T){const p=[];for(let i=0;i<5;i++){const a=i/5,b=(i+1)/5;const ya=.54*Math.sin(a*Math.PI)-a*.28,yb=.54*Math.sin(b*Math.PI)-b*.28;const wa=.19*Math.sin(a*Math.PI),wb=.19*Math.sin(b*Math.PI);for(const s of [-1,1])p.push(a,ya,0,a,ya-.045,s*wa,b,yb,0,a,ya-.045,s*wa,b,yb-.045,s*wb,b,yb,0);}return geometry(T,p);}
function geometry(T,p){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();g.computeBoundingSphere();return g;}
export function createNature(T){const groups=new Map(),meshes=[];const stats={trees:0,species:[0,0,0],patches:0,instances:0};let built=false;
 function queue(parts){if(built)throw new Error('Nature already built');for(const p of parts){const chunk=chunkKey(p.x,p.z),key=chunk+'|'+p.kind;if(!groups.has(key))groups.set(key,{chunk,kind:p.kind,parts:[]});groups.get(key).parts.push(p);stats.instances++;}}
 function tree(x,z,y=0){const t=treeParts(x,z,y);stats.trees++;stats.species[t.species]++;queue(t.parts);}
 function patch(x,z,w,d,y,flower=false){stats.patches++;queue(patchParts(x,z,w,d,y,flower));}
 function park(x,z,y=.21){for(const sx of [-1,1])for(const sz of [-1,1])patch(x+sx*5.1,z+sz*2.9,4.7,2.8,y);}
 function build(scene,chunkMeshes){if(built)throw new Error('Nature already built');built=true;const geometries={trunk:new T.CylinderGeometry(.32,.5,1,7),branch:new T.CylinderGeometry(.35,.5,1,5),crown:new T.IcosahedronGeometry(.5,1),frond:frondGeometry(T),grass:bladeGeometry(T),flower:flowerGeometry(T)};const mats={};for(const kind of Object.keys(geometries))mats[kind]=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,side:['frond','grass','flower'].includes(kind)?T.DoubleSide:T.FrontSide});const o=new T.Object3D();for(const {chunk,kind,parts} of groups.values()){parts.sort((a,b)=>a.tier-b.tier);const m=new T.InstancedMesh(geometries[kind],mats[kind],parts.length);const counts=[0,0,0,0];parts.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.ry,p.rz,'YXZ');o.scale.set(p.w,p.h,p.d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(p.color));for(let t=p.tier;t<4;t++)counts[t]++;});m.computeBoundingSphere();m.name='V16.4 nature '+kind;m.userData.staticChunk=chunk;m.userData.natureCounts=counts;m.receiveShadow=true;m.castShadow=natureCaster(kind);scene.add(m);chunkMeshes.push(m);meshes.push(m);}groups.clear();quality('medium');return meshes;}
 function quality(level){const t=NATURE_LEVELS[level]??1;for(const m of meshes){m.count=m.userData.natureCounts[t];m.visible=m.count>0;}}
 return {tree,patch,park,build,quality,stats,meshes};
}
