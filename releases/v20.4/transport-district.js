// V19.6: fictional public transport. Tickets use game currency only.
export const TRANSPORT_PLACES=Object.freeze([
 Object.freeze({id:'busstation',label:'Bến xe Thành Tuyên',short:'BẾN XE THÀNH TUYÊN',x:96,z:-75,bx:105,bz:-75,color:0x478c89,transport:true}),
 Object.freeze({id:'railstation',label:'Nhà ga Sông Lô',short:'NHÀ GA SÔNG LÔ',x:216,z:-75,bx:225,bz:-75,color:0xa9a78f,transport:true})
]);
export const BUS_FARE=8;
export function busRoute(from,to){return TRANSPORT_PLACES.some(p=>p.id===from)&&TRANSPORT_PLACES.some(p=>p.id===to)&&from!==to?{from,to,fare:BUS_FARE}:null;}
export function transportDistrict(x,z){return TRANSPORT_PLACES.some(p=>Math.abs(x-p.bx)<=10&&Math.abs(z-p.bz)<=10)?'Khu vận tải công cộng':null;}
export function buildTransportBlock({part,night,solid,sign,key},p){
 const x=p.bx,z=p.bz,b=(c,dx,y,dz,w,h,d)=>part(c,x+dx,y,z+dz,w,h,d),n=(c,dx,y,dz,w,h,d)=>night(c,x+dx,y,z+dz,w,h,d),s=(dx,dz,w,d)=>solid([x+dx,z+dz,w/2,d/2]);
 const rail=p.id==='railstation',h=rail?6:4.3;
 b(0xb9beb6,0,.24,0,19,.06,19);b(rail?0xd8c9ad:0x9fbdb9,2,h/2+.28,-2,11,h,11);s(2,-2,11,11);
 b(0x405560,2,h+.45,-2,11.6,.34,11.6);b(0x456772,-4.8,3.4,-2,3.1,.3,11.5);
 for(const dz of [-6,-2,2]){b(0x2e5364,-3.55,1.9,dz,.1,2.6,2.8);n(0xffe2ac,-3.62,2.05,dz,.035,2.15,2.4);b(0x647c80,-5.9,1.68,dz,.18,3.3,.18);s(-5.9,dz,.24,.24);}
 for(const dx of [-2,1,4]){b(0x385c6f,dx,h-.85,-7.54,1.65,.75,.10);n(0xf3e2af,dx,h-.85,-7.61,1.4,.52,.025);}
 // Covered waiting area and parking markings; keep west entrance clear.
 b(0x657b87,0,2.65,6.0,12,.22,3.8);for(const dx of [-5,5]){b(0x768c95,dx,1.38,7.45,.22,2.5,.22);s(dx,7.45,.25,.25);}
 for(const dx of [-3,1,4]){b(0x9a8062,dx,.85,6.7,2,.14,.5);b(0x6b777b,dx,.55,6.7,.18,.52,.4);s(dx,6.7,2,.5);}
 b(0x495661,8.5,.28,0,2.1,.035,16);for(const dz of [-8,0,8])b(0xe6e0c3,8.5,.31,dz,2,.025,.08);
 if(rail){b(0x8b8981,1,.3,9,15,.08,.5);for(const dz of [8.6,9.4])b(0x5e6569,1,.38,dz,15,.075,.07);for(let dx=-6;dx<=8;dx+=.8)b(0x74675b,dx,.33,9,.18,.05,1.15);}
 sign(p,x-3.66,h-.1,z-2,key);
}
