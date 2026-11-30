import {groundHeight,groundGrade} from './terrain.js';
// V16.7: local night lighting, with batched camera-facing lamp halos.
// Ground footprints are approximations, not screen-space reflections.
export const NIGHT_QUALITY=Object.freeze({low:{halos:0,pool:.12},medium:{halos:12,pool:.18},high:{halos:24,pool:.22},ultra:{halos:36,pool:.25}});
export function nightStrength(minutes){const m=((Number.isFinite(minutes)?minutes:720)%1440+1440)%1440;const t=Math.min(1,Math.max(0,m<720?(345-m)/60:(m-1065)/60));return t*t*(3-2*t);}
export function lampTint(p){return Math.abs(Math.round(p.x+p.z))%5===0?0xc9e8ff:0xffc57a;}
export function signBrightness(strength){return .92+.38*Math.min(1,Math.max(0,strength));}
export const STREET_LIGHTS=Object.freeze([-86,-64,-56,-34,-26,-4,4,26,34,56,64,86].flatMap(x=>[-64,-34,-4,26,56,86].map(z=>({x:x+.25,z,y:3.31}))));
export function nearestLamps(x,z,count=2,lamps=STREET_LIGHTS){return lamps.map((p,i)=>({p,i,d:(p.x-x)**2+(p.z-z)**2})).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,count).map(o=>o.p);}
export function createNightCinema(T,scene,extra=[]){
 const lamps=[...STREET_LIGHTS,...extra];
 const size=64,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const r=Math.hypot((x+.5)/size*2-1,(y+.5)/size*2-1),a=Math.max(0,1-r*r);const i=(y*size+x)*4;data.set([255,255,255,Math.round(255*a*a*a)],i);}
 const map=new T.DataTexture(data,size,size,T.RGBAFormat);map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2);
 const glowMat=(color,opacity)=>new T.MeshBasicMaterial({color,map,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const pools=new T.InstancedMesh(plane,glowMat(0xffffff,.20),lamps.length);pools.name='V16.7 mixed street lighting footprints';pools.visible=false;pools.renderOrder=2;
 const dummy=new T.Object3D();lamps.forEach((p,i)=>{dummy.position.set(p.x,.072+groundHeight(p.x,p.z),p.z);dummy.scale.set(10,1,9);dummy.updateMatrix();pools.setMatrixAt(i,dummy.matrix);pools.setColorAt(i,new T.Color(lampTint(p)));});pools.instanceMatrix.needsUpdate=true;pools.computeBoundingSphere();scene.add(pools);
 const halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),glowMat(0xffffff,.42),Math.min(NIGHT_QUALITY.ultra.halos,lamps.length));
 halos.name='V16.7 camera-facing lamp halos';halos.visible=false;halos.frustumCulled=false;halos.count=0;halos.renderOrder=4;scene.add(halos);
 let haloNear=[],haloX=Infinity,haloZ=Infinity,haloLimit=-1;
 const head=new T.Mesh(plane,glowMat(0xffe4b2,.24)),tail=new T.Mesh(plane,glowMat(0xff242a,.20));head.name='V12.6 headlight road spill';tail.name='V12.6 tail light road spill';for(const o of [head,tail]){o.visible=false;o.renderOrder=3;scene.add(o);}
 const shade=new T.Mesh(plane,new T.MeshBasicMaterial({map,color:0x090d13,transparent:true,opacity:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));shade.name='V12.6 vehicle contact shadow';shade.visible=false;shade.renderOrder=1;scene.add(shade);
 // The two existing real point lights are reused, limiting shader light count.
 let lastX=Infinity,lastZ=Infinity,near=[];
 function update({night,wet,level,position,car,bike,headlights,braking,indoors=false,lights=[],camera=null,strength=night?1:0}){
  const detailed=level!=='low',q=NIGHT_QUALITY[level]||NIGHT_QUALITY.medium;
  const power=indoors?0:Math.min(1,Math.max(0,strength));
  pools.visible=power>.015;pools.material.opacity=q.pool*power*(wet?1.45:1);
  halos.visible=power>.015&&q.halos>0&&Boolean(camera);halos.material.opacity=power*(wet?.57:.39);
  if(halos.visible){const cp=camera.position,limit=Math.min(q.halos,lamps.length);if(Math.hypot(cp.x-haloX,cp.z-haloZ)>2||limit!==haloLimit){haloNear=nearestLamps(cp.x,cp.z,limit,lamps);haloX=cp.x;haloZ=cp.z;haloLimit=limit;haloNear.forEach((p,i)=>halos.setColorAt(i,new T.Color(lampTint(p))));halos.instanceColor.needsUpdate=true;}
   halos.count=haloNear.length;haloNear.forEach((p,i)=>{dummy.position.set(p.x,p.y-.11,p.z);dummy.quaternion.copy(camera.quaternion);const size=wet?2.0:1.6;dummy.scale.set(size,size,1);dummy.updateMatrix();halos.setMatrixAt(i,dummy.matrix);});halos.instanceMatrix.needsUpdate=true;
  }else halos.count=0;
  if(Math.hypot(position.x-lastX,position.z-lastZ)>2||near.length!==lights.length){near=nearestLamps(position.x,position.z,lights.length,lamps);lastX=position.x;lastZ=position.z;}lights.forEach((l,i)=>{const p=near[i];if(!p)return;l.position.set(p.x,p.y-.15,p.z);l.intensity=power*(detailed?22:10);l.color.setHex(lampTint(p));l.distance=14;l.decay=2;});
  const yaw=car.rotation.y,dx=-Math.sin(yaw),dz=-Math.cos(yaw),length=bike?1.65:3.2;
  head.visible=night&&headlights&&!indoors;tail.visible=night&&(headlights||braking)&&!indoors;shade.visible=detailed&&!indoors;
  head.material.opacity=wet?.37:.23;tail.material.opacity=braking?.39:wet?.26:.15;
  const place=(o,offset,w,d,y)=>{const x=car.position.x+dx*offset,z=car.position.z+dz*offset,g=groundGrade(x,z);o.position.set(x,y+groundHeight(x,z),z);o.rotation.order='YXZ';o.rotation.set(-Math.atan(g*Math.sin(yaw)),yaw,Math.atan(g*Math.cos(yaw)),'YXZ');o.scale.set(w,1,d);};
  place(head,length+2,bike?3.3:5.4,7,.077);place(tail,-length,bike?1.2:2.6,bike?2.3:3.8,.078);place(shade,0,bike?1.35:2.9,bike?2.7:5.2,.068);
 }
 return {pools,halos,head,tail,shade,update,map,stats:{lamps:lamps.length}};
}
// A locally generated night environment texture, with warm window strips and cool sky.
export function makeNightEnvironment(T){const faces=[];for(let face=0;face<6;face++){const c=document.createElement('canvas');c.width=c.height=128;const p=c.getContext('2d');for(let y=0;y<128;y++){const v=y/127;const sky=face===2?1:face===3?0:1-v;p.fillStyle=`rgb(${Math.round(15+sky*21)},${Math.round(20+sky*29)},${Math.round(28+sky*47)})`;p.fillRect(0,y,128,1);}if(face!==2&&face!==3){for(let i=0;i<7;i++){const x=4+i*18,y=60+(i%3)*7;p.fillStyle='#987243';p.fillRect(x,y,10,19);p.fillStyle='#ffe0a0';p.fillRect(x+2,y+2,5,12);}p.fillStyle='#ffedbd';p.fillRect(24,30,12,4);}faces.push(c);}const cube=new T.CubeTexture(faces);cube.colorSpace=T.SRGBColorSpace;cube.needsUpdate=true;return cube;}
