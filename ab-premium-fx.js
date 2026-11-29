// V17.0: cosmetic game-only AB effects. No changes to physical vehicle mechanics.
export const AB_RGB=Object.freeze([0xff2438,0xff8b23,0xffe63a,0x39ff68,0x24d9ff,0x366cff,0xc349ff]);
const rigs=new WeakMap();
export function abLightState(time,{headlights=false,driving=false,braking=false,signal='off'}={}){
 const t=Number.isFinite(time)?Math.max(0,time):0;
 const rgb=AB_RGB[Math.floor(t/860)%AB_RGB.length],flip=Math.floor(t/1500)%2;
 const blink=Math.floor(t/430)%2===0;
 return {tail:braking?0xff183b:rgb,tailOn:braking||headlights||driving,tailPower:braking?3.6:2.5,signalColor:rgb,left:blink&&(signal==='left'||signal==='hazard'),right:blink&&(signal==='right'||signal==='hazard'),eyes:flip?[0xff233e,0x29aaff]:[0x29aaff,0xff233e],eyesOn:headlights};
}
export function attachABEffects(T,root){
 if(root?.userData?.kind!=='ab'||root.userData.imported)return null;
 if(rigs.has(root))return rigs.get(root);
 const tails=[],signals=[],eyes=[];
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;if(o.name.startsWith('Taillamp_')||o.name==='RearLens')tails.push(o);else if(o.name.startsWith('Signal_'))signals.push(o);});
 // Local lens anchors are derived from the existing fictional model's lamp geometry.
 for(const side of [-1,1]){
  const lamp=root.getObjectByName('Headlamp_'+side);if(!lamp)continue;
  lamp.geometry.computeBoundingBox();const bounds=lamp.geometry.boundingBox,center=bounds.getCenter(new T.Vector3());
  root.updateMatrixWorld(true);lamp.localToWorld(center);root.worldToLocal(center);
  const g=new T.Group();g.name='AB_OwlProjector_'+side;g.position.copy(center);g.position.z-=.023;root.add(g);
  const dark=new T.MeshStandardMaterial({color:0x111827,roughness:.25,metalness:.45});
  const ringMat=new T.MeshStandardMaterial({color:0x203c5b,emissive:0x000000,roughness:.24});
  const eyeMat=new T.MeshStandardMaterial({color:0x192433,emissive:0x000000,roughness:.22});
  const mount=new T.Mesh(new T.SphereGeometry(1,12,8),dark);mount.scale.set(.036,.036,.014);g.add(mount);
  const ring=new T.Mesh(new T.TorusGeometry(.027,.004,6,24),ringMat);ring.position.z=-.014;g.add(ring);
  const lens=new T.Mesh(new T.SphereGeometry(1,12,8),eyeMat);lens.scale.set(.022,.023,.009);lens.position.z=-.015;g.add(lens);
  const pupil=new T.Mesh(new T.SphereGeometry(1,10,6),dark);pupil.scale.set(.006,.017,.005);pupil.position.z=-.023;g.add(pupil);
  eyes.push({side,ring,lens});
 }
 const flame=new T.Group();flame.name='AB_BackfireVFX';const tip=root.getObjectByName('AB_ExhaustTip');if(tip)flame.position.copy(tip.position);else flame.position.set(.194,.404,.856);flame.position.z+=.014;root.add(flame);
 const layers=[];
 for(const [color,w,len,opacity] of [[0xff4514,.045,.20,.75],[0xffa72a,.029,.15,.9],[0xfff1a0,.015,.085,1]]){
  const m=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const o=new T.Mesh(new T.SphereGeometry(1,10,7),m);o.scale.set(w,w,len/2);o.position.z=len/2;flame.add(o);layers.push({mesh:o,opacity});
 }
 flame.visible=false;
 const original=new Map([...tails,...signals,...eyes.flatMap(e=>[e.ring,e.lens])].map(o=>[o,o.material.color.getHex()]));
 const rig={tails,signals,eyes,flame,layers,original,until:-Infinity,start:0,variant:0};rigs.set(root,rig);return rig;
}
export function updateABEffects(root,time,opts={},event=null){
 const rig=rigs.get(root);if(!rig)return false;
 const state=abLightState(time,opts);
 const glow=(o,color,on,power)=>{const m=o.material;m.color.setHex(on?color:rig.original.get(o));m.emissive?.setHex(on?color:0);m.emissiveIntensity=on?power:0;};
 for(const o of rig.tails)glow(o,state.tail,state.tailOn,state.tailPower);
 for(const o of rig.signals)glow(o,state.signalColor,o.userData.side<0?state.left:state.right,3.8);
 for(const e of rig.eyes){const c=state.eyes[e.side<0?0:1];glow(e.ring,c,state.eyesOn,3.5);glow(e.lens,c,state.eyesOn,2.2);}
 if(!opts.active){rig.until=-Infinity;rig.flame.visible=false;return true;}
 if(event){rig.start=time;rig.until=time+150;rig.variant=event.variant||0;}
 const remain=Math.max(0,Math.min(1,(rig.until-time)/150));rig.flame.visible=remain>0;
 if(rig.flame.visible){const envelope=.45+.55*Math.sin(Math.PI*remain/2);rig.flame.scale.setScalar(envelope);rig.flame.scale.z*=.85+rig.variant*.075;for(const l of rig.layers)l.mesh.material.opacity=l.opacity*Math.min(1,remain*2);}
 return true;
}
export function hasABEffects(root){return rigs.has(root);}
export function vehicleLampList(root){const list=[];root?.traverse(o=>{if(o.isMesh&&/^(Headlamp_|Taillamp_|Signal_)/.test(o.name))list.push(o);});return list;}

// Imported AB160: independent cosmetic flash, no modification of imported lamp materials.
// This effect is an authored game visual, not a simulation of physical combustion.
const importedFlashes=new WeakMap();
export function attachImportedABFlash(T,root){
 if(root?.userData?.kind!=='ab'||!root.userData.imported)return null;
 if(importedFlashes.has(root))return importedFlashes.get(root);
 const g=new T.Group();g.name='AB_ImportedArcadeFlash';root.updateMatrixWorld(true);
 const anchor=root.getObjectByName('AB_ExhaustTip')||root.getObjectByName('ExhaustTip');
 if(anchor){g.position.copy(root.worldToLocal(anchor.getWorldPosition(new T.Vector3())));}
 else g.position.set(.22,.36,.84);
 const m=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xffbd65,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 m.scale.set(.065,.065,.12);g.add(m);g.visible=false;root.add(g);const state={g,m,until:-Infinity};importedFlashes.set(root,state);return state;
}
export function updateImportedABFlash(root,time,active,event=null){
 const state=importedFlashes.get(root);if(!state)return;
 if(!active){state.until=-Infinity;state.g.visible=false;return;}
 if(event)state.until=time+100;
 const fade=Math.max(0,Math.min(1,(state.until-time)/100));state.g.visible=fade>0;state.m.material.opacity=.65*fade;state.g.scale.setScalar(.55+.45*fade);
}
export function disposeImportedABFlash(root){
 const state=importedFlashes.get(root);if(!state)return;root.remove(state.g);state.m.geometry.dispose();state.m.material.dispose();importedFlashes.delete(root);
}
