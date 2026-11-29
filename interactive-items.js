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
  if(id==='katana'){// stylized decorative, sheathed collectible
   b(g,0x161b22,0,.035,0,.055,.17,.05);
   for(let i=0;i<5;i++)b(g,0x67717b,0,-.025+i*.027,0,.058,.009,.053);
   b(g,0xc6aa72,0,.125,0,.17,.037,.072);
   const sheath=b(g,0x20252c,0,.37,0,.058,.46,.045);sheath.rotation.z=-.09;
   const inlay=b(g,0xa5b4c0,-.018,.37,-.024,.011,.42,.005);inlay.rotation.z=-.09;
   b(g,0xc6aa72,.02,.145,0,.064,.028,.049);s(g,0x232832,-.02,.60,0,.03,.033,.024);
  }
  else if(id==='vip10'){// black/gold fantasy gaming collectible, not a functional weapon
   s(g,0x171b22,0,.075,0,.10,.12,.08);
   part(g,ring,0xe6bd63,0,.075,-.06,.075,.075,.075);
   const core=s(g,0xffcc65,0,.075,-.08,.045,.045,.03);core.material=new T.MeshStandardMaterial({color:0xffcc65,emissive:0xc48c26,emissiveIntensity:.6});
   b(g,0xe6bd63,0,-.022,0,.12,.025,.10);
  }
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
