import {HIGHWAY_WATER} from './highway-world.js';
import {ECO_WATER} from './eco-district.js';
// V16.8 — procedural water. No extra render pass, downloads or gameplay changes.
export const WATER_SITES=Object.freeze([
 Object.freeze({id:'song-lo',x:-140,z:0,y:-.115,w:87,d:300,kind:0,flow:1,segments:[64,96]}),
 Object.freeze({id:'suoi-xanh',x:300,z:0,y:-.055,w:8,d:190,kind:1,flow:.72,segments:[12,80]}),
 Object.freeze({id:'ho-canh-quan',x:42,z:132,y:-.035,w:44,d:34,kind:2,flow:.15,segments:[40,32]}),ECO_WATER,HIGHWAY_WATER
]);
export const WATER_QUALITY=Object.freeze({low:{detail:0,amplitude:0},medium:{detail:1,amplitude:.012},high:{detail:2,amplitude:.022},ultra:{detail:3,amplitude:.03}});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function waterState({elapsed=0,daylight=1,rain=0,nightBlend=0,warm=0,level='low'}={}){
 const q=WATER_QUALITY[level]||WATER_QUALITY.low;
 return {clock:Number.isFinite(elapsed)?((elapsed%3600)+3600)%3600:0,day:clamp(Number.isFinite(daylight)?daylight:1),rain:clamp(Number(rain)||0),night:clamp(Number(nightBlend)||0),warm:clamp(Number(warm)||0),detail:q.detail,amplitude:q.amplitude};
}
const vertex=`
 varying vec3 wp;varying vec2 local;
 uniform float clock,amplitude,flow,rain,kind;
 void main(){local=uv*2.-1.;vec4 p=modelMatrix*vec4(position,1.);
 float t=clock;vec2 q=p.xz;
 float h=sin(q.x*.48+q.y*.82-t*.7*flow)+.45*sin(q.x*1.34-q.y*.37+t*.9*flow);
 // Fade displacement along all edges to prevent cracks or bridge overlap.
 float edge=1.-smoothstep(.86,1.,kind>1.5?length(local):max(abs(local.x),abs(local.y)));
 p.y+=h*amplitude*edge*(.55+.45*rain);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;
const fragment=`
 varying vec3 wp;varying vec2 local;
 uniform float clock,day,rain,night,warm,detail,flow,kind,fogDensity;
 uniform vec3 sunDir,lightColor,skyColor,fogColorWater;
 void main(){
  float edge=kind>1.5?length(local):max(abs(local.x),abs(local.y));
  if(kind>1.5&&edge>1.)discard;
  vec2 q=wp.xz;float a=dot(q,vec2(.58,.86))-clock*.92*flow;
  float b=dot(q,vec2(1.84,-.54))+clock*1.41*flow;
  float c=dot(q,vec2(3.45,2.36))-clock*2.1;
  float d=dot(q,vec2(-5.8,4.7))+clock*2.9;
  vec2 slope=vec2(.095*cos(a)+.04*cos(b),.13*cos(a)-.035*cos(b));
  if(detail>.5)slope+=vec2(.022*cos(c),.028*cos(c));
  if(detail>1.5)slope+=vec2(.015*cos(d),-.018*cos(d))*(.5+rain);
  vec3 n=normalize(vec3(slope.x*(1.+rain*.7),1.,slope.y*(1.+rain*.7)));
  vec3 v=normalize(cameraPosition-wp);float fres=.025+.975*pow(1.-clamp(dot(v,n),0.,1.),5.);
  vec3 r=reflect(-v,n);float up=clamp(r.y,0.,1.);
  vec3 deep=mix(vec3(.008,.025,.039),kind>.5?vec3(.046,.17,.116):vec3(.025,.125,.145),day);
  float bank=kind>1.5?1.-edge:1.-abs(local.x);
  float shallow=1.-smoothstep(0.,kind>.5?.22:.08,bank);
  deep=mix(deep,mix(vec3(.025,.045,.043),vec3(.19,.26,.15),day),shallow*.52);
  vec3 sky=mix(skyColor*.60, mix(vec3(.022,.048,.09),vec3(.28,.48,.68),day),smoothstep(0.,.8,up));
  sky=mix(sky,vec3(.52,.23,.10),warm*day*(1.-up)*.32);
  vec3 col=mix(deep,sky,clamp(fres*.88+.10,0.,1.));
  float spec=pow(max(0.,dot(r,normalize(sunDir))),mix(90.,23.,rain));
  col+=lightColor*spec*mix(.25,1.35,day)*(1.-rain*.73);
  // Analytic shoreline glow, not a second scene render. Broken by moving waves.
  if(detail>.5&&kind<.5){float bands=pow(max(0.,cos(wp.z*.21+sin(a)*.18)),18.);float strip=exp(-abs(wp.x+98.)*.105);
   col+=vec3(1.,.49,.13)*bands*strip*night*(.32+.25*sin(b));}
  float ripple=sin(a)*.016+sin(b)*.009;
  if(detail>1.5){vec2 grid=fract(q*1.25)-.5;float dist=length(grid);float phase=fract(clock*.92+sin(dot(floor(q*1.25),vec2(17.17,53.83)))*437.3);
   ripple+=rain*max(0.,1.-abs(dist-phase*.52)*38.)*(1.-phase)*.055;}
  float foam=(1.-smoothstep(.004,kind>.5?.045:.024,bank))*(.45+.35*sin(a+b));
  col+=ripple*(.35+day*.65)+vec3(.22,.29,.24)*foam*(.2+.8*day);
  float f=1.-exp(-pow(length(cameraPosition-wp)*fogDensity,2.));
  gl_FragColor=vec4(mix(max(col,vec3(0.)),fogColorWater,clamp(f,0.,1.)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
export function createWaterWorld(T,scene){
 const uniforms={clock:{value:0},day:{value:1},rain:{value:0},night:{value:0},warm:{value:0},detail:{value:0},amplitude:{value:0},sunDir:{value:new T.Vector3(0,1,0)},lightColor:{value:new T.Color(0xffe6c0)},skyColor:{value:new T.Color(0xabc6d5)},fogColorWater:{value:new T.Color(0xc8d9df)},fogDensity:{value:.005}};
 const entries=WATER_SITES.map(s=>{
  const mat=new T.ShaderMaterial({uniforms:{...uniforms,kind:{value:s.kind},flow:{value:s.flow}},vertexShader:vertex,fragmentShader:fragment});
  const geos=[new T.PlaneGeometry(s.w,s.d,1,1),new T.PlaneGeometry(s.w,s.d,...s.segments)];
  // Displacement is bounded below 5 cm; extend bounds for conservative frustum culling.
  for(const g of geos){g.computeBoundingSphere();g.boundingSphere.radius+=.08;}
  const mesh=new T.Mesh(geos[0],mat);mesh.rotation.x=-Math.PI/2;mesh.position.set(s.x,s.y,s.z);mesh.name='V16.8 '+s.id;scene.add(mesh);return {site:s,mesh,geos};
 });
 // A decorative outer bank only, beyond the playable city's z=95 boundary.
 const lake=WATER_SITES[2],bank=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshStandardMaterial({color:0x70866a,roughness:.95}));
 bank.rotation.x=-Math.PI/2;bank.scale.set(lake.w/2+2,lake.d/2+2,1);bank.position.set(lake.x,lake.y-.065,lake.z);bank.receiveShadow=true;bank.name='V16.8 lake bank';scene.add(bank);
 function update(opts={}){const state=waterState(opts);for(const k of Object.keys(state))uniforms[k].value=state[k];if(opts.sun)uniforms.sunDir.value.copy(opts.sun).normalize();if(opts.lightColor)uniforms.lightColor.value.copy(opts.lightColor);if(opts.sky)uniforms.skyColor.value.copy(opts.sky);if(opts.fog){uniforms.fogColorWater.value.copy(opts.fog.color);uniforms.fogDensity.value=opts.fog.density;}
  for(const e of entries){e.mesh.geometry=e.geos[state.detail?1:0];e.mesh.visible=!opts.indoors&&!opts.race;}bank.visible=!opts.indoors&&!opts.race;return state;}
 return {water:entries[0].mesh,entries,bank,uniforms,update};
}
