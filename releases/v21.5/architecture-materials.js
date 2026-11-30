// V16.3: locally generated, shared architectural materials for instanced box meshes.
export const MATERIAL_SIZE=128;
export const ARCHITECTURE_KINDS=Object.freeze(['concrete','glass','metal','wood']);
const TAGS={concrete:['wall','column','entry-pier','plinth','balcony','parapet','roof-cap','roof-fin','roof-room','roof-room-cap','tank-base','sill','window-reveal'],glass:['ground-glass','window-glass'],metal:['roller-door','shutter-slat','balcony-rail','balcony-post','balcony-side','tank','tank-cap','window-mullion','window-transom','door-mullion','door-transom','awning'],wood:['shutter','ground-frame']};
const byTag=new Map(Object.entries(TAGS).flatMap(([kind,tags])=>tags.map(tag=>[tag,kind])));
export function architectureKind(tag){return byTag.get(tag)||'';}
const specs=Object.freeze({concrete:{roughness:.88,metalness:0,envMapIntensity:.22,tile:1.6,bump:.024},glass:{roughness:.19,metalness:.24,envMapIntensity:1.15},metal:{roughness:.37,metalness:.58,envMapIntensity:.85,tile:.65,bump:.004},wood:{roughness:.68,metalness:0,envMapIntensity:.28,tile:1.1,bump:.012}});
const hash=(x,y,s)=>{let n=Math.imul(x+s,374761393)^Math.imul(y+s,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
export function architecturePixels(kind,size=MATERIAL_SIZE){
 if(!['concrete','metal','wood'].includes(kind)||!Number.isInteger(size)||size<16||size>512||size%8)throw Error('Invalid architecture map');
 const color=new Uint8Array(size*size*4),height=new Uint8Array(color.length),tau=Math.PI*2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size*tau,v=y/size*tau,n=hash(x,y,71)-.5,m=hash(Math.floor(x/2),Math.floor(y/2),39)-.5;
  let c,h;
  if(kind==='concrete'){const clouds=8*Math.sin(3*u+2*Math.cos(v))+5*Math.cos(4*v-u);const pore=n<-.46?-30:0;c=235+clouds+17*n+12*m+pore;h=135+32*n+24*m+clouds+pore;}
  else if(kind==='metal'){const grain=7*Math.sin(29*v+.18*Math.sin(u*3))+5*Math.sin(17*v);c=244+grain+6*n;h=135+grain*2+6*n;}
  else{const wave=v+0.07*Math.sin(u*2)+.035*Math.sin(u*5+v*2);const grain=13*Math.sin(wave*13)+9*Math.sin(wave*29)+5*Math.sin(wave*41);const broad=8*Math.sin(3*v+Math.sin(u));c=224+grain+broad+5*n;h=135+grain*2+7*n;}
  const i=(y*size+x)*4;for(let k=0;k<3;k++){color[i+k]=clamp(c);height[i+k]=clamp(h);}color[i+3]=height[i+3]=255;
 }
 return {color,height,size};
}
function texture(T,data,size,srgb){const t=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;}
export function createArchitectureMaterials(T){
 const maps={},materials=new Map();let level='medium';
 for(const kind of ['concrete','metal','wood']){const p=architecturePixels(kind);maps[kind]={color:texture(T,p.color,p.size,true),height:texture(T,p.height,p.size,false)};}
 const detail=()=>level==='high'||level==='ultra';
 function update(m,kind){const s=specs[kind];m.envMapIntensity=s.envMapIntensity*(level==='low'?.65:1);m.roughness=kind==='glass'&&level==='low'?.28:s.roughness;if(maps[kind]){const bump=detail()?maps[kind].height:null;if(m.bumpMap!==bump){m.bumpMap=bump;m.needsUpdate=true;}}}
 function get(kind){if(!ARCHITECTURE_KINDS.includes(kind))throw Error('Unknown architecture material');if(materials.has(kind))return materials.get(kind);
  const s=specs[kind],m=new T.MeshStandardMaterial({color:0xffffff,roughness:s.roughness,metalness:s.metalness,envMapIntensity:s.envMapIntensity});m.name='V16.3 '+kind;m.userData.architectureKind=kind;
  // Opaque glass is intentional: the existing solid building shell has no interior behind windows.
  if(maps[kind]){m.map=maps[kind].color;m.bumpScale=s.bump;
   m.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec4 tqArchPos = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      tqArchPos = instanceMatrix * tqArchPos;
    #endif
    vec3 tqArchWorld = (modelMatrix * tqArchPos).xyz;
    vec3 tqArchNormal = abs(normal);
    vec2 tqArchUV = (tqArchNormal.y > 0.5 ? tqArchWorld.xz : (tqArchNormal.x > 0.5 ? tqArchWorld.zy : tqArchWorld.xy)) / ${s.tile.toFixed(2)};
    #ifdef USE_MAP
      vMapUv = tqArchUV;
    #endif
    #ifdef USE_BUMPMAP
      vBumpMapUv = tqArchUV;
    #endif`);};
   m.customProgramCacheKey=()=>`tq-arch-${kind}`;
  }
  update(m,kind);materials.set(kind,m);return m;
 }
 function quality(next){if(next===level)return;level=next;for(const [kind,m] of materials)update(m,kind);}
 return {get,quality,maps,materials};
}
