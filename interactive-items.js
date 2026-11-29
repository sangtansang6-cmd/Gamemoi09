// V18.5: lightweight held props; real ownership remains in the existing profile.
import {PRODUCTS} from './retail.js';
import {hasHome} from './housing.js';
import {ARCADE_ITEMS,arcadeItem,ownsArcade} from './arcade-collectibles.js';
export const ITEM_IDS=Object.freeze([...PRODUCTS.map(p=>p.id),...ARCADE_ITEMS.map(p=>p.id),'phone','carKey','homeKey','bag','parcel']);
export const isDrink=id=>['water','milk','tea'].includes(id);
export function createHeldState(){return {id:null,action:null,remaining:0};}
export function canHold({driving=false,transition=false,taxiPassenger=false,detached=false,seated=false}={}){return !driving&&!transition&&!taxiPassenger&&!detached&&!seated;}
export function startHeld(state,id,action='hold',seconds=Infinity){if(!ITEM_IDS.includes(id)||!['hold','use','call','exchange','key'].includes(action)||!(seconds>0))return false;Object.assign(state,{id,action,remaining:seconds});return true;}
export function clearHeld(state){Object.assign(state,createHeldState());}
export function stepHeld(state,dt,allowed=true){if(!allowed){clearHeld(state);return false;}if(!state.id)return false;if(Number.isFinite(dt)&&dt>0)state.remaining-=dt;if(state.remaining<=0){clearHeld(state);return false;}return true;}
export function ownsHeldItem(profile,id){if(arcadeItem(id))return ownsArcade(profile,id);if(id==='phone')return true;if(id==='carKey')return profile.owned?.includes(profile.car)===true;if(id==='homeKey')return ['house','villa','rental','apartment','luxvilla','skyapt'].some(id=>profile.life?.housing&&hasHome(profile.life.housing,id));return Number.isSafeInteger(profile.life?.retail?.inventory?.[id])&&profile.life.retail.inventory[id]>0;}
export function buildHeldProps(T){const group=new T.Group(),props={};group.name='InteractiveItems185';group.visible=false;
 const box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,10,8),cyl=new T.CylinderGeometry(1,1,1,12),ring=new T.TorusGeometry(1,.15,6,12),mats=new Map();
 function part(g,geo,color,x,y,z,w,h,d){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.7}));const m=new T.Mesh(geo,mats.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
 const b=(g,c,x,y,z,w,h,d)=>part(g,box,c,x,y,z,w,h,d),s=(g,c,x,y,z,w,h,d)=>part(g,sphere,c,x,y,z,w,h,d),c=(g,col,x,y,z,w,h,d)=>part(g,cyl,col,x,y,z,w,h,d);
 for(const id of ITEM_IDS){const g=new T.Group();g.name='Held_'+id;g.visible=false;group.add(g);props[id]=g;
  if(id==='katana'){b(g,0x253a57,0,.04,0,.06,.15,.06);b(g,0xffca71,0,.13,0,.19,.045,.07);const blade=b(g,0x65e8ff,0,.36,0,.045,.44,.035);blade.material=new T.MeshStandardMaterial({color:0x65e8ff,emissive:0x2e9dd9,emissiveIntensity:1.2,roughness:.35});s(g,0xa9f7ff,0,.59,0,.035,.035,.035);}
  else if(id==='vip10'){const body=s(g,0x344a87,0,.075,0,.10,.12,.08);part(g,ring,0xffcc65,0,.075,-.06,.075,.075,.075);const core=s(g,0xffcc65,0,.075,-.08,.045,.045,.03);core.material=new T.MeshStandardMaterial({color:0xffcc65,emissive:0xffa92a,emissiveIntensity:1.2});}
  else if(id==='phone'){b(g,0x232a35,0,.035,0,.075,.145,.012);b(g,0x69b4d1,0,.035,-.007,.064,.122,.003);b(g,0x111820,0,.09,-.009,.022,.007,.003);}
  else if(id==='carKey'||id==='homeKey'){part(g,ring,0xbac4cd,0,.018,0,.022,.022,.022);b(g,id==='carKey'?0x20272f:0xba9c59,0,-.025,0,.036,.052,.015);b(g,0xc5b8a1,0,-.067,0,.012,.057,.009);b(g,0xc5b8a1,.01,-.08,0,.022,.009,.009);}
  else if(id==='bag'||id==='parcel'){b(g,id==='bag'?0xb89261:0xb48653,0,-.115,0,.23,.21,.14);if(id==='bag'){for(const x of [-.06,.06]){b(g,0x624a34,x,.011,0,.012,.075,.012);}b(g,0x624a34,0,.05,0,.13,.012,.012);}else{b(g,0xe3c28f,0,-.115,0,.042,.214,.144);b(g,0xf1eee0,.052,-.01,0,.07,.004,.045);}}
  else if(id==='water'){c(g,0x80c5e2,0,.04,0,.034,.15,.034);c(g,0x276fa1,0,.13,0,.023,.025,.023);c(g,0xe6edf4,0,.045,0,.035,.045,.035);}
  else if(id==='milk'||id==='tea'){b(g,id==='milk'?0xe9e3d6:0xc4bb68,0,.03,0,.068,.115,.064);b(g,0xf3f0df,0,.09,0,.07,.012,.066);b(g,0xf5ded8,.017,.12,0,.008,.07,.008);}
  else if(id==='bread'||id==='fruit'){s(g,id==='bread'?0xc88e42:0x80a448,0,.02,0,id==='bread'?.10:.055,.05,.045);if(id==='fruit')b(g,0x684c2e,0,.075,0,.009,.028,.009);}
  else if(id==='rice'||id==='pho'||id==='noodles'){c(g,0xe8dfcf,0,.025,0,.075,.065,.075);c(g,id==='rice'?0xf4e8cc:0xc79052,0,.06,0,.071,.01,.071);b(g,0x987046,.027,.085,0,.008,.10,.008).rotation.z=.5;}
  else {b(g,0xd48c49,0,.03,0,.09,.13,.035);b(g,0xffd66f,0,.04,-.019,.065,.045,.003);}
 }
 return {group,props,show(id){group.visible=!!props[id];for(const [key,g] of Object.entries(props))g.visible=key===id;}};
}
// Attach to the actual procedural hand, using avatar-local coordinates. Imported rigs need a named forearm fallback.
export function placeHeldProp(T,group,avatar,hand,offset=new T.Vector3()){
 if(!hand)return false;hand.updateWorldMatrix(true,false);avatar.updateWorldMatrix(true,false);group.position.copy(avatar.worldToLocal(hand.localToWorld(offset.clone())));
 group.quaternion.copy(avatar.getWorldQuaternion(new T.Quaternion()).invert().multiply(hand.getWorldQuaternion(new T.Quaternion())));return true;
}
