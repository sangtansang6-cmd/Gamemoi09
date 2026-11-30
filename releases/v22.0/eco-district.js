// Fictional eco resort, inspired by northern Vietnam. Coordinates are game metres.
export const ECO_PLACES=Object.freeze([
 {id:'ecoresort',label:'Na Hang Xanh · Khu nghỉ dưỡng',short:'NA HANG XANH',x:255,z:-65,color:0x87aa75,description:'Nhà gỗ, sân cắm trại và quầy hướng dẫn khám phá.',eco:true},
 {id:'ecolake',label:'Hồ Mây Xanh',short:'HỒ MÂY XANH',x:285,z:-65,color:0x6aabb1,description:'Hồ cảnh quan, cầu gỗ và bến ngắm cảnh.',eco:true},
 {id:'ecofalls',label:'Thác Suối Mơ',short:'THÁC SUỐI MƠ',x:315,z:-65,color:0x80a8bc,description:'Thác nước, vách đá và sân ngắm cảnh.',eco:true}
].map(Object.freeze));
export const ECO_MISSION=Object.freeze({id:'eco-explore',title:'Hành trình Na Hang Xanh',contact:'jobs',reward:360,stages:[ECO_PLACES[1],ECO_PLACES[2],ECO_PLACES[0]].map(p=>({x:p.x,z:p.z,label:'Ghé '+p.label}))});
export const ECO_WATER=Object.freeze({id:'eco-lake',x:285,z:-81,y:.13,w:19,d:14,kind:2,flow:.22,segments:[24,18]});
export function ecoDistrict(x,z){return x>=245&&x<=325&&z<-63&&z>=-95?'Khu sinh thái Na Hang Xanh':null;}
export function buildEcoDistrict({part,night,chunk,solid,tree,box,sphere,keyFor}){
 const b=(c,x,y,z,w,h,d,g=box,rot=0)=>{chunk(keyFor(x,z));part(c,x,y,z,w,h,d,g,rot);};
 const n=(c,x,y,z,w,h,d)=>{chunk(keyFor(x,z));night(c,x,y,z,w,h,d);};
 const s=(x,z,w,d)=>solid([x,z,w/2,d/2]);
 // Three small timber bungalows, accessible exterior paths and open campsite.
 for(const [x,z] of [[251,-77],[260,-77],[255,-88]]){
  b(0xb3a085,x,.2,z,7,.35,6);b(0x986b43,x,1.75,z,6,2.7,5);s(x,z,6,5);
  for(const side of [-1,1])b(0x4a5d4d,x+side*1.65,3.5,z,3.8,.22,6,box,-side*.34);
  b(0x344e50,x,1.7,z+2.53,1.2,2.4,.09);b(0x98b6b3,x+1.8,1.8,z+2.56,1.25,1.15,.08);n(0xffdb9b,x+1.8,1.8,z+2.62,1,.85,.03);
  b(0xc3aa80,x,.13,z+3.1,5,.2,1.4);
 }
 for(const x of [266,271]){b(0xd8b36e,x,.5,-85,3,.9,3);for(const side of [-1,1])b(0x557b76,x+side*.8,1.2,-85,1.9,.12,3.5,box,-side*.65);s(x,-85,3,3);}
 b(0xb8ab85,255,.04,-70,5,.08,5);
 // Lake is not traversable: collision matches its conservative rectangular bank.
 b(0x6f8760,285,.065,-81,21,.10,16);s(285,-81,19,14);
 // Promenade and decorative pier, outside the blocked water footprint.
 b(0x967753,285,.22,-72.8,15,.22,1.8);for(let i=0;i<13;i++)b(0xc6a77b,278+i*1.15,.35,-72.8,.055,.025,1.7);
 for(const x of [278,285,292]){b(0x735942,x,.75,-73.5,.13,1,.13);n(0xffe0a3,x,1.27,-73.5,.22,.18,.22);}
 // Rock formation, catch basin and safe viewpoint.
 b(0x576963,315,1.4,-86,12,3,8);s(315,-86,12,8);
 for(const [x,y,z,w,h,d] of [[311,3.2,-86,4,4,4],[319,3.5,-87,4,5,4],[315,3.4,-89,7,4,3]])b(0x647c70,x,y,z,w,h,d,sphere);
 b(0x547d83,315,.16,-79.8,8,.2,4);s(315,-79.8,8,4);
 b(0xbda886,315,.13,-70.6,8,.18,5);
 for(const [x,z] of [[247,-89],[266,-77],[274,-91],[294,-91],[307,-91],[324,-83]]){chunk(keyFor(x,z));tree(x,z);s(x,z,.4,.4);}
 chunk(null);
}
export function waterfallDrops(time,count){return Array.from({length:count},(_,i)=>{const t=((time*.00055+i*.173)%1+1)%1;return {x:315+Math.sin(i*12.7)*1.15,y:4.6-4.1*t,z:-83.9+3.4*t*t};});}
export function createEcoFalls(T,scene){const group=new T.Group();group.name='Eco waterfall';scene.add(group);const mat=new T.MeshBasicMaterial({color:0xc0ebef,transparent:true,opacity:.72,depthWrite:false});const geo=new T.BoxGeometry(.075,.65,.075);const drops=new T.InstancedMesh(geo,mat,32);drops.frustumCulled=false;group.add(drops);const matrix=new T.Matrix4();return {group,drops,update(time,body,level,hidden){group.visible=!hidden&&Math.hypot(body.x-315,body.z+82)<65;drops.count=level==='low'?8:level==='medium'?16:level==='high'?24:32;if(!group.visible)return;waterfallDrops(time,drops.count).forEach((p,i)=>drops.setMatrixAt(i,matrix.makeTranslation(p.x,p.y,p.z)));drops.instanceMatrix.needsUpdate=true;}};}
