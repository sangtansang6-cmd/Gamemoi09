// V19.4: two independently accessible stores in one fictional commercial block.
export const MALL_PLACES=Object.freeze([
 Object.freeze({id:'mallmarket',label:'Thành Tuyên Mall · Siêu thị',short:'THÀNH TUYÊN MALL',x:186,z:-49,bx:195,bz:-45,color:0xb6c8cc,mall:true}),
 Object.freeze({id:'mallfood',label:'Thành Tuyên Mall · Ẩm thực',short:'FOOD COURT',x:186,z:-41,bx:195,bz:-45,color:0xd0bc9c,mall:true})
]);
export function mallDistrict(x,z){return x>=185&&x<=205&&z>=-55&&z<=-35?'Trung tâm thương mại Thành Tuyên':null;}
export function buildMallBlock({part,night,solid,sign,tree,key},p){
 const x=p.bx,z=p.bz,b=(c,dx,y,dz,w,h,d)=>part(c,x+dx,y,z+dz,w,h,d),n=(c,dx,y,dz,w,h,d)=>night(c,x+dx,y,z+dz,w,h,d);
 b(0xc6c4ba,0,.22,0,19,.05,19);b(0xe0ddd3,.7,5.0,0,12.4,9.6,16);solid([x+.7,z,6.2,8]);
 b(0x344e59,1,9.94,0,13.6,.28,16.5);b(0x9bb9c3,1,10.55,0,7,.9,9);
 for(let floor=0;floor<3;floor++){const y=1.8+floor*3;for(let k=-6;k<=6;k+=3){b(0x446a7b,-5.58,y,k,.12,2.25,2.55);n(0xffdcb0,-5.66,y,k,.025,2,2.3);for(const s of [-1,1]){b(0x527788,k+1,y,s*8.08,2.55,2.25,.12);n(0xffe2b8,k+1,y,s*8.16,2.3,2,.025);}}b(0xd9d3c5,-5.67,y+1.4,0,.38,.18,16.3);}
 for(const dz of [-4,4]){b(0x263d49,-5.68,1.48,dz,.14,2.6,3.2);b(0xd4c1a1,-6.25,3.12,dz,1.35,.23,5.1);n(0xffe0a9,-6.22,2.98,dz,1.1,.035,4.7);}
 for(const dx of [-4,0,4])b(0x40515d,dx,9.86,8.21,.16,.35,.12);
 // Walkable west forecourt; marked surface parking on the east edge.
 b(0x536069,8.4,.28,0,2.7,.035,15.8);for(let i=0;i<5;i++)b(0xf3e9d2,8.4,.31,-7.8+i*3.9,2.65,.025,.07);
 for(const dz of [-8.5,8.5])tree(x-7,z+dz,.35);
 for(const site of MALL_PLACES)sign(site,x-5.77,4.15,site.z,key);
}
