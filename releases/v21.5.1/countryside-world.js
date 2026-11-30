import {HIGHWAY_START,HIGHWAY_EDGES,HIGHWAY_PLACES,buildHighway} from './highway-world.js';
import {buildEcoDistrict} from './eco-district.js';
import {RURAL_START,RURAL_LIMIT,STREAM_X,STREAM_HALF,BRIDGE_Z,RURAL_EDGES,RURAL_PLACES} from './countryside.js';
import {chunkKey} from './streaming.js';
// Host's existing instanced geometry and chunk streaming; no third-party asset.
export function buildCountryside({part,night,chunk,solid,sign,tree,sphere,cylinder,box,surface}){
 const at=(x,z)=>chunk(chunkKey(x,z));
 const slab=(color,x,y,z,w,h,d)=>surface?surface(color,x,y,z,w,h,d):part(color,x,y,z,w,h,d);
 const land=(a,b,c,d,color)=>{if(b>a&&d>c)slab(color,(a+b)/2,-.22,(c+d)/2,b-a,.4,d-c);};
 // Each 30 m terrain tile is clipped to the new playable boundary and stream banks.
 for(let ix=8;ix<=13;ix++)for(let iz=-4;iz<=3;iz++){
  const a=Math.max(RURAL_START,ix*30),b=Math.min(HIGHWAY_START,(ix+1)*30),c=Math.max(-95,iz*30),d=Math.min(95,(iz+1)*30);if(b<=a||d<=c)continue;
  at((a+b)/2,(c+d)/2);const tint=ix%2===iz%2?0x78965b:0x718c55;
  land(a,Math.min(b,STREAM_X-STREAM_HALF),c,d,tint);land(Math.max(a,STREAM_X+STREAM_HALF),b,c,d,tint);
  const wa=Math.max(a,296),wb=Math.min(b,304);if(wb>wa){part(0x397e89,(wa+wb)/2,-.19,(c+d)/2,wb-wa,.10,d-c);}
 }
 for(const [a,b] of RURAL_EDGES.filter(e=>!HIGHWAY_EDGES.includes(e))){const horiz=a.z===b.z;let start=horiz?Math.max(a.x,244):a.z,end=horiz?b.x:b.z;const mid=(start+end)/2;const x=horiz?mid:a.x,z=horiz?a.z:mid;at(x,z);
  // Asphalt is placed under centre markings, and covers the full edge length plus junctions.
  slab(0x9a9c86,x,-.008,z,horiz?end-start:9,.04,horiz?9:end-start);
  slab(0x424b4a,x,.021,z,horiz?end-start:7.6,.042,horiz?7.6:end-start);
  for(let p=start+2;p<end-1;p+=4){if(Math.abs(p-Math.round(p/30)*30)<4)continue;slab(0xe3cd8a,horiz?p:x,.049,horiz?z:p,horiz?1.5:.11,.012,horiz?.11:1.5);}
 }
 for(const x of [270,330,390])for(const z of BRIDGE_Z){at(x,z);slab(0x424b4a,x,.023,z,7.6,.044,7.6);}
 for(const z of BRIDGE_Z){at(300,z);part(0x8b9692,300,-.04,z,10,.14,8.5);part(0x535e5d,300,.051,z,10,.025,7.2);
  for(const side of [-1,1]){part(0xbfc6c1,300,.66,z+side*4.05,10,.14,.18);part(0x77817c,300,.24,z+side*4.05,10,.23,.30);for(let x=295.3;x<=304.7;x+=1.8)part(0x687977,x,.43,z+side*4.05,.18,.85,.18);solid([300,z+side*4.05,5,.17]);}
 }
 // Roofs, windows, doors, fenced garden plots and trees in the village.
 function house(x,z,w=7,d=8,color=0xd1c0a0){at(x,z);part(0xb2a98e,x,.08,z,w+1,.18,d+1);part(color,x,1.45,z,w,2.8,d);solid([x,z,w/2+.25,d/2+.25]);
  const slope=.38,half=w/2+.6,len=half/Math.cos(slope);for(const s of [-1,1])part(0x965c42,x+s*half/2,3.0+half*Math.tan(slope)/2,z,len,.19,d+1.15,box,-s*slope);
  part(0x694b35,x,3.0+half*Math.tan(slope),z,.24,.24,d+1.15);part(0x4d5148,x,1.04,z+d/2+.03,1.2,1.98,.08);
  for(const dx of [-2.15,2.15]){part(0x607c81,x+dx,1.64,z+d/2+.04,1.35,1.06,.08);part(0xd5d5bc,x+dx,1.64,z+d/2+.09,.08,1.06,.035);night(0xffcd83,x+dx,1.64,z+d/2+.08,1.18,.87,.025);}
  for(let i=0;i<5;i++)part(0x956d4e,x-w/2+.3+i*(w-.6)/4,.43,z-d/2-2,.12,.8,.12);
  part(0xa1805e,x,.66,z-d/2-2,w,.12,.1);solid([x,z-d/2-2,w/2,.12]);
 }
 for(const [x,z,c] of [[254,-45,0xe1c9a0],[284,-45,0xb9c9bb],[254,-15,0xd1ba91],[284,-15,0xe2d4bc],[254,15,0xe4c8a8],[315,-45,0xd5c8ab],[315,-15,0x9fb5aa]])house(x,z,7,8,c);
 // Agricultural plots with bunds, irrigation furrows and original instanced seedlings.
 function field(x,z,w,d){const managed=x===284&&(z===17||z===43);at(x,z);slab(0x77734b,x,.024,z,w,.08,d);slab(0x9ba25f,x,.068,z,w-.7,.035,d-.7);
  for(const s of [-1,1]){part(0xa29b66,x+s*(w/2-.17),.15,z,.34,.17,d);part(0xa29b66,x,.15,z+s*(d/2-.17),w,.17,.34);}
  for(let a=-w/2+1;a<w/2-.5;a+=1.65){slab(0x566f41,x+a,.1,z,.38,.04,d-1);if(managed)continue;for(let b=-d/2+1;b<d/2-.5;b+=1.75){part(0x8eae47,x+a,.24,z+b,.22,.33,.26);part(0xb2c266,x+a+.1,.32,z+b,.18,.24,.22,box,.28);}}
 }
 for(const [x,z,w,d] of [[284,17,14,19],[284,43,14,19],[254,43,15,20],[284,77,16,20],[315,17,16,20],[315,43,16,20],[315,77,16,20],[375,77,18,20]])field(x,z,w,d);
 // Orchard on the existing southern agricultural lot.
 at(345,77);slab(0x778d52,345,.035,77,19,.08,20);
 for(const x of [339,345,351])for(const z of [70,77,84]){at(x,z);part(0x78563b,x,.85,z,.24,1.7,.24);part(0x4d8a47,x,2.15,z,2.6,2.1,2.6,sphere);solid([x,z,.25,.25]);for(let i=0;i<4;i++)part(0xe1a04b,x+Math.cos(i*1.57)*.82,2.05,z+Math.sin(i*1.57)*.82,.26,.26,.26,sphere);}
 // Open-sided market stalls; no fake shop transaction is introduced.
 at(346,30);for(const z of [20,30,40]){part(0x846a53,346,.5,z,4.8,.95,2.4);solid([346,z,2.4,1.2]);for(const x of [343.7,348.3])for(const dz of [-1.2,1.2])part(0x7a5c43,x,1.55,z+dz,.14,3.1,.14);part(z===30?0xb46b4b:0x557f78,346,3.05,z,5.3,.17,3.1,box,.04);for(let x=344.4;x<348;x+=.8){part(0xb29564,x,1.07,z,.65,.22,.7);part(0x81a74f,x,1.25,z,.45,.24,.5,sphere);}}
 // Hills remain outside the playable road lane; their solid footprints match the terrain masses.
 for(const [x,z,rx,ry,rz,tint] of [[355,-30,17,9,20,0x627b4d],[375,27,10,8,19,0x58794c],[362,-79,22,14,12,0x537349],[360,41,9,5,11,0x79965a]]){at(x,z);part(tint,x,-1.2,z,rx,ry,rz,sphere);solid([x,z,rx,rz]);}
 for(const [x,z] of [[254,77],[343,-12],[378,-45],[377,-15],[340,12],[379,49],[344,49],[378,78],[313,-5],[250,24]]){at(x,z);tree(x,z);solid([x,z,.22,.22]);}
 // Reflective roadside guide posts on the raised routes.
 for(const z of BRIDGE_Z)for(let x=342;x<=386;x+=5)for(const side of [-1,1]){at(x,z+side*4.35);part(0xe2e1d5,x,.35,z+side*4.35,.13,.7,.13);part(0x554f45,x,.53,z+side*4.35,.15,.17,.15);}
 // Small lay-by and viewing platform just west of the hill road.
 at(382,-30);slab(0xc5b99b,383.5,.05,-30,5,.13,7);part(0x997c5c,382,.58,-33.1,3,.18,.6);for(const s of [-1,1])part(0x646455,382+s*1.1,.28,-33.1,.18,.55,.5);solid([382,-33.1,1.5,.3]);
 buildEcoDistrict({part,night,chunk,solid,tree,box,sphere,keyFor:chunkKey});
 buildHighway({part,night,chunk,solid,tree,sphere,surface,keyFor:chunkKey,sign});
 for(const p of RURAL_PLACES.filter(p=>!HIGHWAY_PLACES.some(h=>h.id===p.id))){const x=p.x+ (p.id==='hillview'?-2.7:2.7),z=p.z+2.8;at(x,z);part(0x615748,x,1.35,z,.16,2.7,.16);sign(p,x,2.5,z,chunkKey(x,z));night(0xffd9a4,x,2.95,z,.2,.15,.65);}
 for(const [x,z] of [[248,5],[270,65],[294,-5],[306,-5],[330,65],[390,-65],[390,5]]){at(x,z);part(0x45534d,x,1.6,z,.13,3.2,.13);part(0x505b54,x+.3,3.22,z,.72,.14,.35);night(0xffdfa3,x+.3,3.12,z,.57,.04,.26);}
 chunk(null);
}
