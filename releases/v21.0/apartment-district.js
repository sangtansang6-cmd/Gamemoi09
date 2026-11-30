// V19.3: fictional residential towers. Access is through the existing local property system.
export const APARTMENT_PLACE=Object.freeze({id:'skyapt',label:'Chung cư Thành Tuyên Sky',short:'THÀNH TUYÊN SKY',x:126,z:-45,bx:135,bz:-45,color:0xd8d6ce});
export const APARTMENT_INFO=Object.freeze({apartment:{floors:8,unit:5,number:'0502'},skyapt:{floors:12,unit:12,number:'1201'}});
export function apartmentDistrict(x,z){return x>=95&&x<=145&&z>=-55&&z<=-35?'Khu chung cư Sông Lô':null;}
export function apartmentAccess(id,floor,owned,locked){return !!(APARTMENT_INFO[id]&&floor===APARTMENT_INFO[id].unit&&owned&&!locked);}
export function buildApartmentBlock(host,p){
 const {part,night,solid,sign,tree}=host,{bx:x,bz:z}=p,info=APARTMENT_INFO[p.id];if(!info)return;
 const b=(c,dx,y,dz,w,h,d)=>part(c,x+dx,y,z+dz,w,h,d),n=(c,dx,y,dz,w,h,d)=>night(c,x+dx,y,z+dz,w,h,d),s=(dx,dz,w,d)=>solid([x+dx,z+dz,w/2,d/2]);
 const stone=p.id==='skyapt'?0xded9cf:0xb9c9cb,glass=0x385765,metal=0x39464c,H=3.3+info.floors*2.8;
 b(0xbfc6c0,0,.22,0,19,.06,19);
 b(stone,.5,H/2+.2,0,11,H,13);s(.5,0,11,13);
 b(metal,1,H+.34,0,12.5,.28,13.5);b(stone,1,H+1.2,0,4,1.6,4);
 for(let f=0;f<info.floors;f++){const y=4.2+f*2.8;
  for(const dz of [-4,0,4]){b(glass,-5.06,y,dz,.1,1.75,2.7);if((f+dz+8)%3!==0)n(0xffdba5,-5.13,y,dz,.025,1.55,2.4);}
  for(const dx of [-3,1,5])for(const side of [-1,1]){b(glass,dx,y,side*6.56,2.5,1.75,.1);if((f+dx+9)%3!==0)n(0xffdba5,dx,y,side*6.63,2.25,1.5,.025);}
  b(stone,-5.65,y-1.04,0,1.25,.18,12);b(glass,-6.22,y-.58,0,.08,.74,11.6);
  for(const dz of [-5.7,-2,2,5.7])b(metal,-6.24,y-.58,dz,.10,.75,.1);
 }
 // Covered forecourt: pedestrian entrance at x-9 stays clear, no fake enterable exterior shell.
 b(glass,-5.08,1.65,0,.12,2.65,4.8);b(stone,-6.2,3.18,0,2.5,.23,6.5);n(0xffdfaf,-6.1,3.04,0,1.85,.035,4.8);
 for(const dz of [-3.1,3.1]){b(metal,-7.25,1.65,dz,.23,2.9,.23);s(-7.25,dz,.23,.23);}
 for(const dz of [-7.8,7.8]){b(0x83977d,-6.2,.38,dz,2.0,.35,1.6);s(-6.2,dz,2,1.6);tree(x-6.2,z+dz,.4);}
 // Four clearly marked surface parking bays on the east edge, connected to east road.
 b(0x515d62,8,.27,0,3.4,.035,16.4);for(let i=0;i<5;i++)b(0xf2e5bf,8,.30,-8+i*4,3.3,.025,.07);
 sign(p,x-5.12,3.8,z,host.key);
}
