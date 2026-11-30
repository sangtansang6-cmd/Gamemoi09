// V19.5: fictional industrial district; use existing roads and batched geometry.
export const FACTORY_PLACE=Object.freeze({id:'factory',label:'Nhà máy Đông Thành',short:'NHÀ MÁY ĐÔNG THÀNH',x:156,z:-75,bx:165,bz:-75,color:0x879ca7,industrial:true});
export const INDUSTRIAL_IDS=Object.freeze(['factory','warehouse','depot']);
export const INDUSTRIAL_JOB=Object.freeze({id:'factoryfreight',label:'Điều phối hàng nhà máy',salary:560,stages:Object.freeze([
 {place:'factory',label:'Gặp quản đốc nhận phiếu xuất hàng',mode:'foot'},
 {place:'warehouse',label:'Gặp thủ kho nhận kiện hàng',mode:'foot'},
 {place:'depot',label:'Gặp nhân viên bàn giao kiện hàng',mode:'foot'},
 {place:'factory',label:'Trả phiếu giao và nhận lương',mode:'foot'}
])});
export function industrialDistrict(x,z){return (z>=-85&&z<=-65&&x>=155&&x<=205)||(x>=215&&x<=235&&z>=-55&&z<=-35)?'Khu công nghiệp Đông Thành':null;}
export const INDUSTRIAL_INFO=Object.freeze({factory:'Nhà máy sản xuất và điều phối hàng. Nhận ca vận chuyển tại quầy quản đốc.',warehouse:'Kho hàng có cửa xuất nhập hàng và khu container. Gặp thủ kho để nhận kiện theo ca.',depot:'Trạm phân phối có bãi xe giao nhận. Gặp nhân viên để bàn giao kiện hàng.'});
export function buildIndustrialBlock({part,night,solid,sign,key},p){
 const x=p.bx,z=p.bz,b=(c,dx,y,dz,w,h,d)=>part(c,x+dx,y,z+dz,w,h,d),n=(c,dx,y,dz,w,h,d)=>night(c,x+dx,y,z+dz,w,h,d),s=(dx,dz,w,d)=>solid([x+dx,z+dz,w/2,d/2]);
 const factory=p.id==='factory',depot=p.id==='depot',h=factory?6.8:depot?4.5:5.8;
 b(0x9b9c96,0,.22,0,19,.05,19);
 // Main building contained in former generic industrial footprint.
 b(0xb3b9b9,0.6,h/2+.25,-2,12.8,h,10);s(.6,-2,12.8,10);
 b(0x435660,.6,h+.4,-2,13.2,.28,10.5);
 for(let i=0;i<4;i++){b(0x65757e,.6,h+.65,-6+i*2.5,12.5,.24,.34);}
 for(const dz of [-5,-1,1.5]){b(0x344e59,-5.86,1.6,dz,.12,2.65,2.1);for(let y=.55;y<2.9;y+=.36)b(0x83939a,-5.95,y,dz,.055,.035,2.08);n(0xffd6a0,-6.02,3.2,dz,.1,.15,1.3);}
 for(const dx of [-4,-1,2,5]){b(0x4b7485,dx,h-.8,-7.07,2,.85,.10);n(0xe6e9bf,dx,h-.8,-7.14,1.8,.68,.025);}
 if(factory){for(const dx of [-2.5,3.5]){b(0x66777b,dx,h+1.3,-3,.8,2,.8);b(0x42525b,dx,h+2.35,-3,1,.15,1);}}
 else {for(const dx of [-3.8,2.5]){const color=dx<0?0x9c5544:0x427585;b(color,dx,1.45,5.9,5.5,2.4,2.7);s(dx,5.9,5.5,2.7);for(let j=0;j<10;j++)b(0x52646a,dx-2.45+j*.54,1.45,7.27,.055,2.25,.05);b(0x40525c,dx,2.72,5.9,5.55,.12,2.75);}}
 // Two marked loading/parking spaces along the east side, with no blocking geometry.
 b(0x505b62,8.35,.26,0,2.7,.035,16);for(const dz of [-8,0,8])b(0xf1e1b1,8.35,.29,dz,2.6,.025,.08);
 b(0xdec18a,-7.5,.27,-2,1.7,.04,9);
 sign(p,x-5.98,h-.2,z-2,key);
}
