// V16.5: solar illumination with a player-local, texel-stabilized shadow camera.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const SHADOW_PRESETS={low:{size:0,range:24},medium:{size:512,range:26},high:{size:1024,range:38},ultra:{size:1024,range:48}};
export function solarLighting(minutes,weather='clear',style='realistic'){
 const m=((Number.isFinite(minutes)?minutes:720)%1440+1440)%1440;
 // Match the existing 05:00–18:30 day phases; preserve world clock and schedules.
 const p=clamp((m-300)/810),day=m>=300&&m<=1110,angle=p*Math.PI;
 const altitude=day?Math.sin(angle):0,twilight=day?smooth(0,.24,altitude):0;
 const warm=day?1-smooth(.08,.6,altitude):0;
 const cloud=({clear:1,cloudy:.72,rain:.48,fog:.55})[weather]??1;
 const x=-Math.cos(angle),y=Math.max(.075,altitude*.92),z=.32;
 const n=Math.hypot(x,y,z),moon=[.42,.66,-.62],mn=Math.hypot(...moon);
 const direction=day?[x/n,y/n,z/n]:moon.map(v=>v/mn);
 const styleGain=style==='cinematic'?1.08:style==='vibrant'?1.1:1;
 return {direction,daylight:altitude,nightBlend:1-twilight,warm,
  direct:day?(.58*(1-twilight)+2.9*twilight*cloud)*styleGain:.58,
  ambient:.95+twilight*.45*Math.max(.65,cloud),
  shadowStrength:day?smooth(.12,.28,altitude)*cloud:0,
  contactOpacity:.20-.12*smooth(.12,.28,altitude)*cloud,
  exposure:1.06+.12*(1-twilight)+(style==='vibrant'?.14:style==='cinematic'?-.04:0)*twilight};
}
// Restrict shadow casters to substantive shapes; windows, paint markings and facade trim stay receivers.
export function structuralCaster(w,h,d){return h>=.85&&Math.min(w,d)>=.28&&w*d>=.18;}
export function natureCaster(kind){return ['trunk','branch','crown','frond'].includes(kind);}
export function markActorShadows(root){root.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshPhysicalMaterial)){o.castShadow=true;o.receiveShadow=true;}}});}
export function createSolarRig(T,scene,sun,ambient,renderer,contactMaterial){
 const dir=new T.Vector3(0,1,0),right=new T.Vector3(),vertical=new T.Vector3(),anchor=new T.Vector3(),up=new T.Vector3(0,1,0);
 const dayColor=new T.Color(0xfff1dc),warmColor=new T.Color(0xffad69),moonColor=new T.Color(0x9eb7ff),skyDay=new T.Color(0xc8e4ff),skyNight=new T.Color(0xa3b5dd),groundDay=new T.Color(0xb3a38c),groundNight=new T.Color(0x64697a);
 scene.add(sun.target);let current=solarLighting(720),preset=SHADOW_PRESETS.medium,enabled=false;
 sun.shadow.camera.near=1;sun.shadow.camera.far=220;sun.shadow.bias=-.00012;sun.shadow.normalBias=.035;
 function configure(minutes,weather,style,level,indoors=false){
  current=solarLighting(minutes,weather,style);dir.fromArray(current.direction);preset=SHADOW_PRESETS[level]||SHADOW_PRESETS.medium;
  enabled=Boolean(preset.size&&current.shadowStrength>.03&&!indoors);
  sun.color.copy(dayColor).lerp(warmColor,current.warm).lerp(moonColor,current.nightBlend*.85);
  ambient.color.copy(skyDay).lerp(skyNight,current.nightBlend);ambient.groundColor.copy(groundDay).lerp(groundNight,current.nightBlend);
  sun.intensity=current.direct;ambient.intensity=current.ambient;renderer.toneMappingExposure=current.exposure;
  renderer.shadowMap.enabled=enabled;sun.castShadow=enabled;
  if(preset.size&&sun.shadow.mapSize.x!==preset.size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(preset.size,preset.size);}
  const c=sun.shadow.camera,r=preset.range;if(c.right!==r){c.left=c.bottom=-r;c.right=c.top=r;c.updateProjectionMatrix();}
  if(contactMaterial)contactMaterial.opacity=enabled?current.contactOpacity:.22;
  return current;
 }
 function follow(position){
  anchor.copy(position);
  // Snap in light-space, not world XZ, to reduce shadow shimmer while walking.
  if(enabled){right.crossVectors(up,dir).normalize();vertical.crossVectors(dir,right).normalize();const step=2*preset.range/preset.size;
   const x=anchor.dot(right),y=anchor.dot(vertical);anchor.addScaledVector(right,Math.round(x/step)*step-x);anchor.addScaledVector(vertical,Math.round(y/step)*step-y);}
  sun.target.position.copy(anchor);sun.position.copy(anchor).addScaledVector(dir,110);
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();
 }
 return {configure,follow,direction:dir,get state(){return {...current,enabled,mapSize:enabled?preset.size:0,range:preset.range};}};
}
