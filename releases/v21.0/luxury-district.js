// V19.2: two fictional residential lots; display collectibles have no gameplay weapon mechanics.
export const LUXURY_PLACE=Object.freeze({id:'luxvilla',label:'Biệt thự Sông Lô Premium',short:'SÔNG LÔ PREMIUM',x:186,z:45,bx:195,bz:45,color:0xe4d8c4,luxury:true});
export function luxuryDistrict(x,z){return ((x>=95&&x<=115&&z>=65&&z<=85)||(x>=185&&x<=205&&z>=35&&z<=55))?'Khu biệt thự cao cấp':null;}
export function buildLuxuryBlock(host,p){
 const {part,night,solid,sign,tree}=host,{bx:x,bz:z}=p,modern=p.id==='luxvilla';
 const b=(c,dx,y,dz,w,h,d)=>part(c,x+dx,y,z+dz,w,h,d);
 const n=(c,dx,y,dz,w,h,d)=>night(c,x+dx,y,z+dz,w,h,d);
 const s=(dx,dz,w,d)=>solid([x+dx,z+dz,w/2,d/2]);
 const stone=modern?0xdedbd2:0xe4d0b1,wood=0x8c6b4e,glass=0x355b68,metal=0x444e53;
 b(0x799477,0,.21,0,19,.06,19);b(0xd2c8b8,-6,.25,0,6,.045,3.0);
 // Main structure, overhanging upper floor, balcony and glazed facade.
 b(stone,1.8,1.85,-2.3,10,3.3,8.8);s(1.8,-2.3,10,8.8);
 b(stone,2.0,5.0,-2.3,9.2,3,8.4);b(metal,2.0,6.65,-2.3,10,.3,9.2);
 b(wood,-3.35,2.1,-2.3,.2,3.25,8.5);b(stone,-3.65,3.55,-2.3,1.7,.2,8.9);
 for(const dz of [-5.3,-2.8,-.3])for(const y of [1.85,4.85]){b(glass,-3.46,y,dz,.15,1.9,1.8);n(0xffdba2,-3.56,y,dz,.025,1.64,1.54);}
 for(const dx of [-.8,2,4.8]){b(glass,dx,4.9,2,.15+1.55,1.8,.10);n(0xffdba2,dx,4.9,2.08,1.45,1.6,.025);}
 b(stone,1.5,3.55,2.4,8.4,.18,1.3);b(glass,1.5,4.05,3,.08+8.3,.82,.09);
 for(const dz of [-6.1,1.5]){b(wood,-4.1,1.65,dz,.3,2.9,.3);s(-4.1,dz,.3,.3);}
 // Private garage facade; accessible indoor garage continues to use existing housing system.
 b(stone,5.2,1.56,5.3,5.5,2.8,5.0);s(5.2,5.3,5.5,5.0);b(metal,5.2,3.07,5.3,5.9,.18,5.35);
 b(0x535f65,2.41,1.45,5.3,.12,2.3,3.5);for(let y=.45;y<2.6;y+=.3)b(0x8c9699,2.33,y,5.3,.06,.045,3.45);
 b(0xa4a8a2,-.3,.25,5.3,5.3,.06,3.8);for(const dz of [3.55,7.05])b(0xf0e6cf,-.3,.3,dz,5.25,.035,.07);
 // Recessed decorative pool with solid rim; no swimming simulation.
 b(0xaaa79f,-4.3,.33,5.35,3.5,.22,4.3);b(0x4e9db0,-4.3,.46,5.35,3.08,.035,3.88);s(-4.3,5.35,3.5,4.3);
 for(const k of [-1,1]){b(0xe7e0d2,-4.3+k*1.65,.53,5.35,.18,.16,4.3);b(0xe7e0d2,-4.3,.53,5.35+k*2.05,3.2,.16,.18);}
 for(const dz of [-7.4,7.7]){b(0x9eaa83,-7,.39,dz,2.5,.38,1.7);s(-7,dz,2.5,1.7);tree(x-7,z+dz,.53);}
 for(const dz of [-3.9,2.4]){b(metal,-7.4,1.28,dz,.12,2.4,.12);b(0xf4e0b8,-7.4,2.54,dz,.28,.16,.28);n(0xffd29b,-7.4,2.43,dz,.23,.045,.23);s(-7.4,dz,.15,.15);}
 // Sealed display cases: stylized fantasy collectible plaques, no use, no projectiles.
 if(modern){for(const [dz,c] of [[-7.8,0xa46cff],[3.0,0x35cddd]]){
  b(0x252e3d,1.0,.75,dz,2.2,1.05,.95);s(1.0,dz,2.2,.95);b(0x526779,1.0,1.38,dz,2.16,.22,.92);b(c,1.0,1.53,dz,1.6,.10,.25);n(c,1.0,1.59,dz,1.45,.02,.18);
  // Abstract silhouettes in the exhibit, not realistic weapon assets.
  if(dz<0){b(0xdcc8ff,1.0,1.68,dz,1.25,.07,.08);b(0x9a70d2,.32,1.68,dz,.22,.12,.14);}else{b(0x72e7f2,1.0,1.68,dz,.64,.12,.16);b(0xf3d989,.72,1.58,dz,.18,.17,.16);}
 }}
 sign(p,x-8.1,2.4,z,host.key);
}
