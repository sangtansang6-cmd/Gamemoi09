// V16.6: visual-only weather. Simulation, vehicle handling and saves remain unchanged.
import {groundHeight} from './terrain.js';
export const WEATHER_QUALITY={low:{rain:180,puddles:0},medium:{rain:350,puddles:56},high:{rain:500,puddles:112},ultra:{rain:700,puddles:168}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const fogTarget={clear:.0048,cloudy:.0062,rain:.012,fog:.024};
const mod=(v,m)=>((v%m)+m)%m;
export function createWeatherState(mode='clear'){return {rain:mode==='rain'?1:0,wet:mode==='rain'?1:0,fog:fogTarget[mode]??fogTarget.clear,time:0};}
export function stepWeather(s,mode,dt){dt=Number.isFinite(dt)?clamp(dt,0,.1):0;const approach=(v,t,sec)=>v+(t-v)*(1-Math.exp(-dt/sec));const rainy=mode==='rain';s.rain=approach(s.rain,+rainy,.85);s.wet=approach(s.wet,+rainy,rainy?5:28);s.fog=approach(s.fog,fogTarget[mode]??fogTarget.clear,2.4);s.time+=dt;return s;}
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
// Central city only: staggered along kerbs, away from intersections/paint and buildings.
export function puddleSites(){const r=rng(166),out=[];for(let k=0;k<7;k++)for(let j=0;j<6;j++)for(let axis=0;axis<2;axis++)for(const side of [-1,1]){const a=(k-3)*30+side*(2.75+r()*.65),b=(j-3)*30+10+r()*10;out.push({x:axis?b:a,z:axis?a:b,w:.7+r()*.55,d:1.3+r()*1.4,yaw:axis?Math.PI/2:0});}return out;}
export function puddlePixels(size=64){const data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=(x+.5)/size*2-1,v=(y+.5)/size*2-1,a=Math.atan2(v,u),edge=.86+.07*Math.sin(a*5)+.04*Math.cos(a*9),d=Math.hypot(u,v)/edge,i=(y*size+x)*4;data.set([220,235,245,Math.round(255*clamp((1-d)*6))],i);}return data;}
export function createWeatherRig(T,scene,initial='clear'){
 const state=createWeatherState(initial),max=WEATHER_QUALITY.ultra.rain,rngRain=rng(16606),drops=Array.from({length:max},()=>({x:rngRain()*38-19,y:rngRain()*22,z:rngRain()*38-19,v:12+rngRain()*9,len:.32+rngRain()*.37}));
 const pos=new Float32Array(max*6),geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);geometry.setAttribute('position',attr);
 const rain=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xc8e4f4,transparent:true,opacity:0,depthWrite:false}));rain.name='V16.6 wind-driven rain streaks';rain.frustumCulled=false;rain.visible=false;scene.add(rain);
 const sites=puddleSites(),map=new T.DataTexture(puddlePixels(),64,64,T.RGBAFormat);map.needsUpdate=true;map.minFilter=map.magFilter=T.LinearFilter;
 const puddleMat=new T.MeshStandardMaterial({color:0x91a8b5,map,transparent:true,opacity:0,depthWrite:false,roughness:.14,metalness:.32,envMapIntensity:1.1,polygonOffset:true,polygonOffsetFactor:-1});
 const uniforms={tqRainTime:{value:0},tqRainAmount:{value:0}};
 puddleMat.onBeforeCompile=shader=>{Object.assign(shader.uniforms,uniforms);shader.fragmentShader='uniform float tqRainTime;\nuniform float tqRainAmount;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 #ifdef USE_MAP
 vec2 tqP = vMapUv - vec2(0.5);
 float tqR = length(tqP * vec2(1.0,1.3));
 float tqWave = pow(0.5 + 0.5 * cos(76.0*tqR - tqRainTime*9.0), 12.0);
 diffuseColor.rgb += vec3(0.12,0.17,0.20)*tqWave*tqRainAmount*(1.0-smoothstep(0.16,0.5,tqR));
 #endif`);};puddleMat.customProgramCacheKey=()=> 'tq-puddle-ripple-166';
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2);const puddles=new T.InstancedMesh(plane,puddleMat,sites.length);puddles.name='V16.6 shallow reflective puddles';puddles.visible=false;puddles.renderOrder=1;scene.add(puddles);
 const dummy=new T.Object3D(); // interleave across whole map for lower presets
 const order=sites.map((_,i)=>i).sort((a,b)=>((a*97)%sites.length)-((b*97)%sites.length));
 for(let i=0;i<sites.length;i++){const p=sites[order[i]];dummy.position.set(p.x,.043,p.z);dummy.rotation.y=p.yaw;dummy.scale.set(p.w,1,p.d);dummy.updateMatrix();puddles.setMatrixAt(i,dummy.matrix);}puddles.instanceMatrix.needsUpdate=true;puddles.computeBoundingSphere();
 function update({mode,dt,level='medium',camera,indoors=false,running=true,night=false}){stepWeather(state,mode,running?dt:0);const q=WEATHER_QUALITY[level]||WEATHER_QUALITY.medium;
  rain.visible=!indoors&&state.rain>.015;rain.material.opacity=state.rain*(night?.47:.60);geometry.setDrawRange(0,q.rain*2);
  if(rain.visible){const base=Math.max(groundHeight(camera.x,camera.z),camera.y-6);rain.position.set(camera.x,base,camera.z);const delta=running?clamp(dt,0,.1):0;for(let i=0;i<q.rain;i++){const p=drops[i];p.x=mod(p.x+19+delta*2.1,38)-19;p.z=mod(p.z+19+delta*.6,38)-19;p.y=mod(p.y-delta*p.v,22);const floor=Math.max(0,groundHeight(camera.x+p.x,camera.z+p.z)-base);if(p.y<floor+.05){p.y=21;}
    const k=i*6;pos[k]=p.x;pos[k+1]=Math.max(p.y,floor);pos[k+2]=p.z;pos[k+3]=p.x-.095;pos[k+4]=Math.max(p.y+p.len,floor);pos[k+5]=p.z-.027;}attr.needsUpdate=true;}
  puddles.count=q.puddles;puddles.visible=!indoors&&q.puddles>0&&state.wet>.045;puddleMat.opacity=state.wet*.64;uniforms.tqRainTime.value=state.time;uniforms.tqRainAmount.value=state.rain;return state;
 }
 return {state,rain,puddles,uniforms,update};
}
