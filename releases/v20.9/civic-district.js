// V19.1: fictional civic district on two previously unassigned eastern blocks.
export const CIVIC_PLACES=Object.freeze([
 Object.freeze({id:'civicadmin',label:'Trung tâm hành chính Thành Tuyên',short:'HÀNH CHÍNH',x:96,z:-15,bx:105,bz:-15,color:0xe4d9c4,civic:true}),
 Object.freeze({id:'civicplaza',label:'Quảng trường Thành Tuyên',short:'QUẢNG TRƯỜNG',x:96,z:15,bx:105,bz:15,color:0xb6c9b8,civic:true})
]);
export const CIVIC_FOUNTAIN=Object.freeze({x:104,z:16,r:2.5});
export function civicDistrict(x,z){return x>94&&x<=120&&Math.abs(z)<30?'Khu hành chính Thành Tuyên':null;}
export const civicInfo=Object.freeze({civicadmin:'Trung tâm hành chính hư cấu của thành phố. Quầy hướng dẫn cung cấp thông tin các địa điểm, không xử lý giấy tờ thật.',civicplaza:'Quảng trường có đài phun nước, ghế nghỉ, bồn hoa và bãi đỗ xe. Bạn có thể dạo bộ hoặc chụp ảnh tại đây.'});
// Host emits the same batched boxes and colliders as other districts.
export function buildCivicBlock(host,p){
 const {part,night,solid,sign,tree}=host,{bx:x,bz:z}=p;
 const b=(c,dx,y,dz,w,h,d)=>part(c,x+dx,y,z+dz,w,h,d);
 const n=(c,dx,y,dz,w,h,d)=>night(c,x+dx,y,z+dz,w,h,d);
 const s=(dx,dz,w,d)=>solid([x+dx,z+dz,w/2,d/2]);
 const cream=0xe5d9c5,stone=0xc4c1b5,trim=0xede6d6,glass=0x345967,metal=0x52636b;
 if(p.id==='civicadmin'){
  b(stone,0,.22,0,18,.08,18); // forecourt, walkable
  b(cream,1.4,5.25,0,12.8,10.2,13.4);s(1.4,0,12.8,13.4);
  b(trim,1.4,10.5,0,13.3,.34,13.9);b(metal,1.4,10.79,0,12.4,.23,13);
  b(cream,1.4,11.6,0,5.3,1.5,5.2);b(trim,1.4,12.44,0,5.8,.24,5.7);
  for(const y of [3.7,6.3,8.9]){
   for(const dz of [-4.8,-2.4,0,2.4,4.8]){
    b(glass,-5.04,y,dz,.12,1.55,1.65);b(trim,-5.13,y-.86,dz,.25,.13,1.8);n(0xffdeb1,-5.12,y,dz,.025,1.38,1.48);
    b(glass,7.84,y,dz,.12,1.55,1.65);n(0xffdeb1,7.92,y,dz,.025,1.38,1.48);
   }
   for(const dx of [-3.6,-.6,2.4,5.4])for(const side of [-1,1]){b(glass,dx,y,side*6.75,1.8,1.5,.12);n(0xffdeb1,dx,y,side*6.82,1.6,1.3,.025);}
   b(trim,1.4,y+1.05,0,13.05,.15,13.65);
  }
  b(glass,-5.05,1.5,0,.14,2.55,3.2);b(metal,-5.16,1.5,0,.18,2.55,.12);
  b(trim,-6.2,3.18,0,2.4,.25,11.7);
  for(const dz of [-5.1,-2.7,2.7,5.1]){b(trim,-6.4,1.69,dz,.45,2.96,.45);b(stone,-6.4,.28,dz,.68,.17,.68);s(-6.4,dz,.68,.68);}
  for(const dz of [-7.3,7.3]){b(0x789a6d,-6.7,.42,dz,2.3,.45,1.7);b(0xb9c0a9,-6.7,.18,dz,2.45,.12,1.85);s(-6.7,dz,2.3,1.7);}
  sign(p,x-7.46,3.9,z,host.key);n(0xffe2b6,-7.45,3.02,0,.05,.1,8);
 }else if(p.id==='civicplaza'){
  b(0xc4c4b5,0,.215,0,19,.07,19);
  for(let i=-8;i<=8;i+=2){b(0x9da5a1,i,.255,0,.055,.012,18);b(0x9da5a1,0,.256,i,18,.012,.055);}
  // Square basin with recessed water, entirely contained in its collision footprint.
  b(stone,-1,.38,1,5,.36,5);b(0x488c9d,-1,.57,1,4.35,.035,4.35);
  for(const v of [-2.35,2.35]){b(trim,-1+v,.71,1,.3,.38,5);b(trim,-1,.71,1+v,4.4,.38,.3);}
  b(stone,-1,.85,1,1.05,.54,1.05);b(metal,-1,1.15,1,.25,.18,.25);s(-1,1,5,5);
  for(const dz of [-6.7,6.7]){
   b(0x729369,-1,.42,dz,7,.38,1.5);b(stone,-1,.24,dz,7.3,.16,1.7);s(-1,dz,7.3,1.7);
   for(let i=-3;i<=3;i++){b(i%2?0xe5ad77:0xc96787,i-1,.66,dz,.28,.23,.28);}
   for(const dx of [-6.5,3.8]){b(0x886b4d,dx,.58,dz,2.1,.15,.55);b(metal,dx,.34,dz,.18,.4,.55);b(0x886b4d,dx,.84,dz+.25,2.1,.42,.12);s(dx,dz,2.1,.75);}
  }
  // Four marked parking bays, clear of permanent colliders and directly facing the eastern road.
  b(0x3b4951,6.8,.27,0,4.6,.055,12);
  for(let i=0;i<=4;i++)b(0xdedbd0,6.8,.305,-6+3*i,4.6,.016,.08);
  b(0xdedbd0,4.55,.305,0,.08,.016,12);
  for(const dz of [-8,8]){b(metal,-7.5,1.65,dz,.14,3.1,.14);b(trim,-7.5,3.25,dz,.45,.18,.45);n(0xffd8a1,-7.5,3.13,dz,.4,.06,.4);s(-7.5,dz,.2,.2);}
  for(const dz of [-4.2,4.2]){tree(x-7,z+dz,.24);s(-7,dz,.65,.65);}
  sign(p,x-8.7,2.3,z,host.key);b(metal,-8.45,1.1,0,.14,2.2,.14);s(-8.45,0,.14,.14);
 }
}
// Small reused pool, no allocations during updates, hidden indoors or at distance.
export function createCivicFountain(T,scene){
 const {x,z}=CIVIC_FOUNTAIN,mesh=new T.InstancedMesh(new T.SphereGeometry(.065,6,4),new T.MeshBasicMaterial({color:0xa7e5ef,transparent:true,opacity:.78,depthWrite:false}),24);mesh.name='Civic fountain droplets';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 const dummy=new T.Object3D();
 function update(time,position,level='medium',indoors=false){const count=({low:0,medium:12,high:18,ultra:24})[level]??12;mesh.visible=!indoors&&count>0&&Math.hypot(position.x-x,position.z-z)<45;mesh.count=count;if(!mesh.visible)return;for(let i=0;i<count;i++){const a=i*2.399963,phase=((time*.001*.85+i/count)%1+1)%1,rad=phase*1.7;dummy.position.set(x+Math.cos(a)*rad,1.22+4*phase*(1-phase)*1.5-.58*phase,z+Math.sin(a)*rad);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.instanceMatrix.needsUpdate=true;}
 return {mesh,update};
}
