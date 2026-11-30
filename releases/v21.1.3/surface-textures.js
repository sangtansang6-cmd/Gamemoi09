// Original repeatable procedural surface maps. No licensed image or network dependency.
export const SURFACE_SIZE=256;
const ASPHALT=new Set([0x354550,0x424b4a,0x535e5d]);
const PAVERS=new Set([0xbbc0aa,0xbcb8ab,0xdfd5bc,0xe1d6b6,0xd2c2a7]);
export function surfaceKind(color,w,h,d){if(![w,h,d].every(Number.isFinite)||w<1||d<1||h>.3)return '';return ASPHALT.has(color)?'asphalt':PAVERS.has(color)?'pavers':'';}
function rand(x,y,seed){let n=Math.imul(x+seed,374761393)^Math.imul(y+seed,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
const mod=(a,b)=>((a%b)+b)%b;
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
export function surfacePixels(kind,size=SURFACE_SIZE){if(!['asphalt','pavers'].includes(kind)||!Number.isInteger(size)||size<8||size>512||size%8!==0)throw Error('Invalid surface map');const color=new Uint8Array(size*size*4),height=new Uint8Array(size*size*4);const brick=size/4;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const fine=rand(x,y,17),mid=rand(Math.floor(x/2),Math.floor(y/2),31),u=x/size*Math.PI*2,v=y/size*Math.PI*2;
  let c,h;
  if(kind==='asphalt'){const stone=fine>.91?24:fine<.055?-35:0;const broad=7*Math.sin(u*3+Math.sin(v*2))+5*Math.cos(v*4-u);c=223+25*(fine-.5)+19*(mid-.5)+stone+broad;h=126+65*(fine-.5)+34*(mid-.5)+stone;}
  else{const row=Math.floor(y/brick),shift=(row%2)*brick/2,xx=mod(x+shift,size),col=Math.floor(xx/brick),lx=xx%brick,ly=y%brick;const border=Math.min(lx,ly,brick-1-lx,brick-1-ly),variation=(rand(col,row,53)-.5)*27;const joint=Math.max(1,size/128);c=border<joint?145:224+variation+11*(fine-.5)+8*(mid-.5);h=border<joint?55:border<joint+1?115:185+18*(fine-.5);}
  const i=(y*size+x)*4;for(let k=0;k<3;k++){color[i+k]=clamp(c);height[i+k]=clamp(h);}color[i+3]=height[i+3]=255;
 }return {color,height,size};}
function makeTexture(T,data,size,color){const texture=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;if(color)texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;return texture;}
// Planar UVs in world metres keep texel density stable on scaled instances and sloped strips.
export function planarUv(T,geometry){if(geometry.attributes.uv)return geometry;const p=geometry.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i),p.getZ(i));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return geometry;}
export function createSurfaceTextures(T){const maps={},materials=new Set();let detailed=false;
 for(const kind of ['asphalt','pavers']){const p=surfacePixels(kind);maps[kind]={color:makeTexture(T,p.color,p.size,true),height:makeTexture(T,p.height,p.size,false)};}
 function attach(material,kind){if(!maps[kind])return material;const {color,height}=maps[kind],tile=2;material.map=color;material.bumpMap=detailed?height:null;material.bumpScale=kind==='asphalt'?.027:.045;material.userData.surfaceKind=kind;material.userData.dryRoughness=material.roughness;material.userData.dryEnv=material.envMapIntensity;material.userData.dryColor=material.color.clone();
  material.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  vec4 tqGroundPos = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    tqGroundPos = instanceMatrix * tqGroundPos;
  #endif
  vec2 tqGroundUV = (modelMatrix * tqGroundPos).xz / ${tile.toFixed(1)};
  #ifdef USE_MAP
    vMapUv = tqGroundUV;
  #endif
  #ifdef USE_BUMPMAP
    vBumpMapUv = tqGroundUV;
  #endif`);};
  material.customProgramCacheKey=()=>`tq-surface-${kind}`;material.needsUpdate=true;materials.add(material);return material;}
 function quality(level){const want=level==='high'||level==='ultra';if(want===detailed)return;detailed=want;for(const m of materials){m.bumpMap=want?maps[m.userData.surfaceKind].height:null;m.needsUpdate=true;}}
 function wetness(value){const wet=Math.max(0,Math.min(1,Number(value)||0));for(const m of materials){const asphalt=m.userData.surfaceKind==='asphalt',factor=asphalt?wet:wet*.48;m.roughness=m.userData.dryRoughness+(.27-m.userData.dryRoughness)*factor;m.envMapIntensity=m.userData.dryEnv*(1+.3*factor);m.color.copy(m.userData.dryColor).multiplyScalar(1-.25*factor);}}
 return {maps,attach,quality,materials,wetness};
}
