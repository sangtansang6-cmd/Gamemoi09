import {USED_MARKET} from './used-vehicles.js';
import {ATM_PLACES} from './banking.js';
import {buildTransportBlock} from './transport-district.js';
import {INDUSTRIAL_IDS,buildIndustrialBlock} from './industrial-district.js';
import {buildMallBlock} from './mall-district.js';
import {homeExteriorCollider} from './imported-home.js';
import {buildApartmentBlock,APARTMENT_INFO} from './apartment-district.js';
import {buildLuxuryBlock} from './luxury-district.js';
import {buildCivicBlock} from './civic-district.js';
import {lampTint} from './night-cinema.js';
import {expansionBlocks,ROAD_Z,EXTRA_LAMPS} from './city-life.js';
import {retailById} from './retail.js';
import {chunkKey} from './streaming.js';
// The host batches geometry by 30 m chunk. Colliders and signs share the authored coordinates.
export function buildExpansion({part,night,chunk,solid,sign,tree,park,customHome}){
 const blocks=expansionBlocks();
 for(const b of blocks){const {x,z,facility}=b;chunk(chunkKey(x,z));part(0x647e70,x,-.22,z,30,.4,30);if(x===225)part(0x647e70,242.5,-.22,z,5,.4,30);part(0xbcb8ab,x,.06,z,20,.24,20);
  const isPark=facility?.id==='park',industrial=z<-30,residential=z>30;
  for(const side of [-1,1]){part(0xd8cdb8,x+side*9.85,.18,z,.3,.14,20);part(0xd8cdb8,x,.18,z+side*9.85,20,.14,.3);}
  if(facility?.civic){buildCivicBlock({part,night,solid,sign,tree,key:chunkKey(x,z)},facility);}
  else if(facility?.transport){buildTransportBlock({part,night,solid,sign,key:chunkKey(x,z)},facility);}
  else if(INDUSTRIAL_IDS.includes(facility?.id)){buildIndustrialBlock({part,night,solid,sign,tree,key:chunkKey(x,z)},facility);}
  else if(facility?.mall){buildMallBlock({part,night,solid,sign,tree,key:chunkKey(x,z)},facility);}
  else if(facility?.id==='luxvilla'&&customHome){solid(homeExteriorCollider(facility));customHome(facility,chunkKey(x,z));sign(facility,x-8.3,2.4,z,chunkKey(x,z));}
  else if(facility?.id==='villa'||facility?.luxury){buildLuxuryBlock({part,night,solid,sign,tree,key:chunkKey(x,z)},facility);}
  else if(APARTMENT_INFO[facility?.id]){buildApartmentBlock({part,night,solid,sign,tree,key:chunkKey(x,z)},facility);}
  else if(isPark){part(0x6e9a72,x,.20,z,18,.08,18);part(0xd2c2a7,x,.25,z,2,.03,18);for(const dx of [-5,5])for(const dz of [-5,5])tree(x+dx,z+dz,.24);park?.(x,z);part(0x354c4f,x-7,1.4,z,.15,2.8,.15);sign(facility,x-7,2.35,z,chunkKey(x,z));}
  else {const h=facility?(facility.id==='bank'?12:facility.id==='apartment'?13.5:facility.id==='warehouse'||facility.id==='depot'?6:5.6):industrial?5.5:residential?6+((x+z+300)%4)*1.5:11+((x+z+300)%5)*2;const w=industrial?15:14,d=industrial?16:14;const tint=facility?.color??(industrial?0xa4a7a3:residential?0xc1a68d:0x8ca6ad);part(tint,x,h/2+.18,z,w,h,d);solid([x,z,w/2,d/2]);part(0x374c55,x,h+.22,z,w+.4,.22,d+.4);
   if(industrial){for(const dx of [-4,0,4]){part(0x52606a,x+dx,1.65,z-d/2-.035,3.2,2.9,.09);for(let y=.5;y<3;y+=.42)part(0x89979c,x+dx,y,z-d/2-.10,3.16,.035,.06);}part(0x6a7c83,x,h+.5,z,w,.35,d);}
   else{for(let floor=2.6;floor<h-.3;floor+=2.8)for(const dx of [-4,0,4]){part(0x304954,x+dx,floor,z+d/2+.035,2.25,1.55,.09);part(0x304954,x-w/2-.035,floor,z+dx,.09,1.55,2.25);if((Math.round(floor)+dx+x)%3!==0){night(0xffd28a,x+dx,floor,z+d/2+.095,1.9,1.25,.025);night(0xffd28a,x-w/2-.095,floor,z+dx,.025,1.25,1.9);}}}
   if(retailById(facility?.id)||['carshowroom','bikeshop','customshop'].includes(facility?.id)){for(const dz of [-4,4]){part(0x345763,x-w/2-.05,1.5,z+dz,.11,2.15,2.7);part(0xdad6bd,x-w/2-.12,.49,z+dz,.15,.12,2.8);night(0xffdb9b,x-w/2-.13,1.7,z+dz,.025,1.55,2.25);}part(tint,x-w/2-.65,3.15,z,1.35,.24,12);}
   if(facility?.id==='villa'){part(0xefe3c7,x,h+.48,z,w+1.1,.33,d+1.1);part(0x414f51,x,h+.83,z,w+.6,.34,d+.6);for(const dz of [-5.9,5.9]){part(0xf5e7cf,x-w/2-.35,2.8,z+dz,.55,5.2,.35);}for(const dz of [-4.2,4.2]){part(0x365966,x-w/2-.07,1.55,z+dz,.12,2.2,3.4);part(0xe5d6b8,x-w/2-.16,.43,z+dz,.2,.12,3.5);}part(0xded2b8,x-w/2-.38,3.62,z,1.2,.16,12);part(0x55757e,x-w/2-.93,4.05,z,.07,.72,10.8);}
   if(facility?.id==='apartment'){for(const level of [3.1,5.9,8.7,11.5]){part(0xd9e0da,x-w/2-.54,level-.95,z,.95,.13,11);for(const dz of [-3.7,0,3.7]){part(0x405e69,x-w/2-.51,level-.36,z+dz,.10,1.05,2.2);part(0xd9d2b9,x-w/2-.64,level-.71,z+dz,.10,.12,2.6);}}part(0xc6d8d7,x-w/2-.7,2.95,z,1.25,.25,11);}
   if(facility){part(0x233b44,x-w/2-.055,1.3,z,.14,2.4,3.2);part(0xdfcba2,x-w/2-.75,2.75,z,1.5,.18,5);sign(facility,x-w/2-.12,3.25,z,chunkKey(x,z));night(0xffd7a3,x-w/2-.12,2.60,z,.12,.1,4.3);}
  }
  // Used-vehicle broker booth shares the showroom frontage, without blocking the road.
  if(x===USED_MARKET.bx&&z===USED_MARKET.bz){
   const ax=USED_MARKET.x+1.15,az=USED_MARKET.z+.5;
   part(0x244c4a,ax,.83,az,.7,1.3,1.1);solid([ax,az,.35,.55]);
   part(0xd1e3d9,ax,1.51,az,.85,.12,1.26);
   part(0x285f57,ax,2.32,az,1.2,.18,1.75);
   for(const dz of [-.7,.7])part(0x496661,ax+.3,1.25,az+dz,.08,2.18,.08);
   sign(USED_MARKET,ax-.41,2.64,az,chunkKey(x,z));
   night(0x7ce6c4,ax-.43,2.20,az,.04,.08,1.2);
  }
  // ATM kiosks sit on the pavement outside their host building, not inside the road.
  for(const atm of ATM_PLACES.filter(p=>p.bx===x&&p.bz===z)){
   const ax=atm.x+1.2,az=atm.z;
   part(0x284b4c,ax,.98,az,.72,1.60,.92);solid([ax,az,.36,.46]);
   part(0x142e38,ax-.375,1.35,az,.04,.40,.64);
   part(0x76e6ce,ax-.404,1.35,az,.025,.29,.52);
   part(0xc8d0c7,ax-.39,.96,az,.08,.08,.58);
   part(0x172b32,ax-.42,.77,az,.11,.09,.48);
   part(0x2b8577,ax,1.86,az,.82,.19,1.02);
   sign(atm,ax-.43,2.12,az,chunkKey(x,z));
   night(0x6adfc0,ax-.425,1.35,az,.015,.27,.49);
  }
  // Each new vertical road is drawn once; horizontal half roads join at the outer grid intersections.
  part(0x354550,x+15,.018,z,9,.04,30);for(let dz=-12;dz<=12;dz+=3){if(Math.abs(dz)>10)continue;part(0xe6bd75,x+15,.047,z+dz,.12,.016,1.15);}
  const from=x===105?97.5:x-10.5,to=x+10.5;
  part(0x354550,(from+to)/2,.018,z-15,to-from,.04,9);for(let xx=from+1;xx<to-1;xx+=3)part(0xe6bd75,xx,.047,z-15,1.15,.016,.12);
  if(z===75){part(0x354550,(from+to)/2,.018,90,to-from,.04,9);part(0x647e70,x,-.22,94.5,30,.4,9);}
  if(z===-75)part(0x647e70,x,-.22,-94.5,30,.4,9);
  const lamp=EXTRA_LAMPS.find(p=>p.x===x+9.25&&p.z===z+11);part(0x354450,lamp.x-.25,1.64,lamp.z,.13,3.3,.13);part(0x303942,lamp.x,3.37,lamp.z,.78,.12,.36);night(lampTint(lamp),lamp.x,3.25,lamp.z,.6,.035,.27);
 }
 chunk(null);
}
