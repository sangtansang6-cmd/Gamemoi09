import assert from 'node:assert/strict';
import {townhouseEligible,townhouseParts,buildTownhouse} from '../vietnam-townhouses.js';
import {defaultProfile,serializeSave,migrateSave} from '../save.js';
import {buyHome,hasHome,setHomeLock,homeLocked} from '../housing.js';
import {planTaxi,settleTaxi} from '../taxi-service.js';
import {TRACK_GATES,newTrial,stepTrial,recordTrial,TRACK} from '../race-track.js';
import {surfacePixels} from '../surface-textures.js';
import {readFileSync,existsSync} from 'node:fs';
let blocks=0,parts=0,lit=0;
for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
 if((i+j+8)%4===0)continue;
 const outer=Math.abs(i)>=2||Math.abs(j)>=2, height=i===2&&j===2?42:i===2&&j===-3?34:outer?12+((i*17+j*13+160)%20):5+((i*17+j*13+100)%12);
 const b={x:i*30+15,z:j*30+15,height,i,j,shop:(i===-1||i===0)&&j>=-2&&j<=1};const ps=townhouseParts(b);
 if(!townhouseEligible(i,j,height)){assert.equal(ps.length,0);continue;}
 blocks++;parts+=ps.length;assert.deepEqual(ps,townhouseParts(b));
 for(const p of ps){assert([p.x,p.y,p.z,p.w,p.h,p.d].every(Number.isFinite));assert(p.w>0&&p.h>0&&p.d>0);assert(Math.abs(p.x-b.x)+p.w/2<9.1&&Math.abs(p.z-b.z)+p.d/2<9.1);if(p.tag==='night-window')lit++;
 if(b.shop&&p.y-p.h/2<4.05-1e-7){const v=(p.x-b.x)*(i===-1?1:-1)+p.w/2;assert(v<7.7||Math.abs(p.z-b.z)>7.2,`shop overlap ${p.tag}`);}}
 let day=0,night=0;assert.equal(buildTownhouse(()=>day++,b,()=>night++),ps.length);assert.equal(day+night,ps.length);assert.equal(night,ps.filter(p=>p.tag==='night-window').length);
}
assert(blocks>0&&lit>0);console.log(`PASS townhouses: ${blocks} blocks, ${parts} parts, ${lit} illuminated panes`);
const profile=defaultProfile();profile.cash=9999;profile.owned=[0,1];profile.car=1;assert(buyHome(profile,'house').ok);assert(setHomeLock(profile.life.housing,'house',true));profile.raceTrack.best[1]=42.25;const saved=migrateSave(serializeSave(profile),10,10).profile;assert.equal(saved.cash,8199);assert.deepEqual(saved.owned,[0,1]);assert(hasHome(saved.life.housing,'house')&&homeLocked(saved.life.housing,'house'));assert.equal(saved.raceTrack.best[1],42.25);console.log('PASS save, property, owned vehicles, race records');
const plan=planTaxi({x:0,z:0},{x:0,z:60},{x:30,z:0},()=>true);assert(plan&&plan.fare>0);const ride={phase:'arrived',fare:plan.fare,paid:false},cash=saved.cash;assert(settleTaxi(saved,ride));assert(!settleTaxi(saved,ride));assert.equal(saved.cash,cash-plan.fare);console.log('PASS taxi plan and one-time payment');
const trial=newTrial();for(let i=0;i<TRACK.laps;i++)for(const g of TRACK_GATES)stepTrial(trial,g,.1);assert(trial.done&&recordTrial({best:{}},0,trial));console.log('PASS closed circuit checkpoints');
assert.equal(surfacePixels('asphalt').color.length,256*256*4);assert.equal(surfacePixels('pavers').height.length,256*256*4);console.log('PASS surfaces');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');assert(sw.includes('v2002-ab-reference'));assert(sw.includes('./vietnam-townhouses.js'));for(const [,path] of sw.matchAll(/'\.\/([^']+)'/g))if(!path.includes('?'))assert(existsSync(new URL('../'+path,import.meta.url)),path);console.log('PASS cache assets present');

// V16.3: use the bundled Three.js classes, not material mocks.
const T=await import('../three.module.js');
const {architectureKind,architecturePixels,createArchitectureMaterials,ARCHITECTURE_KINDS}=await import('../architecture-materials.js');
const arch=createArchitectureMaterials(T),counts=Object.fromEntries(ARCHITECTURE_KINDS.map(k=>[k,0]));
for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
 if((i+j+8)%4===0)continue;
 const outer=Math.abs(i)>=2||Math.abs(j)>=2,height=i===2&&j===2?42:i===2&&j===-3?34:outer?12+((i*17+j*13+160)%20):5+((i*17+j*13+100)%12);
 buildTownhouse((c,x,y,z,w,h,d,tag)=>{const kind=architectureKind(tag);assert(kind,tag);counts[kind]++;},{x:i*30+15,z:j*30+15,height,i,j,shop:(i===-1||i===0)&&j>=-2&&j<=1});
}
assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),parts-lit);
for(const kind of ARCHITECTURE_KINDS){assert(counts[kind]>0);const m=arch.get(kind);assert(m.isMeshStandardMaterial);assert.equal(arch.get(kind),m);assert.equal(m.transparent,false);assert.equal(m.depthWrite,true);
 if(kind==='glass'){assert.equal(m.map,null);assert(m.roughness<.3);continue;}
 const p=architecturePixels(kind);assert.equal(p.color.length,128*128*4);assert.deepEqual(p,architecturePixels(kind));assert(new Set(p.color).size>15);assert.equal(m.map.colorSpace,T.SRGBColorSpace);assert.equal(m.bumpMap,null);assert.equal(m.map.wrapS,T.RepeatWrapping);
 const shader={vertexShader:T.ShaderLib.standard.vertexShader};m.onBeforeCompile(shader);assert(shader.vertexShader.includes('tqArchWorld'));assert(shader.vertexShader.includes('instanceMatrix * tqArchPos'));assert(shader.vertexShader.includes('vBumpMapUv = tqArchUV'));assert.equal(m.customProgramCacheKey(),`tq-arch-${kind}`);
}
for(const level of ['high','ultra','low','medium']){arch.quality(level);for(const k of ARCHITECTURE_KINDS){const m=arch.get(k);assert.equal(Boolean(m.bumpMap),k!=='glass'&&['high','ultra'].includes(level));}}
assert(sw.includes('./architecture-materials.js'));console.log('PASS architectural material assignment:',JSON.stringify(counts));console.log('PASS deterministic textures, material reuse, quality switching, shader hook and PWA integration');

// V16.4: exercise actual Three.js instancing and chunk integration, including four quality levels.
const {createNature,treeParts,patchParts,NATURE_LEVELS}=await import('../nature.js');
const {createStaticChunkIndex,chunkKey}=await import('../streaming.js');
const {buildExpansion}=await import('../expansion-world.js');
const {buildCountryside}=await import('../countryside-world.js');
const {groundHeight}=await import('../terrain.js');
const nature=createNature(T),scene=new T.Scene(),meshList=[];
for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4===0){const x=i*30+15,z=j*30+15;nature.park(x,z,.206);for(const side of [-6,6])for(const dz of [-5,5])nature.tree(x+side,z+dz,.205);for(const s of [-1,1])for(const dz of [-7.5,7.5])nature.patch(x+s*4.5,z+dz,5,1.25,.245,true);}
for(let z=-90;z<=90;z+=8)nature.tree(-95,z,.11);
const noop=()=>{};const host={part:noop,night:noop,chunk:noop,solid:noop,sign:noop,tree:nature.tree,park:(x,z)=>nature.park(x,z,.241)};
buildExpansion(host);buildCountryside({...host,tree:(x,z)=>nature.tree(x,z,groundHeight(x,z)),surface:noop});
for(const [x,z,base] of [[-95,-90,.11],[378,-45,groundHeight(378,-45)],[15,15,.205]]){const t=treeParts(x,z,base);assert.deepEqual(t,treeParts(x,z,base));for(const p of t.parts){assert([p.x,p.y,p.z,p.w,p.h,p.d,p.ry,p.rz].every(Number.isFinite));assert(p.y>=base);assert(Math.abs(p.x-x)<1&&Math.abs(p.z-z)<1);}}
const bed=patchParts(15,15,5,1.25,.245,true);assert.deepEqual(bed,patchParts(15,15,5,1.25,.245,true));assert(bed.some(p=>p.kind==='flower'));for(const p of bed){assert(Math.abs(p.x-15)+p.w/2<=2.5);assert(Math.abs(p.z-15)+p.d/2<=.625);}
nature.build(scene,meshList);assert(nature.stats.species.every(v=>v>0));assert.equal(meshList.length,nature.meshes.length);assert(meshList.every(m=>m.isInstancedMesh&&m.boundingSphere&&m.userData.staticChunk&&m.instanceColor));
const natureCounts={};for(const level of Object.keys(NATURE_LEVELS)){nature.quality(level);natureCounts[level]=meshList.reduce((n,m)=>n+m.count,0);for(const m of meshList){assert.equal(m.visible,m.count>0);assert.equal(m.count,m.userData.natureCounts[NATURE_LEVELS[level]]);}}
assert(natureCounts.low<natureCounts.medium&&natureCounts.medium<natureCounts.high&&natureCounts.high<natureCounts.ultra);assert.equal(natureCounts.ultra,nature.stats.instances);
const index=createStaticChunkIndex(meshList,scene),key=chunkKey(-95,-90);index.sync([key]);assert(scene.children.every(m=>m.userData.staticChunk===key));assert(scene.children.length>0);index.sync([]);assert.equal(scene.children.length,0);index.sync([key]);assert(scene.children.length>0);
assert(sw.includes('./nature.js'));const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(game.includes('nature.build(scene,staticChunkMeshes)')&&game.includes('nature.quality('));console.log('PASS nature placement, instancing, quality natureCounts, streaming and PWA:',JSON.stringify({stats:nature.stats,natureCounts,batches:meshList.length}));

// V16.5: verify real Three.js light/target matrices, casting policy and all quality settings.
const {solarLighting,createSolarRig,structuralCaster,natureCaster,markActorShadows,SHADOW_PRESETS}=await import('../lighting.js');
const morning=solarLighting(450),midday=solarLighting(705),evening=solarLighting(960),midnight=solarLighting(0);
assert(morning.direction[0]<0&&evening.direction[0]>0&&midday.direction[1]>morning.direction[1]);
assert(midday.direct>midnight.direct&&midnight.shadowStrength===0&&midday.warm<morning.warm);
assert(solarLighting(705,'rain').direct<midday.direct&&solarLighting(705,'fog').shadowStrength<midday.shadowStrength);
for(let minute=0;minute<1440;minute++){const v=solarLighting(minute);assert(Math.abs(Math.hypot(...v.direction)-1)<1e-9);assert(v.nightBlend>=0&&v.nightBlend<=1&&v.direct>0&&v.ambient>0);}
assert.deepEqual(solarLighting(-10),solarLighting(1430));assert(solarLighting(300).nightBlend===1&&solarLighting(1110).nightBlend>.999);
const lightScene=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight(),renderer={shadowMap:{enabled:false}},contact=new T.MeshBasicMaterial();lightScene.add(sun,hemi);
const solar=createSolarRig(T,lightScene,sun,hemi,renderer,contact);assert.equal(sun.target.parent,lightScene);
for(const [level,preset] of Object.entries(SHADOW_PRESETS)){solar.configure(705,'clear','realistic',level);assert.equal(renderer.shadowMap.enabled,Boolean(preset.size));assert.equal(sun.castShadow,Boolean(preset.size));assert.equal(solar.state.mapSize,preset.size);assert.equal(sun.shadow.camera.right,preset.range);if(preset.size)assert.equal(sun.shadow.mapSize.x,preset.size);}
solar.configure(705,'clear','realistic','high');solar.follow(new T.Vector3(210,7,-60));const delta=sun.position.clone().sub(sun.target.position);assert(delta.clone().normalize().distanceTo(solar.direction)<1e-9);assert(Math.abs(delta.length()-110)<1e-8);assert(sun.target.position.distanceTo(new T.Vector3(210,7,-60))<.11);
sun.shadow.updateMatrices(sun);assert(sun.shadow.matrix.elements.every(Number.isFinite));const previous=sun.target.position.clone();solar.follow(new T.Vector3(-400,9,300));assert(sun.target.position.distanceTo(previous)>600);assert(sun.position.clone().sub(sun.target.position).normalize().distanceTo(solar.direction)<1e-9);
solar.configure(705,'clear','realistic','high',true);assert(!sun.castShadow&&!renderer.shadowMap.enabled&&contact.opacity===.22);solar.configure(0,'clear','realistic','ultra');assert(!renderer.shadowMap.enabled);solar.configure(705,'clear','realistic','medium');assert(renderer.shadowMap.enabled&&contact.opacity<.22);
assert(structuralCaster(15,10,15)&&!structuralCaster(9,.04,195)&&!structuralCaster(.07,2,2));assert(natureCaster('crown')&&!natureCaster('grass'));for(const m of nature.meshes){assert.equal(m.castShadow,natureCaster(m.name.split(' ').at(-1)));assert(m.receiveShadow);}
const actor=new T.Group(),bodyMesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),disk=new T.Mesh(new T.CircleGeometry(),new T.MeshBasicMaterial());actor.add(bodyMesh,disk);markActorShadows(actor);assert(bodyMesh.castShadow&&bodyMesh.receiveShadow&&!disk.castShadow);
assert(sw.includes('./lighting.js'));assert(game.includes('solarRig.follow(camera.position)')&&game.includes('mesh.castShadow=casts;mesh.receiveShadow=true')&&game.includes('sun:solarRig.direction'));
console.log('PASS solar cycle (1440 minutes), weather attenuation, quality, local shadow matrices, indoor/night disable, caster filtering and PWA');

// V16.6 weather state, geometry and real Three.js materials, no WebGL required.
const {createWeatherState,stepWeather,puddleSites,puddlePixels,createWeatherRig,WEATHER_QUALITY}=await import('../weather.js');
const {createSurfaceTextures}=await import('../surface-textures.js');
const ws=createWeatherState('clear');assert.equal(ws.wet,0);for(let i=0;i<100;i++)stepWeather(ws,'rain',.1);assert(ws.rain>.99&&ws.wet>.8&&ws.wet<1&&ws.fog>.01);const wet=ws.wet;for(let i=0;i<100;i++)stepWeather(ws,'clear',.1);assert(ws.rain<.01&&ws.wet<wet&&ws.wet>.5);for(let i=0;i<150;i++)stepWeather(ws,'fog',.1);assert(ws.fog>.023);const before={...ws};stepWeather(ws,'rain',-1);assert.deepEqual(ws,before);
const sites=puddleSites();assert.equal(sites.length,168);assert.deepEqual(sites,puddleSites());for(const p of sites){const a=p.yaw?p.z:p.x,b=p.yaw?p.x:p.z;assert(Math.abs(a-Math.round(a/30)*30)+p.w/2<4.5);assert(Math.abs(b-Math.round(b/30)*30)-p.d/2>5);}
const pix=puddlePixels();assert.equal(pix.length,64*64*4);assert.equal(pix[3],0);assert(pix[(32*64+32)*4+3]>240);
const weatherScene=new T.Scene(),rig=createWeatherRig(T,weatherScene,'rain');const cam=new T.Vector3(0,3,30);for(const [level,q] of Object.entries(WEATHER_QUALITY)){rig.update({mode:'rain',dt:.045,level,camera:cam});assert(rig.rain.visible);assert.equal(rig.rain.geometry.drawRange.count,q.rain*2);assert.equal(rig.puddles.count,q.puddles);assert.equal(rig.puddles.visible,q.puddles>0);assert(rig.rain.geometry.attributes.position.array.slice(0,q.rain*6).every(Number.isFinite));}assert.equal(weatherScene.children.length,2);
rig.update({mode:'rain',dt:.045,level:'ultra',camera:new T.Vector3(370,9,0),indoors:true});assert(!rig.rain.visible&&!rig.puddles.visible);rig.update({mode:'rain',dt:.045,level:'high',camera:new T.Vector3(370,9,0)});assert(rig.rain.position.y>=groundHeight(370,0));
const sh={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};rig.puddles.material.onBeforeCompile(sh);assert(sh.fragmentShader.includes('tqWave')&&sh.fragmentShader.includes('vMapUv'));assert.equal(sh.uniforms.tqRainAmount,rig.uniforms.tqRainAmount);
const surface=createSurfaceTextures(T),asphalt=surface.attach(new T.MeshStandardMaterial({color:0xababab,roughness:.8}),'asphalt'),paver=surface.attach(new T.MeshStandardMaterial({roughness:.8}),'pavers');const dry=asphalt.color.clone();surface.wetness(1);assert(asphalt.roughness<paver.roughness&&asphalt.roughness<.3&&asphalt.color.r<dry.r);surface.wetness(0);assert.equal(asphalt.roughness,.8);assert(asphalt.color.equals(dry));
assert(sw.includes('./weather.js')&&game.includes('weatherRig.update(')&&game.includes('surfaceTextures.wetness(weather.wet)')&&!game.includes('rainField'));
console.log('PASS V16.6: wet/dry transitions, fog, 168 sites, rain geometry 4 levels, indoor masking, ripple shader hook, shared surface wetness, cache integration');

// V16.7: actual Three.js objects, local lamp selection, quality and twilight transitions.
const {createNightCinema,nightStrength,signBrightness,lampTint,nearestLamps,STREET_LIGHTS,NIGHT_QUALITY}=await import('../night-cinema.js');
const {EXTRA_LAMPS}=await import('../city-life.js');
assert.equal(nightStrength(0),1);assert.equal(nightStrength(720),0);assert.equal(nightStrength(315),.5);assert.equal(nightStrength(1095),.5);assert.equal(nightStrength(-1),nightStrength(1439));
for(let m=0;m<1440;m++){const v=nightStrength(m);assert(v>=0&&v<=1);assert(signBrightness(v)>=.92&&signBrightness(v)<=1.3);}
const allLamps=[...STREET_LIGHTS,...EXTRA_LAMPS];assert.equal(new Set(allLamps.map(p=>`${p.x},${p.z}`)).size,allLamps.length);assert.equal(new Set(allLamps.map(lampTint)).size,2);
const ns=new T.Scene(),nc=createNightCinema(T,ns,EXTRA_LAMPS),nl=[new T.PointLight(),new T.PointLight()],np=new T.Vector3(0,0,0),ncar=new T.Group(),ncam=new T.PerspectiveCamera();ncam.position.set(0,4,0);ncam.lookAt(0,1,10);
const updateNight=(o={})=>nc.update({night:true,wet:false,level:'high',position:np,car:ncar,bike:false,headlights:true,braking:false,lights:nl,camera:ncam,...o});
for(const [level,q] of Object.entries(NIGHT_QUALITY)){updateNight({level});assert.equal(nc.halos.count,q.halos);assert.equal(nc.halos.visible,q.halos>0);assert.equal(nc.pools.count,allLamps.length);assert.equal(nc.pools.material.opacity,q.pool);assert(nl.every(l=>l.intensity>0));}
const mat=new T.Matrix4();nc.halos.getMatrixAt(0,mat);const nearLamp=nearestLamps(0,0,1,allLamps)[0];assert(Math.abs(mat.elements[12]-nearLamp.x)<.00001&&Math.abs(mat.elements[14]-nearLamp.z)<.00001);
const dryOpacity=nc.pools.material.opacity;updateNight({level:'ultra',wet:true});assert(nc.pools.material.opacity>dryOpacity);nc.halos.getMatrixAt(0,mat);assert(Math.abs(new T.Vector3().setFromMatrixColumn(mat,0).length()-2)<.00001);
updateNight({indoors:true});assert(!nc.pools.visible&&!nc.halos.visible&&nl.every(l=>l.intensity===0));updateNight({night:false,strength:0});assert(!nc.pools.visible&&!nc.halos.visible);updateNight({night:false,strength:.5});assert(nc.pools.visible&&nl.every(l=>l.intensity===11));
np.set(220,0,60);ncam.position.set(220,4,60);updateNight();const closest=nearestLamps(220,60,2,allLamps);assert(nl.every((l,i)=>Math.abs(l.position.x-closest[i].x)<1e-8));nc.halos.getMatrixAt(0,mat);assert(Math.abs(mat.elements[12]-closest[0].x)<.0001);
assert(game.includes('strength:nightStrength(liveWorld.minutes)')&&game.includes('illuminatedSigns.add(mesh.material)')&&game.includes('mesh.material.opacity=nightPower'));assert(sw.includes('./night-cinema.js'));
console.log(`PASS V16.7: ${allLamps.length} unique lamp sites, mixed tints, two reused point lights, 0/12/24/36 halos, wet boost, twilight, indoor mask, local camera tracking, signs and PWA`);
assert(readFileSync(new URL('../save-center-ui.js',import.meta.url),'utf8').includes('tuyen-quang-city-v2002-ab-reference'));console.log('PASS save center and service worker cache names match');

// V16.8: actual Three.js geometry and uniforms, all sites and all quality levels.
const {createWaterWorld,WATER_SITES,WATER_QUALITY,waterState}=await import('../water.js');
const {createScenicWorld}=await import('../scenic-v11.js');
const {WORLD_BOUNDS}=await import('../city-life.js');
const {STREAM_X,STREAM_HALF,ruralWaterClear}=await import('../countryside.js');
const waterScene=new T.Scene(),scenic=createScenicWorld(T,waterScene),water=scenic.waterWorld;
assert.equal(water.entries.length,5);assert.equal(waterScene.children.length,7);assert.equal(scenic.water,water.entries[0].mesh);
assert(WATER_SITES[0].x+WATER_SITES[0].w/2<WORLD_BOUNDS.minX);
assert.equal(WATER_SITES[1].x,STREAM_X);assert.equal(WATER_SITES[1].w,STREAM_HALF*2);assert(!ruralWaterClear(300,20,.3));assert(ruralWaterClear(300,0,.3));
assert(WATER_SITES[2].z-WATER_SITES[2].d/2-2>WORLD_BOUNDS.maxZ);
const fog=new T.FogExp2(0x99aabb,.018),waterSun=new T.Vector3(1,2,3),sky=new T.Color(0x789abc),lightColor=new T.Color(0xffc890);
for(const [level,q] of Object.entries(WATER_QUALITY)){
 scenic.update({elapsed:95,daylight:.4,nightBlend:.6,warm:.8,rain:.7,sun:waterSun,lightColor,sky,fog,level});
 for(const e of water.entries){const m=e.mesh;assert(m.visible&&m.material.isShaderMaterial);assert.equal(m.geometry,e.geos[q.detail?1:0]);assert.equal(m.material.uniforms.detail.value,q.detail);assert.equal(m.material.uniforms.amplitude.value,q.amplitude);assert.equal(m.material.uniforms.rain.value,.7);assert.equal(m.material.uniforms.night.value,.6);assert(m.material.uniforms.sunDir.value.distanceTo(waterSun.clone().normalize())<1e-9);assert(m.material.uniforms.skyColor.value.equals(sky));assert.equal(m.material.uniforms.fogDensity.value,.018);assert(m.geometry.attributes.position.array.every(Number.isFinite));assert(m.material.fragmentShader.includes('reflect(-v,n)'));assert(m.material.fragmentShader.includes('discard'));}
}
assert.equal(waterState({elapsed:-1}).clock,3599);assert.equal(waterState({elapsed:Infinity,rain:4,daylight:-2}).rain,1);assert.equal(waterState({daylight:-2}).day,0);
for(const key of ['indoors','race']){scenic.update({[key]:true});assert(water.entries.every(e=>!e.mesh.visible)&&!water.bank.visible);}
scenic.update({level:'high'});assert(water.entries.every(e=>e.mesh.visible)&&water.bank.visible);assert(sw.includes('./water.js'));assert(game.includes('rain:weather.rain,sun:solarRig.direction')&&game.includes('race:Boolean(activeRace)'));
console.log('PASS V16.8: five water sites, safe bounds, four quality settings, dynamic uniforms, visibility, fog and PWA');

// V16.9: camera math, lens bounds, safe free-flight and existing save contract.
const {CINEMA_SHOTS,PHOTO_LENSES,PHOTO_SPEEDS,createPhotoSettings,photoAction,shotPose,directionAngles,lensFov,stepLens,freeMove}=await import('../cinematic-camera.js');
const {CAMERA_MODES,detached,safeFraction}=await import('../experience.js');
assert.equal(CAMERA_MODES.length,7);assert.equal(Object.keys(CINEMA_SHOTS).length,3);assert.equal(PHOTO_LENSES.length,5);
let ps=createPhotoSettings();assert.equal(lensFov('photo','orbit',ps),55);
for(let i=0;i<25;i++)ps=photoAction(photoAction(ps,'zoomIn'),'right');assert.equal(lensFov('photo','orbit',ps),30);assert.equal(ps.roll,30);
for(let i=0;i<25;i++)ps=photoAction(photoAction(ps,'zoomOut'),'left');assert.equal(lensFov('photo','orbit',ps),85);assert.equal(ps.roll,-30);
ps=photoAction(ps,'grid');assert(ps.grid);assert(!photoAction(ps,'grid').grid);for(let i=0;i<3;i++)ps=photoAction(ps,'speed');assert.equal(ps.speed,1);assert.deepEqual(photoAction(ps,'reset'),createPhotoSettings());
for(const [id,shot] of Object.entries(CINEMA_SHOTS)){const p=shotPose(id,5,.8);assert.equal(p.fov,shot.fov);assert.equal(p.distance,shot.distance);assert.equal(shotPose(id,5,.8,true).distance,3.25);assert(Number.isFinite(p.yaw));}
assert.notEqual(shotPose('orbit',0,0).yaw,shotPose('orbit',5,0).yaw);
for(const yaw of [-2,-.4,0,1.6,3])for(const pitch of [-1,-.3,0,.5,1]){const d={x:-Math.sin(yaw)*Math.cos(pitch),y:-Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)};const a=directionAngles(d);assert(Math.abs(a.yaw-yaw)<1e-9);assert(Math.abs(a.pitch-pitch)<1e-9);}
for(const speed of PHOTO_SPEEDS){const m=freeMove(1,-1,1,1,speed,.04);assert(Math.abs(Math.hypot(m.x,m.y,m.z)-speed*.04)<1e-9);}
assert.equal(freeMove(0,-1,0,0,7,1).z,-7);assert(safeFraction({x:0,y:1,z:0},{x:2,y:1,z:0},x=>x<1)<.5);
let fov=85;for(let i=0;i<180;i++){const v=stepLens(fov,30,1/60);assert(v<=fov&&v>=30);fov=v;}assert.equal(fov,30);
assert(detached('photo')&&detached('free')&&!detached('cinematic'));assert.equal(migrateSave(JSON.stringify({...defaultProfile(),settings:{...defaultProfile().settings,camera:'photo'}}),10,10).profile.settings.camera,'far');
const html169=readFileSync(new URL('../index.html',import.meta.url),'utf8');for(const id of ['photoGrid169','photoTools169','photoInfo169','photoGridToggle169'])assert(html169.includes(`id="${id}"`));
assert(game.includes('directionAngles(camera.getWorldDirection')&&game.includes('photoPending=false;')&&game.includes('safeFraction(freePosition,v')&&game.includes("if(viewMode==='photo')camera.rotateZ")&&game.includes('!photoBusy')&&sw.includes('./cinematic-camera.js'));
console.log('PASS V16.9: seven modes, three shots, five FOV levels, roll bounds, grid, speed, direction handoff, normalized movement, save and PWA integration');

// V17.0: actual procedural AB geometry, lamp behavior, shared exhaust event and isolated effects.
{
const {BIKE_SPECS,buildVietnamBike}=await import('../vietnam-bikes.js');
const {AB_RGB,abLightState,attachABEffects,updateABEffects,hasABEffects,vehicleLampList}=await import('../ab-premium-fx.js');
const {createBackfireSequencer}=await import('../audio-engine.js');
const ab=buildVietnamBike(T,BIKE_SPECS[0]).root,rig=attachABEffects(T,ab);
assert(rig&&hasABEffects(ab)&&attachABEffects(T,ab)===rig);assert.equal(rig.tails.length,5);assert.equal(rig.signals.length,4);assert.equal(rig.eyes.length,2);assert.equal(rig.layers.length,3);assert(!rig.flame.visible);
assert(rig.flame.position.distanceTo(ab.getObjectByName('AB_ExhaustTip').position)<.025);
assert.equal(new Set(Array.from({length:7},(_,i)=>abLightState(i*860).tail)).size,7);assert.equal(AB_RGB.length,7);
for(const mode of ['off','left','right','hazard'])for(const t of [0,430,860]){const state=abLightState(t,{signal:mode,headlights:true});const blink=Math.floor(t/430)%2===0;assert.equal(state.left,blink&&['left','hazard'].includes(mode));assert.equal(state.right,blink&&['right','hazard'].includes(mode));assert.equal(abLightState(t,{braking:true}).tail,0xff183b);}
assert.deepEqual(abLightState(0).eyes,[0x29aaff,0xff233e]);assert.deepEqual(abLightState(1500).eyes,[0xff233e,0x29aaff]);
updateABEffects(ab,0,{headlights:true,driving:true,signal:'left',active:true},{variant:2});assert(rig.flame.visible);assert(rig.tails.every(o=>o.material.emissive.getHex()===AB_RGB[0]));assert(rig.signals.filter(o=>o.userData.side<0).every(o=>o.material.emissiveIntensity>0));assert(rig.signals.filter(o=>o.userData.side>0).every(o=>o.material.emissiveIntensity===0));
updateABEffects(ab,151,{braking:true,active:true});assert(!rig.flame.visible);assert(rig.tails.every(o=>o.material.emissive.getHex()===0xff183b));
updateABEffects(ab,200,{active:true},{variant:3});updateABEffects(ab,201,{active:false});assert(!rig.flame.visible);
for(const spec of BIKE_SPECS.slice(1)){const bike=buildVietnamBike(T,spec).root;assert.equal(attachABEffects(T,bike),null);assert(!hasABEffects(bike)&&vehicleLampList(bike).length>0);}
const seq=createBackfireSequencer(()=>.3),events=[];for(let i=0;i<120;i++){const e=seq.update({time:i/60,vehicleId:'ab',driving:true,throttle:i<40?1:0,speed:15,maxSpeed:40});if(e)events.push(e);}assert(events.length>=3&&events.length<=6);
for(let i=0;i<120;i++)assert.equal(seq.update({time:3+i/60,vehicleId:'wave',driving:true,throttle:i<40?1:0,speed:15,maxSpeed:40}),null);
assert(sw.includes('./ab-premium-fx.js')&&game.includes('backfireEvent:abEvent')&&game.includes('applyVehicleLights(time,driving&&held(\'back\'),abEvent)')&&game.includes('lampCache.get(root)'));
console.log('PASS V17.0 AB: five tail meshes, four signals, two owl projectors, seven colors, brake override, three flame layers, shared exhaust event, other bikes unaffected');

}

// V17.1: AB-specific model refinements and live dashboard texture.
{
 const {BIKE_SPECS,buildVietnamBike,poseVietnamBike,updateABDashboard}=await import('../vietnam-bikes.js');
 const {attachABEffects,updateABEffects}=await import('../ab-premium-fx.js');
 const {root,wheels}=buildVietnamBike(T,BIKE_SPECS[0]);
 const named=[];root.traverse(o=>{if(/^AB_(Ultra|VentFin|RimPinstripe|PassengerPeg|GrabRail|Caliper|CarbonConsole|SpeedDisplay)/.test(o.name))named.push(o);});
 assert.equal(named.length,22);for(const o of named){const a=o.geometry.attributes.position;assert(a.count>0,o.name);assert(a.array.every(Number.isFinite),o.name);assert(o.geometry.attributes.normal?.array.every(Number.isFinite),o.name);if(o.geometry.index)assert(o.geometry.index.count>0,o.name);}
 const dash=root.getObjectByName('AB_SpeedDisplay'),steer=root.getObjectByName('SteeringAssembly'),map=dash.material.map;
 assert.equal(dash.parent,steer);assert.equal(root.getObjectByName('AB_Caliper_Front').parent,steer);assert.equal(root.getObjectByName('AB_Caliper_Rear').parent,root);
 for(const wheel of wheels)for(const side of [-1,1])assert.equal(wheel.getObjectByName('AB_RimPinstripe_'+side).parent,wheel);
 const before=map.image.data.slice(),version=map.version;assert(!updateABDashboard(root,0));assert.equal(map.version,version);assert(updateABDashboard(root,10));assert.notDeepEqual(map.image.data,before);assert(!updateABDashboard(root,10));const speed36=map.image.data.slice();assert(!updateABDashboard(root,-10));assert.deepEqual(map.image.data,speed36);assert(updateABDashboard(root,160/3.6));assert(updateABDashboard(root,NaN));assert.deepEqual(map.image.data,before);
 assert.equal(root.getObjectByName('AB_CarbonConsole').material.map.image.width,32);
 for(let i=0;i<30;i++)poseVietnamBike(T,root,1,8,.016);assert(steer.rotation.y<0);
 const rig=attachABEffects(T,root);assert.equal(rig.eyes.length,2);updateABEffects(root,0,{active:true,headlights:true,driving:true,signal:'hazard'},{variant:0});assert(rig.flame.visible&&rig.signals.every(o=>o.material.emissiveIntensity>0));
 for(const spec of BIKE_SPECS.slice(1)){const b=buildVietnamBike(T,spec).root;assert(!b.getObjectByName('AB_SpeedDisplay'));assert(!updateABDashboard(b,30));}
 assert(game.includes('updateABDashboard(root,driving?speed:0)'));
 console.log(`PASS V17.1: ${named.length} named refinements, valid geometry, wheel/steering attachment, speed texture updates only on changed km/h, AB effects and isolation`);
}

// V17.2: Wave-specific geometry, isolation and live instrument.
{
 const {BIKE_SPECS,buildVietnamBike,poseVietnamBike,updateWaveDashboard,updateABDashboard}=await import('../vietnam-bikes.js');
 const {root,wheels}=buildVietnamBike(T,BIKE_SPECS[1]);
 const named=[];let meshCount=0,triangles=0;root.traverse(o=>{if(!o.isMesh)return;meshCount++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;if(/^(Wave_(Ultra|RimAccent|ShockCoil|ShockRod|ShockReservoir|PassengerPeg|GrabRail|Caliper|EngineCover|EngineFin|DriveGuard|Exhaust|DigitalDash|SpeedDisplay)|Headlamp_WaveAccent)/.test(o.name))named.push(o);});
 assert.equal(named.length,39);for(const o of named){assert(o.geometry.attributes.position.count>0,o.name);assert(o.geometry.attributes.position.array.every(Number.isFinite),o.name);assert(o.geometry.attributes.normal.array.every(Number.isFinite),o.name);if(o.geometry.index)assert(o.geometry.index.count>0,o.name);}
 const steer=root.getObjectByName('SteeringAssembly'),dash=root.getObjectByName('Wave_SpeedDisplay'),map=dash.material.map;
 assert.equal(dash.parent,steer);assert.equal(root.getObjectByName('Wave_Caliper_Front').parent,steer);
 for(const w of wheels)for(const side of [-1,1])assert.equal(w.getObjectByName('Wave_RimAccent_'+side).parent,w);
 for(const side of [-1,1])assert.equal(root.getObjectByName('Headlamp_WaveAccent_'+side).parent,steer);
 const before=map.image.data.slice(),v=map.version;assert(!updateWaveDashboard(root,0));assert.equal(map.version,v);assert(updateWaveDashboard(root,10));assert.notDeepEqual(map.image.data,before);assert(!updateWaveDashboard(root,-10));assert(updateWaveDashboard(root,110/3.6));assert(updateWaveDashboard(root,NaN));assert.deepEqual(map.image.data,before);
 assert(!updateABDashboard(root,10));for(const spec of [BIKE_SPECS[0],BIKE_SPECS[2]]){const other=buildVietnamBike(T,spec).root;assert(!other.getObjectByName('Wave_SpeedDisplay'));assert(!updateWaveDashboard(other,10));}
 root.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(0,2,-.47),new T.Vector3(0,-1,0));assert.equal(ray.intersectObject(root,true)[0]?.object,dash,'display center should be visible from above');
 for(let i=0;i<30;i++)poseVietnamBike(T,root,1,8,.016);assert(steer.rotation.y<0);assert.equal(BIKE_SPECS[1].max,110/3.6);
 assert(game.includes("if(['wave','exciter','winner'].includes(root?.userData?.kind))updateWaveDashboard(root,driving?speed:0)"));
 console.log(`PASS V17.2: ${named.length} new named meshes, ${meshCount} total meshes, ${triangles} triangles, finite geometry, steering/wheel attachments, visible dashboard, speed update and isolation`);
}

// V17.3: Vision-specific detailing, dashboard and isolation.
{
 const {BIKE_SPECS,buildVietnamBike,poseVietnamBike,updateVisionDashboard,updateWaveDashboard,updateABDashboard}=await import('../vietnam-bikes.js');
 const {root,wheels}=buildVietnamBike(T,BIKE_SPECS[2]);
 const named=[];let meshCount=0,triangles=0;root.traverse(o=>{if(!o.isMesh)return;meshCount++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;if(/^(Vision_(Ultra|SeatSeam|RimAccent|ShockCoil|ShockRod|ShockReservoir|PassengerPeg|GrabRail|Caliper|DriveTrim|Exhaust|DigitalDash|SpeedDisplay)|Headlamp_VisionAccent)/.test(o.name))named.push(o);});
 assert.equal(named.length,29);for(const o of named){assert(o.geometry.attributes.position.count>0,o.name);assert(o.geometry.attributes.position.array.every(Number.isFinite),o.name);assert(o.geometry.attributes.normal.array.every(Number.isFinite),o.name);if(o.geometry.index)assert(o.geometry.index.count>0,o.name);}
 const steer=root.getObjectByName('SteeringAssembly'),dash=root.getObjectByName('Vision_SpeedDisplay'),map=dash.material.map;
 assert.equal(dash.parent,steer);assert.equal(root.getObjectByName('Vision_Caliper_Front').parent,steer);
 for(const w of wheels)for(const side of [-1,1])assert.equal(w.getObjectByName('Vision_RimAccent_'+side).parent,w);
 for(const side of [-1,1])assert.equal(root.getObjectByName('Headlamp_VisionAccent_'+side).parent,steer);
 const before=map.image.data.slice(),v=map.version;assert(!updateVisionDashboard(root,0));assert.equal(map.version,v);assert(updateVisionDashboard(root,10));assert.notDeepEqual(map.image.data,before);assert(!updateVisionDashboard(root,-10));assert(updateVisionDashboard(root,110/3.6));assert(updateVisionDashboard(root,NaN));assert.deepEqual(map.image.data,before);
 assert(!updateABDashboard(root,10));assert(!updateWaveDashboard(root,10));for(const spec of BIKE_SPECS.slice(0,2)){const other=buildVietnamBike(T,spec).root;assert(!other.getObjectByName('Vision_SpeedDisplay'));assert(!updateVisionDashboard(other,10));}
 root.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(0,2,-.46),new T.Vector3(0,-1,0));assert.equal(ray.intersectObject(root,true)[0]?.object,dash,'display center should be visible from above');
 for(let i=0;i<30;i++)poseVietnamBike(T,root,1,8,.016);assert(steer.rotation.y<0);assert.equal(BIKE_SPECS[2].max,110/3.6);
 assert(game.includes("if(['vision','sh','vario'].includes(root?.userData?.kind))updateVisionDashboard(root,driving?speed:0)"));
 console.log(`PASS V17.3: ${named.length} new named meshes, ${meshCount} total meshes, ${triangles} triangles, finite geometry, steering/wheel attachments, visible dashboard, speed update and isolation`);
}

// V17.4: new custom vehicles and backward-compatible indexes, transactions and saves.
{
 const {NEW_BIKE_SPECS,BIKE_SPECS,buildVietnamBike,updateWaveDashboard,updateVisionDashboard,poseVietnamBike}=await import('../vietnam-bikes.js');
 const {dealerModels,purchaseVehicle,buyAccessory,buyAccessoryExtra,supportsAccessories,applyBikeAccessory,applyBikeExtras}=await import('../dealership.js');
 const {damageVehicle,buyCustomStyle,carCondition}=await import('../workshop.js');
 const {storeHomeCar}=await import('../housing.js');
 const {VEHICLE_VOICE_IDS,vehicleVoiceId,exhaustState}=await import('../audio-engine.js');
 assert(game.includes('...BIKE_SPECS, ...SUPERCAR_SPECS, SPECTRAL_SPEC, BUGATTI_SPEC, ...NEW_BIKE_SPECS'));
 const catalog=[{},{},{},...BIKE_SPECS,{},{},{},{},...NEW_BIKE_SPECS];assert.equal(catalog.length,14);assert.deepEqual(dealerModels(catalog,'bikeshop').map(x=>x.index),[3,4,5,10,11,12,13]);
 const signatures=[];
 for(const [n,spec] of NEW_BIKE_SPECS.entries()){
 const i=10+n,{root,wheels}=buildVietnamBike(T,spec),steer=root.getObjectByName('SteeringAssembly'),dash=root.getObjectByName(spec.family==='wave'?'Wave_SpeedDisplay':'Vision_SpeedDisplay');
 assert.equal(root.userData.kind,spec.kind);assert.equal(dash.parent,steer);assert(supportsAccessories(root));let count=0,tri=0;root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;assert((g.index?.count??g.attributes.position.count)>0,o.name);assert(g.attributes.position.array.every(Number.isFinite),o.name);assert(g.attributes.normal.array.every(Number.isFinite),o.name);count++;tri+=(g.index?.count??g.attributes.position.count)/3;});assert(tri<60000);
 const host=root.getObjectByName(spec.family==='wave'?'Wave_Shield':'Vision_Nose');signatures.push(Array.from(host.geometry.attributes.position.array.slice(0,100)).join(','));
 for(const w of wheels)for(const side of [-1,1])assert.equal(w.getObjectByName(spec.kind+'_WheelPinstripe_'+side).parent,w);
 for(const side of [-1,1])assert.equal(root.getObjectByName(spec.kind+'_BarEnd_'+side).parent,steer);
 const update=spec.family==='wave'?updateWaveDashboard:updateVisionDashboard;assert(update(root,spec.max));assert(!update(root,spec.max));assert(update(root,0));for(let j=0;j<15;j++)poseVietnamBike(T,root,1,8,.016);assert(steer.rotation.y<0);
 assert(VEHICLE_VOICE_IDS.includes(vehicleVoiceId(spec,i)));assert(exhaustState(spec.kind,{speed:5,maxSpeed:spec.max,throttle:.7}));
 const p=defaultProfile();p.cash=10000;p.owned=[0,6,8,9];assert(!purchaseVehicle(p,catalog,'carshowroom',i).ok);const cash=p.cash;assert(purchaseVehicle(p,catalog,'bikeshop',i).ok);assert.equal(p.cash,cash-spec.price);assert(!purchaseVehicle(p,catalog,'bikeshop',i).ok);p.car=i;
 assert(buyAccessory(p,i,'rack').ok);assert(buyAccessoryExtra(p,i,'screen',true).ok);assert(applyBikeAccessory(T,root,'rack'));assert(applyBikeExtras(T,root,{screen:true}));assert(buyCustomStyle(p,i,'gold').ok);p.life.workshop.styles[i].paint=spec.paintIndex;p.vehicle.paint=spec.paintIndex;damageVehicle(p.life,i,12);assert.equal(carCondition(p.life,i),88);
 assert(buyHome(p,'house').ok);assert(storeHomeCar(p,'house',{x:0,z:0,yaw:0},{x:0,z:0},()=>true));assert(recordTrial(p.raceTrack,i,{done:true,elapsed:25}));
 const restored=migrateSave(serializeSave(p),14,10).profile;assert.equal(restored.car,i);assert.deepEqual(restored.owned,p.owned);assert.equal(restored.vehicle.paint,spec.paintIndex);assert.equal(restored.life.housing.garage.car,i);assert.equal(restored.life.workshop.condition[i],88);assert.equal(restored.life.workshop.styles[i].paint,spec.paintIndex);assert.equal(restored.life.workshop.accessories[i],'rack');assert(restored.life.workshop.extras[i].screen);assert.equal(restored.raceTrack.best[i],25);
 console.log(`PASS V17.4 ${spec.kind}: ${count} meshes, ${tri} triangles, NPC catalog, purchase, dashboard, paint, accessories, audio, garage and save`);
 }
 assert.equal(new Set(signatures).size,4);
}

// V17.5: distinct luxury car bodywork, dynamic lights and stable save indices.
{
 const {LUXURY_CAR_SPECS,SUPERCAR_SPECS,buildSupercar,poseSupercar}=await import('../supercars.js');
 const {BIKE_SPECS,NEW_BIKE_SPECS}=await import('../vietnam-bikes.js');
 const {SPECTRAL_SPEC}=await import('../spectral.js');const {BUGATTI_SPEC}=await import('../premium-cars.js');
 const {dealerModels,purchaseVehicle,buyAccessory}=await import('../dealership.js');
 const {damageVehicle,buyCustomStyle,carCondition,repairVehicle}=await import('../workshop.js');
 const {storeHomeCar}=await import('../housing.js');const {vehicleVoiceId,VEHICLE_VOICE_IDS,exhaustState}=await import('../audio-engine.js');
 const {vehicleLampList}=await import('../ab-premium-fx.js');const {fitDisplay,disposeDisplay}=await import('../showroom.js');
 const {VEHICLE_COUNT,PAINT_COUNT}=await import('../vehicle-limits.js');
 const catalog=[{},{},{},...BIKE_SPECS,...SUPERCAR_SPECS,SPECTRAL_SPEC,BUGATTI_SPEC,...NEW_BIKE_SPECS,...LUXURY_CAR_SPECS];
 assert.equal(catalog.length,VEHICLE_COUNT);assert.equal(PAINT_COUNT,17);assert.deepEqual(dealerModels(catalog,'bikeshop').map(x=>x.index),[3,4,5,10,11,12,13]);assert.deepEqual(dealerModels(catalog,'carshowroom').map(x=>x.index),[0,1,2,6,7,8,9,14,15,16,17]);
 assert(game.includes('...NEW_BIKE_SPECS, ...LUXURY_CAR_SPECS'));assert(game.includes('m.supercar&&!PREMIUM_CARS[m.supercar]'));
 const unique=new Set();let total=0;
 for(const [n,spec] of LUXURY_CAR_SPECS.entries()){
  const i=14+n,{root,wheels}=buildSupercar(T,spec);let count=0,tri=0;root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;assert(g.attributes.position.array.every(Number.isFinite),o.name);assert(g.attributes.normal.array.every(Number.isFinite),o.name);count++;tri+=(g.index?.count??g.attributes.position.count)/3;});total+=tri;assert(tri<50000);assert.equal(wheels.length,4);assert.equal(root.userData.steering.length,2);
  const shape=root.getObjectByName('HoodAndDeck').geometry.attributes.position.array;unique.add(Array.from(shape).join(','));assert(root.getObjectByName(['PanamericanaGrille','TwinGrille','GT3TrackWing','WideGrille'][n]));
  for(const wheel of wheels)assert.equal(wheel.getObjectByName('CustomRimStripe').parent,wheel);for(let t=0;t<30;t++)poseSupercar(root,.75,.016);assert(root.userData.steering.every(w=>w.rotation.y>0));
  const lamps=vehicleLampList(root);assert.equal(lamps.filter(o=>o.name.startsWith('Headlamp_')).length,2);assert.equal(lamps.filter(o=>o.name.startsWith('Taillamp_')).length,2);assert.equal(lamps.filter(o=>o.name.startsWith('Signal_')).length,4);assert(lamps.every(o=>o.material.emissive));
  root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());assert(size.x>1.8&&size.x<2.5&&size.z>4&&size.z<4.9&&size.y>1&&size.y<1.6&&Math.abs(bounds.min.y)<.01);
  const view=fitDisplay(T,root,1);assert(Number.isFinite(view.radius)&&view.radius>0);disposeDisplay(view.group);
  assert(VEHICLE_VOICE_IDS.includes(vehicleVoiceId(spec,i)));assert(exhaustState(spec.supercar,{speed:5,maxSpeed:spec.max,throttle:.8}));
  const p=defaultProfile();p.cash=10000;p.owned=[0,3,10];assert(!purchaseVehicle(p,catalog,'bikeshop',i).ok);const cash=p.cash;assert(purchaseVehicle(p,catalog,'carshowroom',i).ok);assert.equal(p.cash,cash-spec.price);assert(!purchaseVehicle(p,catalog,'carshowroom',i).ok);p.car=i;assert(!buyAccessory(p,i,'rack').ok);assert(buyCustomStyle(p,i,'gold').ok);p.life.workshop.styles[i].paint=spec.paintIndex;p.vehicle.paint=spec.paintIndex;damageVehicle(p.life,i,17);assert.equal(carCondition(p.life,i),83);
  assert(buyHome(p,'house').ok);assert(storeHomeCar(p,'house',{x:0,z:0,yaw:0},{x:0,z:0},()=>true));assert(recordTrial(p.raceTrack,i,{done:true,elapsed:28}));
  const r=migrateSave(serializeSave(p),VEHICLE_COUNT,10).profile;assert.equal(r.car,i);assert.deepEqual(r.owned,p.owned);assert.equal(r.vehicle.paint,spec.paintIndex);assert.equal(r.life.workshop.styles[i].paint,spec.paintIndex);assert.equal(r.life.housing.garage.car,i);assert.equal(carCondition(r.life,i),83);assert.equal(r.raceTrack.best[i],28);assert(repairVehicle(r,i).ok);assert.equal(carCondition(r.life,i),100);
  console.log(`PASS V17.5 ${spec.supercar}: ${count} meshes, ${tri} triangles, four wheels, eight lamps, preview, purchase, audio, paint, repair, garage and save`);
 }
 assert.equal(unique.size,4);assert(!recordTrial(defaultProfile().raceTrack,18,{done:true,elapsed:28}));console.log(`PASS V17.5 total: ${total} triangles across four distinct meshes, ${VEHICLE_COUNT} vehicles, ${PAINT_COUNT} paints`);
}

// V17.6 cockpit rig, real Three geometry and state (no GPU needed).
{
 const {createLuxuryInterior,cockpitPalette,cockpitSpeed}=await import('../luxury-interior.js');
 const {LUXURY_CAR_SPECS}=await import('../supercars.js');const rig=createLuxuryInterior(T);let meshes=0;rig.root.traverse(o=>{if(o.isMesh){meshes++;assert(o.geometry.attributes.position.array.every(Number.isFinite));assert(o.scale.toArray().every(v=>v>0));}});assert(meshes<100&&meshes>50);assert(!rig.root.visible);
 assert.equal(cockpitSpeed(100/3.6),'100');assert.equal(cockpitSpeed(-10),'036');assert.equal(cockpitSpeed(NaN),'000');assert.equal(cockpitSpeed(1000),'999');assert.equal(new Set(LUXURY_CAR_SPECS.map(s=>cockpitPalette(s)[2])).size,4);
 for(const spec of LUXURY_CAR_SPECS){rig.update({spec,speed:100/3.6,steer:1,signal:'left',time:0,braking:true,night:1,dt:.1});assert(rig.left.visible&&!rig.right.visible&&rig.brake.visible);assert(rig.rotor.rotation.z<0);assert.equal(rig.segs[0].a.material.color.getHex(),0x142b32);assert.equal(rig.segs[0].b.material.color.getHex(),cockpitPalette(spec)[2]);rig.update({spec,speed:0,steer:-1,signal:'hazard',time:400,dt:.2});assert(!rig.left.visible&&!rig.right.visible&&!rig.brake.visible);assert(rig.rotor.rotation.z>0);rig.update({spec,signal:'hazard',time:700});assert(rig.left.visible&&rig.right.visible);}
 const car=new T.Group();car.position.set(12,.3,8);car.rotation.set(.04,.7,.02);const eye=rig.eye(car,new T.Vector3());const expected=new T.Vector3(-.34,1.23,-.15).applyQuaternion(car.quaternion).add(car.position);assert(eye.distanceTo(expected)<1e-8);assert(sw.includes('./luxury-interior.js'));assert(game.includes('cockpitRig.eye(car,focus)'));assert(game.includes('cabin11.visible=cabin'));console.log(`PASS V17.6 cockpit: ${meshes} meshes, four palettes, speed digits, steering, indicators, brake, camera transform and PWA`);
}

// V17.7: actual indexed mesh partitions, closed and opened transforms, reversible boarding.
{
 const {boardingPose,setHingedDoor,updateHatch}=await import('../vehicle-animation.js');
 const {buildSupercar,LUXURY_CAR_SPECS,SUPERCAR_SPECS}=await import('../supercars.js');
 for(const spec of [...SUPERCAR_SPECS,...LUXURY_CAR_SPECS]){
  const {root,doors,hatch}=buildSupercar(T,spec);root.updateMatrixWorld(true);assert.equal(doors.length,2);
  for(const [i,door] of doors.entries()){
   const side=i===0?-1:1,skin=door.getObjectByName('MovingDoorSkin');assert(skin&&skin.geometry.index.count>0);assert(door.getObjectByName('MovingDoorGlass'));
   const a=skin.geometry.attributes.position,ids=skin.geometry.index;let id=ids.getX(0);for(let j=0;j<ids.count;j++)if(a.getZ(ids.getX(j))>a.getZ(id))id=ids.getX(j);
   const v=new T.Vector3().fromBufferAttribute(a,id),closed=skin.localToWorld(v.clone());assert(v.distanceTo(closed)<1e-5);
   setHingedDoor(door,side,1);root.updateMatrixWorld(true);const opened=skin.localToWorld(v.clone());assert(side*(opened.x-closed.x)>.25);setHingedDoor(door,side,0);root.updateMatrixWorld(true);assert(skin.localToWorld(v.clone()).distanceTo(closed)<1e-5);
  }
  const deck=hatch.getObjectByName('MovingRearDeck');assert(deck.geometry.index.count>0);const a=deck.geometry.attributes.position,ids=deck.geometry.index;let id=ids.getX(0);for(let j=0;j<ids.count;j++)if(a.getZ(ids.getX(j))>a.getZ(id))id=ids.getX(j);const v=new T.Vector3().fromBufferAttribute(a,id),closed=deck.localToWorld(v.clone());let t=0;for(let j=0;j<90;j++)t=updateHatch(hatch,t,1,1/60);root.updateMatrixWorld(true);assert(deck.localToWorld(v.clone()).y>closed.y+.3);for(let j=0;j<90;j++)t=updateHatch(hatch,t,0,1/60);assert(t<.001);
 }
 for(const bike of [false,true]){const enter0=boardingPose('enter',bike,0),enter1=boardingPose('enter',bike,1),exit0=boardingPose('exit',bike,0),exit1=boardingPose('exit',bike,1);assert.equal(enter0.seat,0);assert.equal(enter1.seat,1);assert.equal(exit0.seat,1);assert.equal(exit1.seat,0);assert.equal(enter1.door,0);assert.equal(exit1.door,0);for(let i=0;i<=100;i++){const p=boardingPose('enter',bike,i/100);assert(Object.values(p).every(v=>Number.isFinite(v)&&v>=0&&v<=1));if(bike)assert.equal(p.door,0);}assert.equal(boardingPose('enter',bike,.5).door,bike?0:1);}
 assert(sw.includes('./vehicle-animation.js'));assert(game.includes('advanceTransition(dt)'));assert(game.includes('playerCar.hatchTarget=0'));assert(game.includes('clearPath(outsideFor(s))'));assert(game.includes("$('rearDeck177').onclick=toggleRearDeck"));assert(game.includes('Math.abs(speed)>.4'));console.log('PASS V17.7: six procedural cars, twelve hinged doors, six rear deck panels, closed/open world transforms, car/bike boarding, stationary guard, UI and PWA wiring');
}

// V17.8: verify all voice profiles, telemetry, RGB brake priority, audio graph wiring.
{
 const {VEHICLE_VOICE_IDS,exhaustState,engineEvent,createAudioEngine}=await import('../audio-engine.js');
 const {vehicleTelemetry,customTailColor}=await import('../engine-lighting.js');
 assert.equal(VEHICLE_VOICE_IDS.length,18);
 for(const id of VEHICLE_VOICE_IDS){const model={kind:id,max:40};for(let i=-40;i<=40;i++){const v=exhaustState(id,{speed:i,maxSpeed:40,throttle:.8,driving:true}),d=vehicleTelemetry(model,0,{speed:i,throttle:.8,driving:true});assert(Number.isFinite(v.frequency)&&v.frequency>0&&d.rpm===Math.round(v.rpm));assert(d.ratio>=0&&d.ratio<=1);if(i<0)assert.equal(d.gear,'R');else if(v.cvt)assert.equal(d.gear,'D');else assert(Number(d.gear)>=1);}
 assert.equal(vehicleTelemetry(model,0,{driving:false}).rpm,0);assert.equal(exhaustState(id,{driving:false}).gain,0);}
 assert.equal(new Set(Array.from({length:7},(_,i)=>customTailColor(i*1250,true,false))).size,7);for(let i=0;i<10;i++){assert.equal(customTailColor(i*1250,true,true),0xff183b);assert.equal(customTailColor(i*1250,false,false),0xff183b);}
 const a={id:'wave',running:false,gear:1,cvt:false},b={...a,running:true};assert.equal(engineEvent(a,b),'start');assert.equal(engineEvent(b,a),'stop');assert.equal(engineEvent(b,{...b,gear:2}),'shift');assert.equal(engineEvent({...b,cvt:true},{...b,cvt:true,gear:2}),null);assert.equal(engineEvent(a,{...b,id:'ab'}),null);
 // Instrument the actual audio graph through a minimal Web Audio test double, not sound playback.
 const created=[];let clock=0;
 class Param{value=0;setTargetAtTime(v){assert(Number.isFinite(v));this.value=v;}setValueAtTime(v){this.setTargetAtTime(v);}linearRampToValueAtTime(v){this.setTargetAtTime(v);}exponentialRampToValueAtTime(v){this.setTargetAtTime(v);}}
 class AudioNode{constructor(){for(const k of ['gain','frequency','Q','pan','threshold','knee','ratio','attack','release'])this[k]=new Param();}connect(n){return n;}disconnect(){}start(){this.started=true;}stop(){this.stopped=true;}setPeriodicWave(){} }
 class AudioMock{state='running';sampleRate=8000;destination=new AudioNode();get currentTime(){return clock;}createGain(){return new AudioNode();}createOscillator(){const n=new AudioNode();created.push(n);return n;}createBiquadFilter(){return new AudioNode();}createStereoPanner(){return new AudioNode();}createDynamicsCompressor(){return new AudioNode();}createBuffer(_,n){const a=new Float32Array(n);return {getChannelData:()=>a};}createBufferSource(){return new AudioNode();}createPeriodicWave(){return {};}}
 const old=globalThis.AudioContext;globalThis.AudioContext=AudioMock;try{const audio=createAudioEngine();assert(await audio.unlock());assert.equal(created.length,3);audio.update({vehicleId:'wave',driving:false});clock=.2;audio.update({vehicleId:'wave',driving:true,speed:0,traffic:.6,trafficSpeed:7});assert.equal(created.length,4);clock=.4;audio.update({vehicleId:'wave',driving:true,speed:15,maxSpeed:30});assert.equal(created.length,5);clock=.6;audio.update({vehicleId:'wave',driving:false});assert.equal(created.length,6);audio.setMuted(true);assert(created.slice(3).every(o=>o.stopped));audio.update({vehicleId:'wave',driving:true});assert.equal(created.length,6);}finally{if(old===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=old;}
 assert(sw.includes('./engine-lighting.js'));assert(game.includes('vehicleTelemetry(models[profile.car]'));assert(game.includes('trafficSpeed:nearest?.speed??0'));assert(game.includes("$('rgb178').onclick=toggleRgbCustom"));const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');for(const id of ['rpm178','gear178','rpmFill178','rgb178'])assert(html.includes(`id="${id}"`));console.log('PASS V17.8: 18 voice profiles, 1458 telemetry states, 7 RGB colors, brake override, start/stop/shift and remote audio graph (mock), HUD and PWA wiring');
}
{
 const {createLuxuryInterior}=await import('../luxury-interior.js');const r=createLuxuryInterior(T);r.update({speed:0,rpmRatio:.75});assert.equal(r.bars.filter(b=>b.material===r.bars[0].material).length,6);r.update({speed:90,rpmRatio:0});assert(r.bars.every(b=>b.material===r.bars[0].material));assert(game.includes('rpmRatio:vehicleTelemetry'));console.log('PASS V17.8 cockpit RPM bar uses telemetry instead of speed');
}

// V17.9: fictional vehicle physics under both surface conditions, all catalog entries.
{
 const {createVehiclePhysics,tractionTune,stepVehicleSteering,stepSuspension,surfaceGrip}=await import('../vehicle-physics.js');
 const {stepVehicleSpeed}=await import('../drive-dynamics.js');
 const {BIKE_SPECS,NEW_BIKE_SPECS}=await import('../vietnam-bikes.js');
 const {SUPERCAR_SPECS,LUXURY_CAR_SPECS}=await import('../supercars.js');
 const {SPECTRAL_SPEC}=await import('../spectral.js');const {BUGATTI_SPEC}=await import('../premium-cars.js');
 const base=[{max:180/3.6,acceleration:8.4,brake:12.5,grip:.82,mass:1120},{max:200/3.6,acceleration:7.1,brake:11.2,grip:.76,mass:1680},{max:260/3.6,acceleration:11.8,brake:15.4,grip:.94,mass:1290}];
 const catalog=[...base,...BIKE_SPECS,...SUPERCAR_SPECS,SPECTRAL_SPEC,BUGATTI_SPEC,...NEW_BIKE_SPECS,...LUXURY_CAR_SPECS];assert.equal(catalog.length,18);
 let steps=0;
 for(const v of catalog){const dry=tractionTune(v,0),wet=tractionTune(v,1);assert(Math.abs(wet.grip/dry.grip-.7)<1e-10);assert(wet.brake<=dry.brake&&wet.acceleration<=dry.acceleration);assert(tractionTune(v,0,20).acceleration<dry.acceleration);
  for(const w of [0,.5,1]){const tune=tractionTune(v,w),state=createVehiclePhysics(),model={...v,...tune};let speed=0;
   for(let i=0;i<900;i++){const dt=1/60,previous=speed,input=i<600?-1:i<840?1:0;speed=stepVehicleSpeed(speed,input,model,dt);const yaw=stepVehicleSteering(state,{input:i%120<60?1:-1,speed,grip:tune.grip,dt});stepSuspension(state,{speed,previous,bike:!!v.kind,dt,roughness:1,collided:i===300});assert(Number.isFinite(yaw));assert(Object.values(state).every(x=>typeof x==='boolean'||Number.isFinite(x)));assert(speed<=v.max+1e-9&&speed>=-5-1e-9);assert(Math.abs(state.pitch)<=.07&&Math.abs(state.roll)<=.29&&Math.abs(state.heave)<.045);steps++;}
  }
 }
 const light=tractionTune({mass:1000,acceleration:8},0),heavy=tractionTune({mass:2000,acceleration:8},0);assert(light.acceleration>heavy.acceleration);
 const s=createVehiclePhysics();for(let i=0;i<120;i++)stepVehicleSteering(s,{input:1,speed:10,dt:1/60});assert(s.steer>.99);for(let i=0;i<120;i++)stepVehicleSteering(s,{input:0,speed:10,dt:1/60});assert(s.steer<.001);assert.equal(stepVehicleSteering(s,{input:1,speed:0,dt:.05}),0);
 const body=createVehiclePhysics();stepSuspension(body,{speed:10,previous:9.9,dt:.05});assert(body.pitch>0);for(let i=0;i<120;i++)stepSuspension(body,{speed:0,previous:0,dt:1/60});assert(Math.abs(body.pitch)<.001&&Math.abs(body.heave)<.001);
 assert.equal(surfaceGrip(1,1),.7);assert(sw.includes('./vehicle-physics.js'));assert(game.includes('tractionTune(vehicle,weatherRig.state.wet,condition)'));assert(game.includes('const collided=move(car,'));assert(game.includes('car.position.y+=physics179.heave'));assert(readFileSync(new URL('../index.html',import.meta.url),'utf8').includes('id="physics179"'));
 console.log(`PASS V17.9: ${catalog.length} models, 3 wetness levels, ${steps} simulation steps, mass/condition, grip, brake cap, steering decay, suspension bounds, HUD/cache integration`);
}

// V18.0: independent persistent RGB preferences and complete disposal of owned bike textures.
{
 const {vehicleRGBEnabled,toggleVehicleRGB}=await import('../engine-lighting.js');
 const {BIKE_SPECS,NEW_BIKE_SPECS,buildVietnamBike}=await import('../vietnam-bikes.js');
 const {disposeDisplay}=await import('../showroom.js');
 const bikes=[...BIKE_SPECS,...NEW_BIKE_SPECS],ids=[3,4,5,10,11,12,13];
 const p=defaultProfile();p.owned=[0,...ids];p.car=4;p.cash=1234;
 assert.equal(toggleVehicleRGB(p,3,bikes[0]),false);assert.equal(toggleVehicleRGB(p,0,{}),false);
 for(let k=1;k<bikes.length;k++){assert.equal(vehicleRGBEnabled(p,ids[k],bikes[k]),false);assert.equal(toggleVehicleRGB(p,ids[k],bikes[k]),true);}
 assert.equal(toggleVehicleRGB(p,5,bikes[2]),false);
 let next=migrateSave(serializeSave(p),18,10).profile;
 for(let k=1;k<bikes.length;k++)assert.equal(vehicleRGBEnabled(next,ids[k],bikes[k]),k!==2);
 assert.equal(next.cash,1234);assert.deepEqual(next.owned,p.owned);
 let raw=JSON.parse(serializeSave(p));raw.vehicle.rgbByCar={4:true,5:'true',6:true,99:true,'__proto__':true};next=migrateSave(JSON.stringify(raw),18,10).profile;assert.deepEqual(next.vehicle.rgbByCar,{4:true});
 delete raw.vehicle.rgbByCar;assert.deepEqual(migrateSave(JSON.stringify(raw),18,10).profile.vehicle.rgbByCar,{});
 let textures=0,geometries=0,materials=0;
 for(const spec of bikes){const {root}=buildVietnamBike(T,spec),gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.isMesh){gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m);}});for(const m of ms)for(const [k,v] of Object.entries(m))if(k!=='envMap'&&v?.isTexture)ts.add(v);
  let a=0,b=0,c=0;for(const g of gs)g.addEventListener('dispose',()=>a++);for(const m of ms)m.addEventListener('dispose',()=>b++);for(const t of ts)t.addEventListener('dispose',()=>c++);disposeDisplay(root);assert.equal(a,gs.size);assert.equal(b,ms.size);assert.equal(c,ts.size);assert(ts.size>0);textures+=c;geometries+=a;materials+=b;
 }
 assert(game.includes('toggleVehicleRGB(profile,profile.car,models[profile.car]);applyVehicleLights();saveGame();'));assert(game.includes('else if(old.userData.kind&&!old.userData.imported){disposeDisplay(old);}'));assert(game.includes('car.remove(root);disposeDisplay(root);'));
 console.log(`PASS V18.0: six per-bike RGB preferences, reload/migration, owned-vehicle isolation, seven bike disposal checks (${geometries} geometries, ${materials} materials, ${textures} textures)`);
}

// V18.1: exercise real Three.js geometry, existing rigs, appearance and poses.
{
 const {buildCharacter,customizeCharacter,dressCharacter,poseCharacter,poseBikeRider,POSES,OUTFITS,SKIN_TONES,HAIR_COLORS}=await import('../character.js');
 let totalMeshes=0,totalTriangles=0,totalSteps=0;
 for(const premium of [false,true]){
  const root=new T.Group(),rig=buildCharacter(T,root,OUTFITS[0],premium);assert.equal(rig.hairStyles.filter(g=>g.visible).length,1);assert.equal(rig.accessoryStyles.filter(g=>g.visible).length,1);assert(rig.hairStyles[0].visible&&rig.accessoryStyles[0].visible);
  const names=premium?['StreetEar181','StreetEyeLight181','StreetFingers181_-1','StreetFingers181_1','StreetLaces181_-1','StreetLaces181_1']:['NPC_Face181','NPC_FaceContour181','NPC_Eyes181','NPC_IrisBrow181','NPC_Lips181','NPC_Hand181_-1','NPC_Hand181_1','NPC_Fingers181_-1','NPC_Fingers181_1','NPC_Shoe181_-1','NPC_Shoe181_1','NPC_Sole181_-1','NPC_Sole181_1'];
  for(const n of names){const obj=root.getObjectByName(n);assert(obj?.isMesh,n);assert(obj.geometry.attributes.position.count>0);assert(obj.geometry.attributes.normal.count===obj.geometry.attributes.position.count);}
  for(let i=0;i<4;i++){customizeCharacter(rig,{skin:i,hair:i,hairStyle:i,accessory:i});assert(rig.skinPieces.every(m=>m.material.color.getHex()===SKIN_TONES[i].color));assert(rig.hairPieces.every(m=>m.material.color.getHex()===HAIR_COLORS[i].color));assert.equal(rig.hairStyles.filter(g=>g.visible).length,1);assert(rig.hairStyles[i].visible);assert(rig.accessoryStyles[i].visible);}
  customizeCharacter(rig,{hairStyle:99,accessory:-1});assert(rig.hairStyles[0].visible&&rig.accessoryStyles[0].visible);
  for(const o of OUTFITS){dressCharacter(rig,o);assert.equal(rig.shirt.material.color.getHex(),o.color);assert(rig.sleeves.every(m=>m.material===rig.shirt.material));assert(rig.pants.every(m=>m.material.color.getHex()===o.pants));}
  for(const pose of Object.values(POSES))for(let i=0;i<60;i++){poseCharacter(rig,pose,1/60,i*.15,i/60);root.updateMatrixWorld(true);for(const a of [...rig.arms.map(a=>a.elbow),...rig.legs.map(l=>l.knee),rig.spine,rig.head])assert(a.matrixWorld.elements.every(Number.isFinite));totalSteps++;}
  let count=0,tri=0;root.traverse(o=>{if(o.isMesh){count++;const g=o.geometry;tri+=(g.index?g.index.count:g.attributes.position.count)/3;assert(g.attributes.position.array.every(Number.isFinite));if(o.isSkinnedMesh){const w=g.attributes.skinWeight;for(let i=0;i<w.count;i++)assert(Math.abs(w.getX(i)+w.getY(i)-1)<1e-6);}}});totalMeshes+=count;totalTriangles+=tri;
  console.log(`PASS V18.1 ${premium?'player':'NPC'}: ${count} meshes, ${tri} triangles (including hidden variants), ${names.length} named detail meshes, appearance, outfit and 8 poses`);
  if(premium){const bike=new T.Group();for(const side of [-1,1]){const grip=new T.Group();grip.name='Grip_'+side;grip.position.set(side*.22,.82,-.32);bike.add(grip);}for(let i=0;i<30;i++)poseBikeRider(T,root,rig,bike,1/60,i/60);for(const a of rig.arms)assert(a.hand.matrixWorld.elements.every(Number.isFinite));}
 }
 assert(game.includes('o!==npcRig.shirt'));assert(game.includes('V20.0.2-AB-REFERENCE'));console.log(`PASS V18.1: ${totalSteps} pose steps, ${totalMeshes} meshes, ${totalTriangles} triangles across two rigs, bike IK finite, NPC shirt animation retained`);
}

// V18.2: actual procedural rigs, catalog choices, migration and purchase isolation.
{
 const {buildCharacter,customizeCharacter,OUTFITS,HAIR_STYLES,HAIR_COLORS,ACCESSORIES,EYE_COLORS,SKIN_TONES,acquireOutfit}=await import('../character.js');
 assert.equal(OUTFITS.length,15);assert.equal(HAIR_STYLES.length,6);assert.equal(HAIR_COLORS.length,6);assert.equal(ACCESSORIES.length,6);assert.equal(EYE_COLORS.length,4);
 let states=0;
 for(const premium of [false,true]){
  const root=new T.Group(),rig=buildCharacter(T,root,OUTFITS[0],premium);
  assert.equal(rig.hairStyles.length,6);assert.equal(rig.accessoryStyles.length,6);
  for(let h=0;h<6;h++)for(let c=0;c<6;c++)for(let a=0;a<6;a++)for(let e=0;e<4;e++){
   customizeCharacter(rig,{skin:0,hairStyle:h,hair:c,accessory:a,eyes:e});
   assert.equal(rig.hairStyles.filter(g=>g.visible).length,1);assert(rig.hairStyles[h].visible);
   assert.equal(rig.accessoryStyles.filter(g=>g.visible).length,1);assert(rig.accessoryStyles[a].visible);
   assert(rig.hairPieces.every(m=>m.material.color.getHex()===HAIR_COLORS[c].color));
   assert.equal(rig.iris.material.color.getHex(),EYE_COLORS[e].color);states++;
  }
  assert(rig.accessoryStyles[5].parent===rig.arms.find(a=>a.side===-1).elbow);
 }
 const p=defaultProfile();p.cash=1000;p.owned=[0,1];p.car=1;p.appearance={skin:3,hair:5,hairStyle:5,accessory:5,eyes:3};
 assert(acquireOutfit(p,10).ok);assert.equal(p.cash,710);assert(acquireOutfit(p,10).ok);assert.equal(p.cash,710);assert.equal(p.outfits.filter(i=>i===10).length,1);
 p.cash=0;assert(!acquireOutfit(p,9).ok);assert(!acquireOutfit(p,99).ok);assert.equal(p.outfit,10);
 const q=migrateSave(serializeSave(p),18,OUTFITS.length).profile;assert.deepEqual(q.appearance,p.appearance);assert.deepEqual(q.owned,p.owned);assert.equal(q.outfit,10);
 const old=defaultProfile();old.appearance={skin:1,hair:3,hairStyle:2,accessory:3};const upgraded=migrateSave(serializeSave(old),18,OUTFITS.length).profile;assert.deepEqual(upgraded.appearance,{...old.appearance,eyes:0});
 const bad={...old,appearance:{skin:-1,hair:99,hairStyle:99,accessory:99,eyes:99}};assert.deepEqual(migrateSave(serializeSave(bad),18,OUTFITS.length).profile.appearance,defaultProfile().appearance);
 assert(game.includes("const valid=()=>clothesSession&&shopAction()==='browse'"));assert(game.includes('acquireOutfit(profile,index)'));assert(game.includes('initCharacterPreview();'));
 console.log(`PASS V18.2: ${states} appearance combinations on two real Three.js rigs, 15 outfits, six hair styles/colors/accessories, four eye colors, purchase/re-equip/insufficient funds, legacy and malformed saves, NPC UI wiring`);
}

// V18.3: displacement-driven gait, blended pose and recovery after a riding IK pose.
{
 const {buildCharacter,poseCharacter,poseBikeRider,advanceGaitPhase,locomotionPose,POSES,OUTFITS}=await import('../character.js');
 assert.equal(locomotionPose(0,1/60,true),POSES.idle);
 assert.equal(advanceGaitPhase(1,0),1);
 const walk=locomotionPose(5.6/60,1/60,false,5.6),slow=locomotionPose(1/60,1/60,false,5.6);
 assert(Math.abs(walk.legAmp-POSES.walk.legAmp)<1e-8);assert(slow.legAmp<walk.legAmp);
 let phase30=0,phase60=0;for(let i=0;i<30;i++)phase30=advanceGaitPhase(phase30,2/30);for(let i=0;i<60;i++)phase60=advanceGaitPhase(phase60,2/60);assert(Math.abs(phase30-phase60)<1e-9);
 let steps=0;
 for(const premium of [false,true]){
  const root=new T.Group(),rig=buildCharacter(T,root,OUTFITS[0],premium);
  for(const fps of [30,60,120]){
   const dt=1/fps;let phase=0;
   for(const state of ['idle','walk','run','sit','wave','idle'])for(let i=0;i<fps;i++){
    const target=POSES[state];phase=advanceGaitPhase(phase,state==='walk'?3*dt:state==='run'?6*dt:0,state==='run');
    poseCharacter(rig,target,dt,phase,steps*dt);root.updateMatrixWorld(true);
    for(const j of [rig.spine,rig.head,...rig.legs.flatMap(l=>[l.hip,l.knee]),...rig.arms.flatMap(a=>[a.shoulder,a.elbow])])assert(j.matrixWorld.elements.every(Number.isFinite));steps++;
   }
   assert(rig.pose.legAmp<.001);assert(rig.pose.crouch<.001);assert(Math.abs(rig.arms[1].elbow.rotation.z)<.001);
  }
  if(premium){const bike=new T.Group();for(const side of [-1,1]){const grip=new T.Group();grip.name='Grip_'+side;grip.position.set(side*.22,.82,-.32);bike.add(grip);}for(let i=0;i<60;i++)poseBikeRider(T,root,rig,bike,1/60,i/60);for(let i=0;i<60;i++)poseCharacter(rig,POSES.idle,1/60,0,i/60);for(const leg of rig.legs)assert(Math.abs(leg.hip.rotation.z)<1e-6);for(const arm of rig.arms)assert(Math.abs(arm.shoulder.rotation.y)<1e-6&&Math.abs(arm.elbow.rotation.z)<1e-6);}
 }
 assert(game.includes('gaitDistance183=actual'));assert(game.includes('locomotionPose(gaitDistance183'));assert(game.includes("walked11?(sprinting?'Run':'Walk'):'Idle'"));
 console.log(`PASS V18.3: ${steps} pose steps at 30/60/120 Hz, zero-displacement idle, displacement phase invariance, pose recovery after bike IK, player and imported clip wiring`);
}

// V18.4: real Three.js transforms on seven bike models and the cockpit wheel.
{
 const {buildCharacter,poseBikeRider,poseCockpitDriver,cockpitArmsOnly,solveDriverContact,bikeDriverStyle,OUTFITS}=await import('../character.js');
 const {BIKE_SPECS,NEW_BIKE_SPECS,buildVietnamBike,poseVietnamBike}=await import('../vietnam-bikes.js');
 const {createLuxuryInterior}=await import('../luxury-interior.js');
 const root=new T.Group(),rig=buildCharacter(T,root,OUTFITS[0],true),parent=new T.Group();
 parent.position.set(23,2,-35);parent.rotation.set(.04,1.1,.12);
 let samples=0,maxHands=0,maxFeet=0,maxCar=0;
 for(const spec of [...BIKE_SPECS,...NEW_BIKE_SPECS]){
  const bike=buildVietnamBike(T,spec).root;parent.add(bike);
  for(const turn of [-1,0,1])for(let i=0;i<20;i++){
   poseVietnamBike(T,bike,turn,8,1/60,0);poseBikeRider(T,root,rig,bike,1/60,i/60,{steer:turn,pitch:.04*Math.sin(i)});
   for(const a of rig.arms){const d=a.hand.getWorldPosition(new T.Vector3()).distanceTo(bike.getObjectByName('Grip_'+a.side).getWorldPosition(new T.Vector3()));assert(Number.isFinite(d));maxHands=Math.max(maxHands,d);}
   for(const l of rig.legs){const d=l.knee.localToWorld(new T.Vector3(0,-.402,-.035)).distanceTo(bike.getObjectByName('DriverFoot_'+l.side).getWorldPosition(new T.Vector3()));assert(Number.isFinite(d));maxFeet=Math.max(maxFeet,d);}
   samples++;
  }parent.remove(bike);
 }
 const cabin=createLuxuryInterior(T);parent.add(cabin.root);cockpitArmsOnly(root,rig);
 assert(!rig.head.visible&&!rig.shirt.visible&&rig.sleeves.every(s=>s.visible));
 for(const turn of [-1,0,1])for(let i=0;i<40;i++){
  cabin.update({steer:turn,dt:1/60});poseCockpitDriver(T,root,rig,cabin.root,cabin.rotor,1/60,i/60,{pitch:.03});
  for(const a of rig.arms){const d=a.hand.getWorldPosition(new T.Vector3()).distanceTo(cabin.rotor.localToWorld(new T.Vector3(a.side*.17,.025,.015)));assert(Number.isFinite(d));maxCar=Math.max(maxCar,d);}samples++;
 }
 console.log(`V18.4 contact max errors: bike hands ${maxHands.toFixed(4)}m, feet ${maxFeet.toFixed(4)}m, cockpit hands ${maxCar.toFixed(4)}m`);
 assert(maxHands<.12&&maxFeet<.025&&maxCar<.12);
 assert.notEqual(bikeDriverStyle('exciter').lean,bikeDriverStyle('vision').lean);
 assert(game.includes('poseCockpitDriver(T,cockpitDriver184')&&game.includes('else if(cockpitDriver184)cockpitDriver184.root.visible=false')&&game.includes('playerCar.loaded,dt,time/1000,physics179'));
 console.log(`PASS V18.4: ${samples} driver animation steps; 7 bike rigs, rotating cockpit grips, foot anchors, bank/steering transforms and visibility wiring`);
}

// V18.5: actual Three.js props, ownership, cancellation, consumption and attachment.
{
 const {ITEM_IDS,createHeldState,canHold,startHeld,clearHeld,stepHeld,ownsHeldItem,buildHeldProps,placeHeldProp,isDrink}=await import('../interactive-items.js');
 const {PRODUCTS,checkout}=await import('../retail.js');const {useFood}=await import('../daily-life.js');
 const {buildCharacter,poseCharacter,OUTFITS,POSES}=await import('../character.js');
 const p=defaultProfile();p.cash=10000;p.life.daily.energy=20;
 assert(ownsHeldItem(p,'phone')&&ownsHeldItem(p,'carKey')&&!ownsHeldItem(p,'homeKey')&&!ownsHeldItem(p,'water'));
 assert(buyHome(p,'house').ok&&ownsHeldItem(p,'homeKey'));
 assert(checkout(p,'supermarket',{water:2,bread:1}).ok);assert(ownsHeldItem(p,'water'));
 const cash=p.cash,state=createHeldState();assert(startHeld(state,'water'));assert.equal(p.life.retail.inventory.water,2);assert(stepHeld(state,10));
 assert(useFood(p,'water').ok);assert.equal(p.life.retail.inventory.water,1);assert.equal(p.cash,cash);assert.equal(p.life.daily.energy,34);
 assert(startHeld(state,'water','use',2.4));assert(stepHeld(state,2));assert(!stepHeld(state,.5));assert.equal(state.id,null);
 assert(!startHeld(state,'invalid'));assert(!startHeld(state,'phone','call',0));assert(startHeld(state,'phone','call',3));assert(!stepHeld(state,.01,false));
 for(const key of ['driving','transition','taxiPassenger','detached','seated'])assert(!canHold({[key]:true}));assert(canHold());
 const restored=migrateSave(serializeSave(p),18,17).profile;assert.equal(restored.life.retail.inventory.water,1);assert(ownsHeldItem(restored,'homeKey'));assert.equal(restored.cash,cash);
 const root=new T.Group(),rig185=buildCharacter(T,root,OUTFITS[0],true),props=buildHeldProps(T);root.add(props.group);root.position.set(18,1,22);root.rotation.y=1.4;const hand=rig185.arms.find(a=>a.side===1).hand,offset=new T.Vector3(0,-.018,-.035);let count=0,meshes=0;
 assert.equal(ITEM_IDS.length,14);for(const id of ITEM_IDS){props.show(id);assert(props.group.visible);assert.equal(Object.values(props.props).filter(g=>g.visible).length,1);props.props[id].traverse(m=>{if(m.isMesh){meshes++;assert(m.geometry.attributes.position.count>0);}});for(let j=0;j<20;j++){poseCharacter(rig185,{...POSES.walk,hold:1},1/60,j*.2,j/60);assert(placeHeldProp(T,props.group,root,hand,offset));assert(props.group.getWorldPosition(new T.Vector3()).distanceTo(hand.localToWorld(offset.clone()))<1e-6);count++;}}
 props.show(null);assert(!props.group.visible);assert(!placeHeldProp(T,props.group,root,null));assert(isDrink('water')&&!isDrink('bread'));clearHeld(state);
 assert.equal(PRODUCTS.length,9);const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const snippet of ["showHeld185('phone','call'","showHeld185('homeKey','key'","showHeld185('carKey','key'","showHeld185('bag','exchange'","showHeld185('parcel','exchange'","showHeld185(id,'use'","stepHeld(held185,dt,heldAllowed185())"])assert(game.includes(snippet),snippet);
 console.log(`PASS V18.5: ${ITEM_IDS.length} props, ${meshes} meshes, ${count} hand attachment steps; food consumption, ownership, cancellation, save migration and action wiring`);
}

// V18.6: clock-derived appointments, real map entrance/collider validation and deferred transfers.
{
 const {NPC_HOUSEHOLDS,appointment,appointmentAnchor,canRebaseResident,counterShift}=await import('../npc-routines.js');
 const {RESIDENTS,meetResident}=await import('../living-city.js');
 const {placeById,insideCity}=await import('../city-life.js');
 const {buildExpansion}=await import('../expansion-world.js');const solids=[],noop=()=>{};
 buildExpansion({part:noop,night:noop,chunk:noop,solid:b=>solids.push(b),sign:noop,tree:noop});
 const clear=(x,z)=>insideCity(x,z,.35)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+.35&&Math.abs(z-bz)<d+.35);
 assert.equal(Object.keys(NPC_HOUSEHOLDS).length,RESIDENTS.length);let samples=0;const phases=new Set();
 for(const [i,r] of RESIDENTS.entries()){
  const h=NPC_HOUSEHOLDS[r.id];assert(h&&h.unit);assert(appointment(r.id,120).rest);assert.equal(appointment(r.id,600).place,h.work);assert.equal(appointment(r.id,765).place,h.lunch);assert.equal(appointment(r.id,1080).place,h.evening);
  for(const weather of ['clear','rain','fog'])for(let m=0;m<1440;m++){const a=appointment(r.id,m,weather),p=placeById(a.place);assert(p);phases.add(a.phase);assert(a.pace>0&&a.pace<=1);assert.deepEqual(a,appointment(r.id,m+1440,weather));if(weather==='rain')assert.equal(a.activity,'idle');const target=appointmentAnchor(p,i,clear);assert(target&&clear(target.x,target.z));samples++;}
 }
 assert.equal(phases.size,7);assert.equal(appointment('unknown',0),null);assert.equal(appointmentAnchor(null,0,clear),null);assert.equal(appointmentAnchor({x:0,z:0},0,()=>false),null);
 assert(canRebaseResident({x:0,z:0},{x:0,z:0},false));assert(!canRebaseResident({x:0,z:0},{x:20,z:0},true));assert(canRebaseResident({x:0,z:0},{x:51,z:0},true));
 assert.equal(new Set(Array.from({length:1440},(_,i)=>counterShift(i).id)).size,3);
 const p=defaultProfile();meetResident(p.life.residents,'minh',600);p.settings.worldMinutes=600;const restored=migrateSave(serializeSave(p),18,17).profile;assert.equal(restored.life.residents.met.minh.count,1);assert.equal(appointment('minh',restored.settings.worldMinutes).place,'warehouse');
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const snippet of ['appointmentAnchor(placeById(plan.place)','pedestrianPlanner187.find(p,anchor','npc.resting186','updateCounterShifts186()','setDestination(site)'])assert(game.includes(snippet));assert(sw.includes('./npc-routines.js'));
 console.log(`PASS V18.6: ${samples} appointment samples, 9 residents, 7 phases, real map anchors, deferred relocation, three counter shifts and save compatibility`);
}

// V18.7: route all residents through central and expansion building colliders.
{
 const {createPedestrianPlanner,advancePedestrian,pedestrianCrossing}=await import('../npc-navigation.js');
 const {NPC_HOUSEHOLDS,appointmentAnchor}=await import('../npc-routines.js');
 const {placeById,insideCity}=await import('../city-life.js');const {buildExpansion}=await import('../expansion-world.js');
 const solids=[],noop=()=>{};for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:b=>solids.push(b),sign:noop,tree:noop});
 const clear=(x,z)=>insideCity(x,z,.35)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+.35&&Math.abs(z-bz)<d+.35);
 solids.push([-5.9,6.5,.22,.22],[-5.9,21.5,.22,.22],[-6.1,12.6,.66,.66],[-6.1,17.4,.66,.66],[-5.55,10.2,.3,.95],[-15,38,3.5,1.45],[-19,51.7,1.4,.9],[-11,51.7,1.4,.9]);
 const planner=createPedestrianPlanner(clear);let routes=0,steps=0,crossings=0,maxLength=0;
 for(const [i,h] of Object.values(NPC_HOUSEHOLDS).entries()){
  const places=[h.home,h.work,h.lunch,h.work,h.evening,h.home];
  for(let j=1;j<places.length;j++){
   const a=appointmentAnchor(placeById(places[j-1]),i,clear),b=appointmentAnchor(placeById(places[j]),i,clear);assert(a&&b);
   const route=planner.find(a,b);assert(route.length,`${i}: ${places[j-1]} -> ${places[j]}`);routes++;let p={...a},idx=0,len=0;
   for(let k=1;k<route.length;k++)len+=Math.hypot(route[k].x-route[k-1].x,route[k].z-route[k-1].z);maxLength=Math.max(maxLength,len);
   for(let k=0;k<10000;k++){const r=advancePedestrian(p,route,idx,.31,{clear,signal:()=>{crossings++;return true;}});idx=r.index;steps++;assert(clear(p.x,p.z));if(r.reason==='arrived')break;assert(r.moved>0);}
   assert(Math.hypot(p.x-b.x,p.z-b.z)<1e-5,`${i} did not arrive`);
  }
 }
 assert(pedestrianCrossing({x:5,z:6},{x:4.9,z:6}).axis==='x');
 const p={x:5,z:6},path=[{x:4,z:6}];const red=advancePedestrian(p,path,0,.5,{clear:()=>true,signal:()=>false});assert.equal(red.reason,'signal');assert.equal(p.x,5);
 const green=advancePedestrian(p,path,0,.5,{clear:()=>true,signal:()=>true});assert.equal(green.moved,.5);assert.equal(p.x,4.5);
 const blocked=advancePedestrian(p,path,0,.5,{clear:()=>false,signal:()=>true});assert.equal(blocked.reason,'blocked');assert.equal(p.x,4.5);
 const small=createPedestrianPlanner(()=>true,{minX:5,maxX:25,minZ:5,maxZ:25});const alt=small.find({x:10,z:10},{x:20,z:10},{x:15,z:10});assert(alt.length>11&&alt.every(q=>Math.hypot(q.x-15,q.z-10)>=1.5));
 assert.deepEqual(planner.find({x:999,z:0},{x:0,z:0}),[]);assert(sw.includes('./npc-navigation.js'));
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(!game.includes('canRebaseResident(p,body.position'));assert(game.includes('advancePedestrian(p,npc.route187')&&game.includes('npc.travel187')&&game.includes('npc.retry187=1'));
 console.log(`PASS V18.7: ${routes} appointment routes, ${steps} walking steps, ${crossings} crossing entries, max path ${maxLength.toFixed(1)}m; red/green signals, blockers and alternate route`);
}

// V18.8: conversation branches, valid destinations, migration and one-time mission rewards.
{
 const {RESIDENTS,meetResident}=await import('../living-city.js');
 const {dialogueNode,recordTalk,normalizeTalk,TOPICS,acceptTalkMission,talkMission}=await import('../npc-dialogue.js');
 const {placeById}=await import('../city-life.js');
 const p=defaultProfile();let nodes=0;
 for(const r of RESIDENTS){
  assert(meetResident(p.life.residents,r.id,600));
  for(const minutes of [0,400,600,750,900,1100,1250])for(const weather of ['clear','cloudy','rain','fog'])for(const topic of TOPICS){
   const n=dialogueNode(r,topic,{minutes,weather,known:true,entry:p.life.residents.met[r.id],activities:p.activities,label:id=>{assert(placeById(id),id);return placeById(id).label;}});assert(n.text.length>0);for(const o of n.options){if(o.type==='gps')assert(placeById(o.id));if(o.type==='topic')assert(TOPICS.includes(o.id));}nodes++;
  }
  for(let i=0;i<25;i++)assert(recordTalk(p.life.residents,r.id,'work',i));assert.equal(p.life.residents.met[r.id].talk.length,20);
  assert(meetResident(p.life.residents,r.id,900));assert.equal(p.life.residents.met[r.id].talk.length,20);assert.equal(p.life.residents.met[r.id].count,2);
  const m=talkMission(r.id);if(m){const a={active:null,completed:[]};assert(!acceptTalkMission(a,r.id,m.id,false));assert(!acceptTalkMission(a,r.id,'invalid',true));assert(acceptTalkMission(a,r.id,m.id,true));assert(!acceptTalkMission(a,r.id,m.id,true));a.active=null;a.completed.push(m.id);assert(!acceptTalkMission(a,r.id,m.id,true));}
 }
 const restored=migrateSave(serializeSave(p),18,17).profile;assert.deepEqual(restored.life.residents,p.life.residents);
 assert.deepEqual(normalizeTalk([{topic:'invalid',minute:0},{topic:'hello',minute:-1},{topic:'work',minute:null}]),[{topic:'hello',minute:1439}]);
 const old=defaultProfile();old.life.residents.met.minh={count:3,last:200};assert.deepEqual(migrateSave(serializeSave(old),18,17).profile.life.residents.met.minh,{count:3,last:200,talk:[]});
 assert(sw.includes('./npc-dialogue.js'));console.log(`PASS V18.8: ${nodes} dialogue nodes, bounded history, legacy migration, mission gating and repeat prevention`);
}

// V18.9: bounded friendship, actual inventory transfer, reputation and receipts.
{
 const {RESIDENTS,meetResident}=await import('../living-city.js');
 const {SOCIAL_TOPICS,GIFTS,normalizeSocial,learnSocial,giftOptions,giveGift,friendship,friendshipLabel,reputation,retailDiscount}=await import('../npc-social.js');
 const {quoteDiscountedCart,checkout,normalizeRetail}=await import('../retail.js');
 const {SIDE_MISSIONS}=await import('../mission-system.js');
 const p=defaultProfile();p.cash=10000;let actions=0;
 assert.equal(reputation(p),0);assert.equal(retailDiscount(p),0);
 for(const k of GIFTS)p.life.retail.inventory[k]=20;
 for(const r of RESIDENTS){
  assert(!giveGift(p,r.id,'water',true));assert(meetResident(p.life.residents,r.id,500));
  const e=p.life.residents.met[r.id];assert.equal(friendship(e),5);
  for(const topic of SOCIAL_TOPICS){assert(learnSocial(e,topic));assert(!learnSocial(e,topic));actions++;}
  assert(!learnSocial(e,'hello'));assert.equal(friendship(e),30);
  for(const k of GIFTS.slice(0,3)){const n=p.life.retail.inventory[k];assert(!giveGift(p,r.id,k,false));assert(giveGift(p,r.id,k,true));assert.equal(p.life.retail.inventory[k],n-1);assert(!giveGift(p,r.id,k,true));actions++;}
  assert.equal(giftOptions(p,r.id).length,0);assert(!giveGift(p,r.id,'fruit',true));assert.equal(friendship(e),66);assert.equal(friendship(e,true),100);assert.equal(friendshipLabel(66),'Bạn thân');
  assert(meetResident(p.life.residents,r.id,700));assert.deepEqual(p.life.residents.met[r.id].social,e.social);
 }
 assert.equal(reputation(p),66);assert.equal(retailDiscount(p),10);
 const q=quoteDiscountedCart(p,'supermarket',{water:5});assert.equal(q.total,54);assert.equal(q.discount,6);
 const cash=p.cash;assert(checkout(p,'supermarket',{water:5}).ok);assert.equal(p.cash,cash-54);assert.equal(p.life.retail.receipts.at(-1).rate,10);
 p.activities.completed=SIDE_MISSIONS.map(m=>m.id);assert.equal(reputation(p),100);
 const restored=migrateSave(serializeSave(p),18,17).profile;assert.deepEqual(restored.life.residents,p.life.residents);assert.deepEqual(restored.life.retail,p.life.retail);assert.equal(reputation(restored),100);
 assert.deepEqual(normalizeSocial({topics:['routine','routine','wrong'],gifts:['water','water','milk','bread','fruit']}),{topics:['routine'],gifts:['water','milk','bread']});
 assert.equal(normalizeRetail({receipts:[{shop:'supermarket',items:{water:5},total:1,rate:10}]}).receipts.length,0);
 const low=defaultProfile();low.activities.completed=SIDE_MISSIONS.slice(0,3).map(m=>m.id);assert.equal(retailDiscount(low),5);assert.equal(quoteDiscountedCart(low,'supermarket',{water:5}).total,57);
 const empty=defaultProfile();meetResident(empty.life.residents,'minh',500);assert(!giveGift(empty,'minh','water',true));assert(sw.includes('./npc-social.js'));
 console.log(`PASS V18.9: ${actions} unique social actions, 9 residents, repeat/remote/empty-gift rejection, 0/5/10% discounts, exact debit, receipt validation and save round-trip`);
}

// V19.0: integration and invalid input boundaries.
{
 const {snapshotWorldSettings}=await import('../world-system.js');
 const {appointment,residentLocation,NPC_HOUSEHOLDS}=await import('../npc-routines.js');
 const {RESIDENTS,meetResident}=await import('../living-city.js');
 const {dialogueNode}=await import('../npc-dialogue.js');
 const {friendship,reputation,giftOptions}=await import('../npc-social.js');
 const {persistSave,recoverSave}=await import('../save-center-core.js');
 const p=defaultProfile(),storageMap=new Map(),storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,v)};
 let checks=0;
 for(const r of RESIDENTS){meetResident(p.life.residents,r.id,1439);for(const time of [0,365,455,725,820,1030,1190,1439]){
  const plan=appointment(r.id,time,'clear');const label=id=>id;
  assert(residentLocation(plan,{site186:plan.place},label).startsWith('Đang ở'));
  assert(residentLocation(plan,{site186:plan.place,travel187:true},label).startsWith('Đang trên đường'));
  assert(residentLocation(plan,{site186:plan.place,resting186:true},label).startsWith('Đang nghỉ'));
  assert(residentLocation(plan,null,label).startsWith('Điểm đến dự kiến'));
  assert(dialogueNode(r,'routine',{minutes:time,weather:'clear',entry:p.life.residents.met[r.id],activities:p.activities,label,location:{travel187:true}}).text.includes('Đang trên đường'));checks+=5;
 }}
 assert.equal(appointment('constructor',100),null);assert.equal(appointment('__proto__',100),null);
 const base=reputation(p);p.life.residents.met.fake={count:1,social:{topics:['work'],gifts:['water','milk','bread']}};p.activities.completed=['unknown','unknown2'];assert.equal(reputation(p),base);assert.deepEqual(giftOptions(p,'fake'),[]);delete p.life.residents.met.fake;p.activities.completed=[];
 assert.equal(friendship({count:0}),0);assert.equal(friendship({count:NaN}),0);
 for(const [minutes,weather] of [[1439.8,'rain'],[1442.5,'fog'],[-1,'clear'],[510.125,'cloudy']]){
  assert(snapshotWorldSettings(p.settings,{minutes,weather}));assert(persistSave(storage,p,18,17).ok);const q=recoverSave(storage,18,17).profile;assert.equal(q.settings.worldMinutes,((minutes%1440)+1440)%1440);assert.equal(q.settings.weather,weather);assert.deepEqual(q.life.residents,p.life.residents);checks+=4;
 }
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(game.includes('snapshotWorldSettings(profile.settings,liveWorld)'));assert(game.includes('location:npc'));assert(game.includes('delta=friendship'));assert(game.includes('taxiPassenger()||detached(viewMode)||seated||activeRace'));
 console.log(`PASS V19.0: ${checks} schedule/dialogue/save assertions, invalid resident and mission IDs, social score bounds, save clock and interaction guard wiring`);
}

// V19.1: civic blocks replace only unassigned lots; all old sites remain stable.
{
 const {CIVIC_PLACES,CIVIC_FOUNTAIN,buildCivicBlock,createCivicFountain,civicDistrict}=await import('../civic-district.js');
 const {PLACES,GPS_PLACES,placeById,expansionBlocks,insideCity,expansionDistrict}=await import('../city-life.js');
 const {findRoute,ROAD_EDGES}=await import('../navigation.js');
 const {taxiStop,clearTaxiRoute}=await import('../taxi-service.js');
 const solids=[],noop=()=>{};for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+r&&Math.abs(z-bz)<d+r);
 assert.equal(expansionBlocks().length,30);assert.equal(new Set(GPS_PLACES.map(p=>p.id)).size,GPS_PLACES.length);assert.equal(PLACES.length,31);
 let parts=0,lit=0,colliders=0,signs=0,routes=0;
 for(const p of CIVIC_PLACES){assert.equal(placeById(p.id),p);assert.equal(expansionBlocks().find(b=>b.x===p.bx&&b.z===p.bz).facility,p);assert.equal(expansionDistrict(p.x,p.z),'Khu hành chính Thành Tuyên');
  assert(clear(p.x,p.z)&&clear(p.x,p.z-.8));
  const validate=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-p.bx)+w/2<=10&&Math.abs(z-p.bz)+d/2<=10);};
  buildCivicBlock({part:(...v)=>{validate(...v);parts++;},night:(...v)=>{validate(...v);lit++;},solid:([x,z,w,d])=>{assert(w>0&&d>0&&Math.abs(x-p.bx)+w<=10&&Math.abs(z-p.bz)+d<=10);colliders++;},sign:(site,x,y,z,key)=>{assert.equal(site,p);assert.equal(key,'test');assert([x,y,z].every(Number.isFinite));signs++;},tree:noop,key:'test'},p);
  const stop=taxiStop(p,clear);assert(stop&&clear(stop.foot.x,stop.foot.z,.35));
  for(const from of [{x:0,z:0},placeById('taxi'),placeById('warehouse'),placeById('cafe')]){const plan=planTaxi(from,p,placeById('taxi'),clear);assert(plan&&plan.meters>0&&clearTaxiRoute(plan.trip,clear));assert(findRoute(from,p).length>2);routes++;}
 }
 assert.equal(signs,2);assert(!clear(CIVIC_FOUNTAIN.x,CIVIC_FOUNTAIN.z));
 for(const z of [10.5,13.5,16.5,19.5])assert(clear(111.8,z,1.05));
 for(const [a,b] of ROAD_EDGES.filter(([a,b])=>a.x>=90&&b.x<=120&&Math.abs(a.z)<=30&&Math.abs(b.z)<=30))for(let i=0;i<=30;i++)assert(clear(a.x+(b.x-a.x)*i/30,a.z+(b.z-a.z)*i/30,1.05));
 const sc=new T.Scene(),f=createCivicFountain(T,sc),m=new T.Matrix4();let frames=0;
 for(const [level,count] of Object.entries({low:0,medium:12,high:18,ultra:24})){for(let t=0;t<120;t++){f.update(t*16.667,CIVIC_FOUNTAIN,level);assert.equal(f.mesh.count,count);assert.equal(f.mesh.visible,count>0);for(let i=0;i<count;i++){f.mesh.getMatrixAt(i,m);assert(m.elements.every(Number.isFinite));assert(Math.hypot(m.elements[12]-CIVIC_FOUNTAIN.x,m.elements[14]-CIVIC_FOUNTAIN.z)<2.1);assert(m.elements[13]>.6&&m.elements[13]<3);}frames++;}}
 f.update(0,{x:0,z:0},'ultra');assert(!f.mesh.visible);f.update(0,CIVIC_FOUNTAIN,'ultra',true);assert(!f.mesh.visible);assert(civicDistrict(200,0)===null);
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const snippet of ['civicFountain.update(time,body.position,quality.level','if(p.civic)return openCivicDesk(p.id)','civicadmin:[','civicplaza:[','p.civic?\'#e8c38c\''])assert(game.includes(snippet));assert(sw.includes('./civic-district.js'));
 console.log(`PASS V19.1: 2 civic lots, ${parts} static parts, ${lit} illuminated parts, ${colliders} colliders, ${signs} signs, ${routes} taxi/GPS route cases, 4 parking bays, ${frames} fountain frames and interaction wiring`);
}

// V19.2: owned luxury home, architectural footprints and four purchasable outfits.
{
 const {LUXURY_PLACE,buildLuxuryBlock,luxuryDistrict}=await import('../luxury-district.js');
 const {PLACES,placeById,insideCity,expansionBlocks}=await import('../city-life.js');
 const {HOMES,garageLayout,storeHomeCar,releaseHomeCar,sellHome,setHomeStyle}=await import('../housing.js');
 const {ownsHeldItem}=await import('../interactive-items.js');
 const {OUTFITS,acquireOutfit,buildCharacter,dressCharacter}=await import('../character.js');
 const {taxiStop,clearTaxiRoute}=await import('../taxi-service.js');
 const {findRoute}=await import('../navigation.js');
 const solids=[],noop=()=>{};for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+r&&Math.abs(z-bz)<d+r);
 let parts=0,lit=0,colliders=0,routes=0;
 for(const p of [placeById('villa'),LUXURY_PLACE]){
  assert.equal(expansionBlocks().find(b=>b.x===p.bx&&b.z===p.bz).facility,p);assert.equal(luxuryDistrict(p.x,p.z),'Khu biệt thự cao cấp');assert(clear(p.x,p.z));
  const validate=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-p.bx)+w/2<=10&&Math.abs(z-p.bz)+d/2<=10);};
  buildLuxuryBlock({part:(...v)=>{validate(...v);parts++;},night:(...v)=>{validate(...v);lit++;},solid:([x,z,w,d])=>{assert(w>0&&d>0&&Math.abs(x-p.bx)+w<=10&&Math.abs(z-p.bz)+d<=10);colliders++;},sign:noop,tree:noop,key:'test'},p);
  const stop=taxiStop(p,clear);assert(stop&&clear(stop.foot.x,stop.foot.z,.35));
  for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('warehouse')]){const plan=planTaxi(from,p,placeById('taxi'),clear);assert(plan&&clearTaxiRoute(plan.trip,clear));assert(findRoute(from,p).length>2);routes++;}
 }
 const p=defaultProfile();p.cash=20000;assert.equal(HOMES.length,6);assert(buyHome(p,'luxvilla').ok);assert.equal(p.cash,12200);assert(!buyHome(p,'luxvilla').ok);assert(hasHome(p.life.housing,'luxvilla'));assert(ownsHeldItem(p,'homeKey'));assert(setHomeLock(p.life.housing,'luxvilla',true));assert(setHomeStyle(p,'luxvilla',2));assert(garageLayout('luxvilla'));assert(setHomeLock(p.life.housing,'luxvilla',false));
 const loc=placeById('luxvilla');assert(storeHomeCar(p,'luxvilla',{x:loc.x,z:loc.z,yaw:0},loc,clear));assert(!sellHome(p,'luxvilla').ok);
 const root=new T.Group(),rig=buildCharacter(T,root,OUTFITS[0],true);assert(!rig.streetAccent.visible);
 for(let i=11;i<15;i++){const before=p.cash;assert(acquireOutfit(p,i).ok);assert.equal(p.cash,before-OUTFITS[i].price);assert(acquireOutfit(p,i).ok);assert.equal(p.cash,before-OUTFITS[i].price);dressCharacter(rig,OUTFITS[i]);assert(rig.streetAccent.visible);assert.equal(rig.streetAccent.material.color.getHex(),OUTFITS[i].streetAccent);}
 dressCharacter(rig,OUTFITS[0]);assert(!rig.streetAccent.visible);
 const q=migrateSave(serializeSave(p),18,OUTFITS.length).profile;assert(hasHome(q.life.housing,'luxvilla'));assert.equal(q.life.housing.styles.luxvilla,2);assert.equal(q.life.housing.garage.home,'luxvilla');assert.equal(q.outfit,14);assert(releaseHomeCar(q,'luxvilla',loc,clear));assert(sellHome(q,'luxvilla').ok);assert(!hasHome(q.life.housing,'luxvilla'));assert(!hasHome(defaultProfile().life.housing,'luxvilla'));
 assert(sw.includes('./luxury-district.js'));console.log(`PASS V19.2: ${parts} static parts, ${lit} illuminated parts, ${colliders} colliders, ${routes} taxi/GPS routes, 5 housing choices, purchase/lock/style/garage/sale/save, 4 streetwear outfits and trim`);
}

// V19.3: new apartment, local floor access, ownership and parking.
{
 const {APARTMENT_PLACE,APARTMENT_INFO,apartmentAccess,buildApartmentBlock,apartmentDistrict}=await import('../apartment-district.js');
 const {placeById,expansionBlocks,insideCity}=await import('../city-life.js');
 const {HOMES,garageLayout,storeHomeCar,releaseHomeCar,sellHome,setHomeStyle,homeAllowed,homeById,homeLayout}=await import('../housing.js');
 const {ownsHeldItem}=await import('../interactive-items.js');
 const {taxiStop,clearTaxiRoute}=await import('../taxi-service.js');
 const {findRoute}=await import('../navigation.js');
 const solids=[],noop=()=>{};for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+r&&Math.abs(z-bz)<d+r);
 let parts=0,lit=0,colliders=0,routes=0,access=0;
 for(const p of [placeById('apartment'),APARTMENT_PLACE]){
  assert.equal(expansionBlocks().find(b=>b.x===p.bx&&b.z===p.bz).facility,p);assert(apartmentDistrict(p.x,p.z));assert(clear(p.x,p.z)&&clear(p.x,p.z-.8));
  const validate=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-p.bx)+w/2<=10&&Math.abs(z-p.bz)+d/2<=10);};
  buildApartmentBlock({part:(...v)=>{validate(...v);parts++;},night:(...v)=>{validate(...v);lit++;},solid:([x,z,w,d])=>{assert(w>0&&d>0&&Math.abs(x-p.bx)+w<=10&&Math.abs(z-p.bz)+d<=10);colliders++;},sign:noop,tree:noop,key:'test'},p);
  for(const dz of [-6,-2,2,6])assert(clear(p.bx+8,p.bz+dz,1.05));
  const stop=taxiStop(p,clear);assert(stop&&clear(stop.foot.x,stop.foot.z));
  for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('warehouse')]){const plan=planTaxi(from,p,placeById('taxi'),clear);assert(plan&&clearTaxiRoute(plan.trip,clear));assert(findRoute(from,p).length>2);routes++;}
  for(let f=0;f<=APARTMENT_INFO[p.id].floors+1;f++)for(const own of [false,true])for(const locked of [false,true]){assert.equal(apartmentAccess(p.id,f,own,locked),f===APARTMENT_INFO[p.id].unit&&own&&!locked);access++;}
 }
 const p=defaultProfile();p.cash=20000;assert.equal(HOMES.length,6);assert(!hasHome(p.life.housing,'skyapt'));assert(buyHome(p,'skyapt').ok);assert.equal(p.cash,14800);assert(!buyHome(p,'skyapt').ok);assert(ownsHeldItem(p,'homeKey'));assert(setHomeStyle(p,'skyapt',2));assert(setHomeLock(p.life.housing,'skyapt',true));assert(!apartmentAccess('skyapt',12,true,true));assert(setHomeLock(p.life.housing,'skyapt',false));
 const h=homeById('skyapt'),l=homeLayout('skyapt');assert(homeAllowed(h.id,h.center+l.spawn[0],l.spawn[1],.35));assert(garageLayout(h.id));
 const loc=placeById(h.id);assert(storeHomeCar(p,h.id,{x:loc.x,z:loc.z,yaw:0},loc,clear));assert(!sellHome(p,h.id).ok);
 const q=migrateSave(serializeSave(p),18,15).profile;assert(hasHome(q.life.housing,h.id));assert.equal(q.life.housing.styles[h.id],2);assert.equal(q.life.housing.garage.home,h.id);assert(releaseHomeCar(q,h.id,loc,clear));assert(sellHome(q,h.id).ok);assert(!hasHome(q.life.housing,h.id));
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const snippet of ['openApartmentLift(id)','apartmentAccess(id,i+1','skyapt:[','apartment:['])assert(game.includes(snippet));assert(sw.includes('./apartment-district.js'));
 console.log(`PASS V19.3: ${parts} static parts, ${lit} illuminated parts, ${colliders} colliders, 8 parking markings, ${routes} taxi/GPS routes, ${access} floor access cases, new property purchase/lock/style/garage/sale/save`);
}

// V19.4: both new mall counters are local, transactional and reachable; house lot stays compatible.
{
 const {MALL_PLACES,buildMallBlock,mallDistrict}=await import('../mall-district.js');
 const {HOME_ASSET,HOME_MODEL_PATH,HOME_FIT,homeExteriorCollider,homeExteriorTransform,createHomeExteriorLoader}=await import('../imported-home.js');
 const {placeById,insideCity,expansionBlocks}=await import('../city-life.js');
 const {retailById,retailAllowed,retailLayout,checkout}=await import('../retail.js');
 const {taxiStop,clearTaxiRoute}=await import('../taxi-service.js');
 const {findRoute}=await import('../navigation.js');
 const {createHash}=await import('node:crypto');
 const {GLTFLoader}=await import('../addons/loaders/GLTFLoader.js');
 const p=placeById('luxvilla'),solids=[],noop=()=>{};let importedCount=0;
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:(site)=>{assert.equal(site,p);importedCount++;}});
 assert.equal(importedCount,1);assert(solids.some(s=>s.every((v,i)=>v===homeExteriorCollider(p)[i])));
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+r&&Math.abs(z-bz)<d+r);
 let routes=0,parts=0,lights=0;const verify=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-195)+w/2<=10&&Math.abs(z+45)+d/2<=10);};
 buildMallBlock({part:(...a)=>{verify(...a);parts++;},night:(...a)=>{verify(...a);lights++;},solid:noop,sign:noop,tree:noop,key:'test'},MALL_PLACES[0]);
 for(const site of [...MALL_PLACES,p]){assert(clear(site.x,site.z));assert(taxiStop(site,clear));for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('warehouse')]){const q=planTaxi(from,site,placeById('taxi'),clear);assert(q&&clearTaxiRoute(q.trip,clear));assert(findRoute(from,site).length>2);routes++;}}
 for(const site of MALL_PLACES){assert(mallDistrict(site.x,site.z));const s=retailById(site.id),l=retailLayout(site.id);assert(retailAllowed(site.id,s.center+l.spawn[0],l.spawn[1],.35));assert(retailAllowed(site.id,s.center+l.counter[0],l.counter[1],.35));const profile=defaultProfile();profile.cash=1000;const item=s.items[0];assert(checkout(profile,site.id,{[item]:2}).ok);assert.equal(profile.life.retail.inventory[item],2);const q=migrateSave(serializeSave(profile),18,15).profile;assert.equal(q.life.retail.inventory[item],2);assert.equal(q.life.retail.receipts[0].shop,site.id);}
 const data=readFileSync(new URL('../'+HOME_MODEL_PATH,import.meta.url));const manifest=JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url),'utf8'));assert.equal(manifest.assets.find(a=>a.id===HOME_ASSET).sha256,createHash('sha256').update(data).digest('hex'));
 // Real GLTFLoader geometry parsing; image bitmap decoding is stubbed for Node, no GPU claim.
 globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
 const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 const model=homeExteriorTransform(T,gltf.scene.clone(true),p),b=new T.Box3().setFromObject(model),dim=b.getSize(new T.Vector3());assert(Math.abs(Math.max(dim.x,dim.z)-HOME_FIT)<1e-5);assert(Math.abs(b.min.y-.25)<1e-5);assert(b.min.x>p.bx-8&&b.max.x<p.bx+9&&b.min.z>p.bz-9&&b.max.z<p.bz+9);
 let meshes=0;model.traverse(o=>{if(o.isMesh){meshes++;assert(o.geometry.attributes.position.count>0);}});assert(meshes>100);
 const group=new T.Group(),fallback=new T.Group();group.add(fallback);let requests=0;const loader=createHomeExteriorLoader(T,group,fallback,p,async()=>{requests++;return gltf.scene;});loader.update({x:0,z:0},false);assert.equal(requests,0);loader.update({x:p.x,z:p.z},false,true);assert.equal(requests,0);loader.update({x:p.x,z:p.z},false);await new Promise(r=>setImmediate(r));assert.equal(loader.status,'ready');loader.update({x:p.x,z:p.z},false);assert(!fallback.visible);loader.update({x:0,z:0},false);assert(fallback.visible);assert.equal(requests,1);
 assert(sw.includes('./'+HOME_MODEL_PATH)&&sw.includes('./mall-district.js')&&sw.includes('./imported-home.js'));
 console.log(`PASS V19.4: ${meshes} GLB meshes, fitted dimensions ${dim.toArray().map(x=>x.toFixed(2)).join(' x ')} m, lazy loading and safe fallback; ${parts} mall parts, ${lights} lights, two shop transactions and save roundtrips, ${routes} taxi/GPS routes`);
}

// V19.5: industrial geometry, actual career transactions, migration and access.
{
 const {FACTORY_PLACE,INDUSTRIAL_IDS,INDUSTRIAL_JOB,industrialDistrict,buildIndustrialBlock}=await import('../industrial-district.js');
 const {PLACES,JOBS,placeById,expansionBlocks,insideCity,careerTarget,startCareer,advanceCareer,canWork}=await import('../city-life.js');
 const {findRoute}=await import('../navigation.js');
 const {taxiStop,clearTaxiRoute}=await import('../taxi-service.js');
 const noop=()=>{},solids=[];
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:noop});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+r&&Math.abs(z-bz)<d+r);
 assert.equal(placeById('factory'),FACTORY_PLACE);assert.equal(expansionBlocks().find(b=>b.x===165&&b.z===-75).facility,FACTORY_PLACE);assert.equal(JOBS.length,7);
 let parts=0,lights=0,colliders=0,routes=0,signs=0;
 for(const id of INDUSTRIAL_IDS){const p=placeById(id);assert(industrialDistrict(p.x,p.z));assert(clear(p.x,p.z)&&clear(p.x,p.z-.8));
 const verify=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-p.bx)+w/2<=10&&Math.abs(z-p.bz)+d/2<=10);};
 buildIndustrialBlock({part:(...a)=>{verify(...a);parts++;},night:(...a)=>{verify(...a);lights++;},solid:([x,z,w,d])=>{assert(w>0&&d>0&&Math.abs(x-p.bx)+w<=10&&Math.abs(z-p.bz)+d<=10);colliders++;},sign:(site)=>{assert.equal(site,p);signs++;},key:'test'},p);
 assert(taxiStop(p,clear));for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('cafe')]){const q=planTaxi(from,p,placeById('taxi'),clear);assert(q&&clearTaxiRoute(q.trip,clear));assert(findRoute(from,p).length>2);routes++;}}
 let profile=defaultProfile();profile.cash=100;assert(startCareer(profile.life,INDUSTRIAL_JOB.id));assert(!startCareer(profile.life,INDUSTRIAL_JOB.id));
 for(let i=0;i<INDUSTRIAL_JOB.stages.length;i++){const g=careerTarget(profile.life),p=placeById(INDUSTRIAL_JOB.stages[i].place);assert.equal(g.id,p.id);const state={x:p.x,z:p.z,driving:false};assert(!canWork(profile.life,{...state,x:p.x+20}));assert(!advanceCareer(profile,{...state,driving:true}).ok);assert(!advanceCareer(profile,{...state,room:'other'}).ok);assert(canWork(profile.life,state));const r=advanceCareer(profile,state);assert(r.ok);assert.equal(r.reward,i===3?560:0);profile=migrateSave(serializeSave(profile),18,17).profile;assert.equal(profile.cash,i===3?660:100);}
 assert.equal(profile.life.completed.factoryfreight,1);assert.equal(profile.life.career,null);assert(!advanceCareer(profile,{x:156,z:-75,driving:false}).ok);assert.equal(profile.life.history.at(-1).type,'salary');
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const snippet of ['openIndustrialDesk(p.id)','factory:[','warehouse:[','depot:[','serviceNear(id)&&startCareer(profile.life,INDUSTRIAL_JOB.id)'])assert(game.includes(snippet));assert(sw.includes('./industrial-district.js'));
 console.log(`PASS V19.5: ${parts} industrial parts, ${lights} lights, ${colliders} colliders, ${signs} signs, ${routes} GPS/taxi routes; four career stages, remote/vehicle/indoor rejection, exact salary and save roundtrip`);
}

// V19.6: two terminal lots, fixed fare B01, real shared vehicle motion, save restoration.
{
 const {TRANSPORT_PLACES,busRoute,BUS_FARE,buildTransportBlock,transportDistrict}=await import('../transport-district.js');
 const {placeById,expansionBlocks,insideCity}=await import('../city-life.js');
 const {taxiStop,clearTaxiRoute,taxiMotion,advanceTaxi,taxiSnapshot,restoreTaxi}=await import('../taxi-service.js');
 const {findRoute}=await import('../navigation.js');
 const noop=()=>{},solids=[];
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:noop});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+r&&Math.abs(z-bz)<d+r);
 let parts=0,lights=0,colliders=0,routes=0,steps=0;
 for(const p of TRANSPORT_PLACES){assert.equal(placeById(p.id),p);assert.equal(expansionBlocks().find(b=>b.x===p.bx&&b.z===p.bz).facility,p);assert(transportDistrict(p.x,p.z));assert(clear(p.x,p.z)&&clear(p.x,p.z-.8));
 const check=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-p.bx)+w/2<=10&&Math.abs(z-p.bz)+d/2<=10);};
 buildTransportBlock({part:(...a)=>{check(...a);parts++;},night:(...a)=>{check(...a);lights++;},solid:([x,z,w,d])=>{assert(w>0&&d>0&&Math.abs(x-p.bx)+w<=10&&Math.abs(z-p.bz)+d<=10);colliders++;},sign:noop,key:'test'},p);
 for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('cafe')]){const q=planTaxi(from,p,placeById('taxi'),clear);assert(q&&clearTaxiRoute(q.trip,clear));assert(findRoute(from,p).length>2);routes++;}
 const destination=TRANSPORT_PLACES.find(s=>s!==p),ticket=busRoute(p.id,destination.id),base=placeById('taxi');assert.equal(ticket.fare,BUS_FARE);assert(!busRoute(p.id,p.id));assert(!busRoute(p.id,'bank'));
 const plan=planTaxi(p,destination,base,clear);assert(plan&&clearTaxiRoute(plan.trip,clear));plan.fare=ticket.fare;
 const ride={busFrom:p.id,origin:p,destination,plan,fare:ticket.fare,phase:'ready',motion:{index:plan.approach.length,position:plan.pickup.point,done:true,yaw:0},paid:false};
 const profile=defaultProfile();profile.cash=100;const snapshot=()=>taxiSnapshot(ride,p,{x:0,z:0,yaw:0});
 profile.taxiTrip=snapshot();const migrated=migrateSave(serializeSave(profile),18,15).profile;const ready=restoreTaxi(migrated.taxiTrip,placeById,base,clear,profile.cash);assert(ready&&ready.busFrom===p.id&&ready.fare===BUS_FARE);assert(!restoreTaxi(migrated.taxiTrip,placeById,base,clear,0));assert(!restoreTaxi({...migrated.taxiTrip,busFrom:'bank'},placeById,base,clear,100));assert(!restoreTaxi({...migrated.taxiTrip,free:true},placeById,base,clear,100));
 ride.phase='riding';ride.motion=taxiMotion(plan.trip);while(!ride.motion.done){advanceTaxi(ride.motion,plan.trip,.05,6);assert(clear(ride.motion.position.x,ride.motion.position.z,1.05));steps++;if(steps%100===0){const resumed=restoreTaxi(snapshot(),placeById,base,clear,100);assert(resumed&&resumed.fare===BUS_FARE);}}
 ride.phase='arrived';assert(settleTaxi(profile,ride));assert.equal(profile.cash,100-BUS_FARE);assert(!settleTaxi(profile,ride));const arrived=restoreTaxi(snapshot(),placeById,base,clear,profile.cash);assert(arrived&&arrived.paid&&!settleTaxi(profile,arrived));
 }
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const snippet of ['openTransportDesk(p.id)','serviceNear(from)','setBusVisual196(true)','setBusVisual196(!!r.busFrom)','Lên xe buýt B01'])assert(game.includes(snippet));assert(sw.includes('./transport-district.js'));
 console.log(`PASS V19.6: ${parts} terminal parts, ${lights} lights, ${colliders} colliders, ${routes} GPS/taxi routes, 2 B01 directions, ${steps} motion steps, ticket access and fixed fare, ready/riding/arrived restoration and duplicate payment rejection`);
}

// V19.7: eco tourism, actual terrain geometry, routes, discovery and one-time activity.
{
 const {ECO_PLACES,ECO_MISSION,ECO_WATER,buildEcoDistrict,waterfallDrops,createEcoFalls,ecoDistrict}=await import('../eco-district.js');
 const {buildCountryside}=await import('../countryside-world.js');
 const {placeById,insideCity}=await import('../city-life.js');
 const {RURAL_PLACES,discoverRural}=await import('../countryside.js');
 const {findRoute}=await import('../navigation.js');
 const {clearTaxiRoute}=await import('../taxi-service.js');
 const {startSide,advanceSide,sideTarget}=await import('../mission-system.js');
 const noop=()=>{},solids=[];for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:noop});
 buildCountryside({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,box:{},sphere:{},cylinder:{}});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r);
 let parts=0,lights=0,colliders=0,routes=0,steps=0;
 const check=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(x-w/2>=244&&x+w/2<=330&&z-d/2>=-95&&z+d/2<-63);};
 buildEcoDistrict({part:(...a)=>{check(...a);parts++;},night:(...a)=>{check(...a);lights++;},chunk:noop,solid:()=>colliders++,tree:noop,box:{},sphere:{},keyFor:()=>''});
 assert(!clear(ECO_WATER.x,ECO_WATER.z));
 const p=defaultProfile();p.cash=1000;assert(discoverRural(p.life.rural,'village',{x:275,z:-30}));
 for(const e of ECO_PLACES){assert(placeById(e.id)&&ecoDistrict(e.x,e.z));assert(clear(e.x,e.z)&&clear(e.x,e.z-.8));assert(!discoverRural(p.life.rural,e.id,{x:0,z:0}));assert(discoverRural(p.life.rural,e.id,e));assert(!discoverRural(p.life.rural,e.id,e));
 for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('cafe')]){const plan=planTaxi(from,e,placeById('taxi'),clear);assert(plan&&clearTaxiRoute(plan.trip,clear),e.id);assert(findRoute(from,e).length>2);routes++;}}
 assert(startSide(p.activities,ECO_MISSION.id));assert(!startSide(p.activities,ECO_MISSION.id));
 for(const e of ECO_MISSION.stages){assert.equal(sideTarget(p.activities).x,e.x);assert(!advanceSide(p,{x:e.x,z:e.z,driving:true}).ok);assert(!advanceSide(p,{x:0,z:0}).ok);assert(advanceSide(p,e).ok);}
 assert.equal(p.cash,1360);assert(!startSide(p.activities,ECO_MISSION.id));assert(!advanceSide(p,ECO_MISSION.stages.at(-1)).ok);
 const q=migrateSave(serializeSave(p),18,15).profile;assert.equal(q.cash,1360);assert(q.activities.completed.includes(ECO_MISSION.id));assert.equal(q.life.rural.visited.length,4);assert(q.life.rural.visited.includes('village'));
 const fx=createEcoFalls(T,new T.Scene());for(const [level,count] of [['low',8],['medium',16],['high',24],['ultra',32]])for(let i=0;i<120;i++){fx.update(i*16,{x:315,z:-65},level,false);assert(fx.group.visible&&fx.drops.count===count);assert(waterfallDrops(i*16,count).every(d=>d.y>=.5&&d.y<=4.6&&Number.isFinite(d.x)&&Number.isFinite(d.z)));assert(fx.drops.instanceMatrix.array.every(Number.isFinite));steps++;}fx.update(0,{x:0,z:0},'high',false);assert(!fx.group.visible);fx.update(0,{x:315,z:-65},'high',true);assert(!fx.group.visible);
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(game.includes('openEcoGuide()')&&game.includes("serviceNear('ecoresort')&&startSide")&&game.includes('ecoFalls.update'));assert(sw.includes('./eco-district.js'));
 console.log(`PASS V19.7: ${parts} architecture parts, ${lights} illuminated details, ${colliders} colliders, ${routes} GPS/taxi routes, ${steps} waterfall frames, three discoveries, mission reward and save roundtrip`);
}

// V19.8: farming lifecycle, local access, settlement, persistence and actual instanced geometry.
{
 const {FARM_CROPS,FARM_PLOTS,normalizeFarm,farmAction,stepFarm,createFarmVisual,cropStatus}=await import('../farming.js');
 const {buildCountryside}=await import('../countryside-world.js');
 const {placeById,insideCity}=await import('../city-life.js');
 const {clearTaxiRoute}=await import('../taxi-service.js');
 const p=defaultProfile();assert.deepEqual(Object.values(p.life.farm.seeds),[1,1,1]);
 assert(!farmAction(p,'buy',{id:'rice',near:'ruralmarket'}));assert(!farmAction(p,'plant',{id:'rice',plot:0,near:'ruralmarket'}));assert(!farmAction(p,'plant',{id:'rice',plot:99,near:'ricefields'}));
 const f=p.life.farm;const visual=createFarmVisual(T,new T.Scene());let frames=0,revenue=0;
 for(const [i,c] of FARM_CROPS.entries()){
  assert(farmAction(p,'plant',{id:c.id,plot:i,near:'ricefields'}));assert(!farmAction(p,'plant',{id:c.id,plot:i,near:'ricefields'}));assert.equal(f.seeds[c.id],0);assert(!farmAction(p,'harvest',{plot:i,near:'ricefields'}));
 }
 stepFarm(f,10,'clear');assert(f.plots.every(p=>p.age===0));assert(farmAction(p,'water',{plot:0,near:'ricefields'}));assert(!farmAction(p,'water',{plot:0,near:'ricefields'}));stepFarm(f,1,'clear');assert.equal(f.plots[0].age,1);assert.equal(f.plots[1].age,0);
 const partial=migrateSave(serializeSave(p),18,15).profile;assert.equal(partial.life.farm.plots[0].age,1);assert.equal(partial.life.farm.plots[1].crop,'greens');
 for(let i=0;i<600;i++){stepFarm(f,.1,'rain');visual.update(f,{x:284,z:17},false);assert(visual.mesh.count===72);assert(visual.mesh.instanceMatrix.array.every(Number.isFinite));frames++;}stepFarm(f,.2,'clear');assert(f.plots.every((p,i)=>p.age===FARM_CROPS[i].seconds));assert(cropStatus(f.plots[0]).includes('thu hoạch'));
 for(const [i,c] of FARM_CROPS.entries()){
  assert(!farmAction(p,'harvest',{plot:i,near:'ruralmarket'}));assert(farmAction(p,'harvest',{plot:i,near:'ricefields'}));assert(!farmAction(p,'harvest',{plot:i,near:'ricefields'}));assert.equal(f.produce[c.id],c.yield);assert(!farmAction(p,'sell',{id:c.id,near:'ricefields'}));assert(farmAction(p,'sell',{id:c.id,near:'ruralmarket'}));assert(!farmAction(p,'sell',{id:c.id,near:'ruralmarket'}));revenue+=c.yield*c.sale;assert.equal(p.cash,revenue);
 }
 assert.equal(f.harvested,3);assert.equal(f.earned,revenue);assert(farmAction(p,'buy',{id:'rice',near:'ruralmarket'}));assert.equal(p.cash,revenue-12);assert.equal(f.seeds.rice,1);visual.update(f,{x:284,z:17},false);assert.equal(visual.mesh.count,0);visual.update(f,{x:0,z:0},false);assert(!visual.group.visible);visual.update(f,{x:284,z:17},true);assert(!visual.group.visible);
 const q=migrateSave(serializeSave(p),18,15).profile;assert.deepEqual(q.life.farm,f);assert.equal(q.cash,p.cash);assert.equal(normalizeFarm({plots:[{crop:'fake',age:Infinity}]}).plots[0],null);assert.equal(normalizeFarm({seeds:{rice:-1}}).seeds.rice,0);
 const noop=()=>{},solids=[];for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:noop});buildCountryside({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,box:{},sphere:{},cylinder:{}});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r);let routes=0;
 for(const id of ['ricefields','ruralmarket']){const e=placeById(id);assert(clear(e.x,e.z)&&clear(e.x,e.z-.8));for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('cafe')]){const route=planTaxi(from,e,placeById('taxi'),clear);assert(route&&clearTaxiRoute(route.trip,clear),id);routes++;}}
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');for(const s of ['openFarmDesk(p.id)','serviceNear(id)','farmAction(profile,action','stepFarm(profile.life.farm','farmVisual.update'])assert(game.includes(s));assert(sw.includes('./farming.js'));
 console.log(`PASS V19.8: 3 crops, 3 plots, ${frames} growth frames, 72 instanced crops, ${routes} GPS/taxi routes, plant/water/rain/harvest/market, local access, repeat rejection, ${revenue} gross game currency and save roundtrip`);
}

// V19.9: real eastward expansion, shared terrain, bridge, route graph, tunnel and persisted discovery.
{
 const {HIGHWAY_START,HIGHWAY_LIMIT,HIGHWAY_NODES,HIGHWAY_EDGES,HIGHWAY_PLACES,HIGHWAY_WATER,buildHighway,tunnelCameraHeight}=await import('../highway-world.js');
 const {WORLD_BOUNDS,insideCity,placeById,expansionDistrict}=await import('../city-life.js');
 const {buildCountryside}=await import('../countryside-world.js');
 const {findRoute,ROAD_NODES,ROAD_EDGES,routeLength}=await import('../navigation.js');
 const {clearTaxiRoute,taxiMotion,advanceTaxi,restoreTaxi,taxiSnapshot}=await import('../taxi-service.js');
 const {discoverRural}=await import('../countryside.js');
 const {surfaceStrips,groundGrade,alignVehicle}=await import('../terrain.js');
 const {chunkKey}=await import('../streaming.js');
 const noop=()=>{},solids=[];for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 buildExpansion({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:noop});
 buildCountryside({part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,box:{},sphere:{},cylinder:{}});
 const clear=(x,z,r=.35)=>insideCity(x,z,r)&&!solids.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r);
 assert.equal(WORLD_BOUNDS.maxX,HIGHWAY_LIMIT);assert.equal(HIGHWAY_LIMIT-HIGHWAY_START,180);assert(insideCity(574,0,.35)&&!insideCity(575,0,.35));assert(!insideCity(450,12,.35)&&insideCity(450,0,1.05));
 assert.equal(new Set(ROAD_NODES.map(n=>n.id)).size,ROAD_NODES.length);assert(HIGHWAY_NODES.every(n=>ROAD_NODES.some(q=>q.x===n.x&&q.z===n.z)));assert(HIGHWAY_EDGES.every(e=>ROAD_EDGES.includes(e)));
 let parts=0,lights=0,colliders=0,strips=0,signs=0,chunks=new Set(),samples=0,routes=0,motionSteps=0;
 const check=(c,x,y,z,w,h,d)=>{assert([c,x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);assert(x>=390&&x<=575&&Math.abs(z)<=95);};
 buildHighway({part:(...a)=>{check(...a);parts++;},night:(...a)=>{check(...a);lights++;},chunk:k=>{if(k)chunks.add(k);},solid:()=>colliders++,tree:noop,sphere:{},keyFor:chunkKey,sign:()=>signs++,surface:(...a)=>{check(...a);const [,x,y,z,w,h,d]=a;for(const v of surfaceStrips(x,z,w,d,y+h/2)){assert.equal(v.length,18);for(let i=0;i<v.length;i+=3)assert(Math.abs(v[i+1]-groundHeight(v[i],v[i+2])-y-h/2)<1e-8);strips++;}}});
 for(const [a,b] of HIGHWAY_EDGES){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*2);for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;assert(clear(x,z,1.05),`blocked ${x}:${z}`);assert(Number.isFinite(groundHeight(x,z)));assert(Math.abs(groundGrade(x,z))<=.241);samples++;}}
 assert(Math.abs(groundHeight(395-.01)-groundHeight(395+.01))<.01);assert.equal(groundHeight(450,0),0);assert.equal(groundHeight(530,0),groundHeight(550,0));assert.equal(tunnelCameraHeight(540,0,16,9.4),13.65);assert.equal(tunnelCameraHeight(551,0,16,9.4),16);
 const p=defaultProfile();p.cash=10000;assert(discoverRural(p.life.rural,'village',{x:275,z:-30}));
 for(const site of HIGHWAY_PLACES){const e=placeById(site.id);assert(e&&expansionDistrict(e.x,e.z)&&clear(e.x,e.z));assert(!discoverRural(p.life.rural,e.id,{x:0,z:0}));assert(!discoverRural(p.life.rural,e.id,{...e,driving:true}));assert(discoverRural(p.life.rural,e.id,e));assert(!discoverRural(p.life.rural,e.id,e));
  for(const from of [{x:0,z:0},placeById('taxi'),placeById('realestate'),placeById('cafe')]){const plan=planTaxi(from,e,placeById('taxi'),clear);assert(plan&&clearTaxiRoute(plan.trip,clear),`no taxi ${e.id}`);const route=findRoute(from,e);assert(route.length>5&&route.some(v=>v.x===450&&v.z===0));assert(routeLength(route)>180);routes++;
   if(from.x===0){const m=taxiMotion(plan.trip),root=new T.Object3D();while(!m.done){advanceTaxi(m,plan.trip,.1,9);assert(clear(m.position.x,m.position.z,1.05));root.position.set(m.position.x,0,m.position.z);root.rotation.y=m.yaw;alignVehicle(root);assert.equal(root.position.y,groundHeight(m.position.x,m.position.z));assert([root.rotation.x,root.rotation.z].every(Number.isFinite));motionSteps++;if(motionSteps%100===0){const ride={origin:from,destination:e,phase:'riding',fare:plan.fare,plan,motion:m};assert(restoreTaxi(taxiSnapshot(ride,from,from),placeById,placeById('taxi'),clear,p.cash));}}}
  }
 }
 const saved=migrateSave(serializeSave(p),18,15).profile;assert.equal(saved.life.rural.visited.length,5);assert(saved.life.rural.visited.includes('village'));assert(HIGHWAY_PLACES.every(e=>saved.life.rural.visited.includes(e.id)));assert(WATER_SITES.includes(HIGHWAY_WATER));
 const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(source.includes('tunnelCameraHeight(camera.position.x')&&source.includes('point(450,0)'));assert(sw.includes('./highway-world.js'));
 console.log(`PASS V19.9: 180 m extension, ${HIGHWAY_NODES.length} new road nodes, ${HIGHWAY_EDGES.length} road edges, ${parts} static parts, ${lights} lights, ${colliders} colliders, ${strips} terrain strips, ${signs} signs, ${chunks.size} chunks, ${samples} road clearance samples, ${routes} GPS/taxi cases, ${motionSteps} taxi motion steps, four discoveries and save roundtrip`);
}

// V20.0: integrated map audit, collision equivalence, stable streaming and offline model headers.
{
 const {createCityCollision}=await import('../city-collision.js');
 const {GPS_PLACES,placeById,insideCity}=await import('../city-life.js');
 const {buildCountryside}=await import('../countryside-world.js');
 const {createChunkStreamer}=await import('../streaming.js');
 const {OFFLINE_MODELS,validGLBHeader}=await import('../offline-models.js');
 const {clearTaxiRoute}=await import('../taxi-service.js');
 const {createHash}=await import('node:crypto');
 const noop=()=>{},solids=[];for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j+8)%4!==0)solids.push([i*30+15,j*30+15,7.5,7.5]);
 solids.push([-5.9,6.5,.22,.22],[-5.9,21.5,.22,.22],[-6.1,12.6,.66,.66],[-6.1,17.4,.66,.66],[-5.55,10.2,.3,.95],[-15,38,3.5,1.45],[-19,51.7,1.4,.9],[-11,51.7,1.4,.9]);
 const host={part:noop,night:noop,chunk:noop,solid:v=>solids.push(v),sign:noop,tree:noop,customHome:noop,box:{},sphere:{},cylinder:{}};buildExpansion(host);buildCountryside(host);
 const idx=createCityCollision(solids),brute=(x,z,r)=>solids.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r),clear=(x,z,r=.35)=>insideCity(x,z,r)&&!idx.blocked(x,z,r);let samples=0,routes=0;
 for(let x=-95;x<=575;x+=7)for(let z=-95;z<=95;z+=7)for(const r of [0,.34,1.05,2.5]){assert.equal(idx.blocked(x,z,r),brute(x,z,r));samples++;}
 for(const [x,z,w,d] of solids)for(const r of [0,.34,1.05])for(const a of [x-w-r,x+w+r,x-w-r+.0001,x+w+r-.0001]){assert.equal(idx.blocked(a,z,r),brute(a,z,r));samples++;}
 assert(idx.blocked(NaN,0,.34));assert(idx.blocked(0,0,-1));
 for(const p of GPS_PLACES){assert(clear(p.x,p.z),p.id);for(const from of [{x:0,z:0},placeById('realestate'),placeById('taxi')]){if(from.id===p.id)continue;const plan=planTaxi(from,p,placeById('taxi'),clear);assert(plan&&clearTaxiRoute(plan.trip,clear)&&clearTaxiRoute(plan.approach,clear),p.id);routes++;}}
 const stream=createChunkStreamer(1);const a=stream.update(0,0),keys=stream.keys;for(let i=0;i<600;i++){assert.equal(stream.update(i%29,0),a);assert.equal(stream.keys,keys);}assert.notEqual(stream.update(30,0),a);assert.notEqual(stream.keys,keys);assert.equal(stream.count,9);assert(stream.has(30,0));
 const manifest=JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url),'utf8'));for(const path of OFFLINE_MODELS){const data=readFileSync(new URL('../'+path,import.meta.url));assert(validGLBHeader(data.buffer.slice(data.byteOffset,data.byteOffset+12),data.length));assert(!validGLBHeader(data.buffer.slice(data.byteOffset,data.byteOffset+12),data.length-1));const asset=manifest.assets.find(a=>a.path===path);assert(asset?.sha256);assert.equal(createHash('sha256').update(data).digest('hex'),asset.sha256);assert(sw.includes('./'+path));}
 const {createHomeExteriorLoader}=await import('../imported-home.js');const p=placeById('luxvilla'),group=new T.Group(),fallback=new T.Group(),model=new T.Group();model.add(new T.Mesh(new T.BoxGeometry(4,3,5),new T.MeshBasicMaterial()));group.add(fallback);let attempts=0;
 const loader=createHomeExteriorLoader(T,group,fallback,p,async()=>{if(++attempts===1)throw Error('test offline');return model;});const near={x:p.x,z:p.z};const far={x:0,z:0};loader.update(near,false);await new Promise(r=>setImmediate(r));assert.equal(loader.status,'fallback');for(let i=0;i<30;i++)loader.update(near,false);assert.equal(attempts,1);loader.update(far,false);loader.update(near,false);await new Promise(r=>setImmediate(r));loader.update(near,false);assert.equal(loader.status,'ready');assert.equal(attempts,2);assert(!fallback.visible);loader.update(near,false,true);assert(fallback.visible);
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(game.includes('cityCollision.blocked')&&game.includes('lastStaticKeys'));assert(sw.includes('./city-collision.js')&&sw.includes('./offline-models.js'));
 console.log(`PASS V20.0: ${solids.length} map colliders in ${idx.cells} cells, ${samples} collision comparisons, ${GPS_PLACES.length} GPS destinations, ${routes} taxi routes, 600 stable streaming updates, four offline GLB headers and SHA256, retry and safe fallback`);
}

// V20.0.1: real AB geometry, sharper paused preview, decorative gallery and legacy IDs.
{
 const {BIKE_SPECS,buildVietnamBike,poseVietnamBike}=await import('../vietnam-bikes.js');
 const {attachABEffects,updateABEffects}=await import('../ab-premium-fx.js');
 const {abPreviewRatio,createQuality,pixelRatioFor}=await import('../quality.js');
 const {buildCollectorGallery}=await import('../housing.js');
 const {root,wheels}=buildVietnamBike(T,BIKE_SPECS[0]);let count=0,tri=0,hd=0;
 root.traverse(o=>{if(!o.isMesh)return;count++;const p=o.geometry.attributes.position;assert(p.count&&p.array.every(Number.isFinite),o.name);assert(o.geometry.attributes.normal?.array.every(Number.isFinite),o.name);tri+=(o.geometry.index?.count??p.count)/3;if(o.name.startsWith('AB_HD_')){hd++;assert(o.geometry.index?.count>0,o.name);}});
 assert.equal(hd,24);assert(tri>61656&&tri<100000);for(const side of [-1,1]){assert(root.getObjectByName('AB_HD_Badge_'+side).geometry.attributes.position.count>100);assert.equal(root.getObjectByName('AB_HD_GripEnd_'+side).parent.name,'SteeringAssembly');for(const w of wheels)assert.equal(w.getObjectByName('AB_HD_Hub_'+side).parent,w);}
 const rig=attachABEffects(T,root);for(let i=0;i<7;i++){updateABEffects(root,i*860,{headlights:true,active:true,driving:true,signal:'hazard'},{variant:1});assert(rig.flame.visible);assert(rig.eyes.every(e=>e.ring.material.emissiveIntensity>0));poseVietnamBike(T,root,Math.sin(i),4,.016);}
 let samples=0;for(const mobile of [false,true])for(const dpr of [1,2,3])for(const [w,h] of [[390,844],[844,390],[1920,1080],[300,500]]){const r=abPreviewRatio(dpr,w,h,mobile);assert(r<=dpr&&r<=2.25&&r*r*w*h<=(mobile?1500000:3000000)+.001);samples++;}
 assert(abPreviewRatio(3,390,844,true)>pixelRatioFor(createQuality('auto',true),3,390,844));
 const gallery=buildCollectorGallery(T,14);assert.equal(gallery.children.length,2);let galleryMeshes=0;gallery.traverse(o=>{if(o.isMesh){galleryMeshes++;assert(o.geometry.attributes.position.array.every(Number.isFinite));}});assert(gallery.getObjectByName('Katana_Violet_ArtDisplay')&&gallery.getObjectByName('VIP10_Cyber_ArtDisplay'));assert(game.includes('sharpABPreview=false;resize()')&&game.includes("sharpABPreview=m.kind==='ab'"));assert.equal(BIKE_SPECS[0].max,160/3.6);
 console.log(`PASS V20.0.1: ${count} AB meshes, ${tri} triangles, ${hd} HD parts, 7 light states, ${samples} resolution cases, ${galleryMeshes} decorative gallery meshes and stable vehicle ID`);
}

// V20.0.2: reference silhouette, mirror removal limited to AB, coherent rider rig and integrated lamp meshes.
{
 const {BIKE_SPECS,buildVietnamBike,poseVietnamBike}=await import('../vietnam-bikes.js');
 const {attachABEffects,updateABEffects}=await import('../ab-premium-fx.js');
 const {root,wheels}=buildVietnamBike(T,BIKE_SPECS[0]);root.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(root), size=bounds.getSize(new T.Vector3());
 assert(root.userData.mirrors===false&&root.userData.referenceStyle==='V20.0.2');assert(bounds.max.y<1.32&&size.z>1.95&&size.z<2.2);assert(Math.abs(wheels[0].getWorldPosition(new T.Vector3()).z-wheels[1].getWorldPosition(new T.Vector3()).z+1.43)<1e-6);
 for(const spec of BIKE_SPECS.slice(1)){const other=buildVietnamBike(T,spec).root;assert(new T.Box3().setFromObject(other).max.y>1.39);}
 for(const side of [-1,1]){assert.equal(root.getObjectByName('AB_Reference_CowlEdge_'+side).parent.name,'SteeringAssembly');for(const n of ['AB_Reference_CowlEdge_','AB_Reference_HeelPanel_','AB_Reference_Transmission_','AB_SeatStitch_','AB_HD_Badge_']){const o=root.getObjectByName(n+side);assert(o&&o.geometry.attributes.position.count>0&&o.geometry.index?.count>0,n+side);}}
 const rig=attachABEffects(T,root);assert.equal(rig.signals.length,4);assert(rig.signals.every(o=>o.geometry.index.count>0));for(let i=0;i<14;i++){updateABEffects(root,i*860,{headlights:true,driving:true,active:true,signal:'hazard'});poseVietnamBike(T,root,Math.sin(i),8,.016);}
 console.log(`PASS V20.0.2: AB dimensions ${size.x.toFixed(3)} x ${size.y.toFixed(3)} x ${size.z.toFixed(3)} m, 2 mirrors omitted on AB only, 10 paired detail meshes, 4 integrated signals, 14 pose/light states`);
}
