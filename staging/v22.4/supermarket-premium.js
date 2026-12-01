import {MART_CATALOG,MART_GROUPS,MART_CART_POINT,shelfStock,displayLimit,displayCount} from './supermarket-catalog.js';
import {retailLayout} from './retail.js';
// Only this layer owns these geometries/materials. Existing retail room and NPC pool are untouched.
export function createPremiumMart(T,room){
 const root=new T.Group();root.name='MartPremium224';room.add(root);
 const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,10),sphere=new T.SphereGeometry(.5,10,7);
 const shapes={box,bottle:cylinder,can:cylinder,fruit:sphere};
 const ownedGeometry=[box,cylinder,sphere],materials=new Map(),ownedMaterial=[];
 const solid=(c)=>{if(!materials.has(c)){const m=new T.MeshStandardMaterial({color:c,roughness:.76});materials.set(c,m);ownedMaterial.push(m);}return materials.get(c);};
 function mesh(parent,c,x,y,z,w,h,d,geo=box){
  const m=new T.Mesh(geo,solid(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 const obj=new T.Object3D(),color=new T.Color(),batches={};
 const instanceMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.7});ownedMaterial.push(instanceMat);
 for(const key of ['box','bottle','can','fruit','label']){
  const m=new T.InstancedMesh(key==='label'?box:shapes[key],instanceMat,384);
  m.name='MartSKU_'+key;m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.setColorAt(0,color.setHex(0xffffff));root.add(m);batches[key]=m;
 }
 const shelves=retailLayout('supermarket').fixtures.filter(f=>f.kind==='shelf');
 // Catalog group order follows physical shelf order, not the old fixture enumeration.
 const fixtures=[...shelves].sort((a,b)=>a.x-b.x);
 const slots=MART_CATALOG.map((g,i)=>{const f=fixtures[Math.floor(i/6)],z=f.z-f.d/2+(i%6+.5)*f.d/6;return {g,f,z};});
 for(const f of fixtures){
  for(const side of [-1,1])mesh(root,0x355d61,f.x+side*.47,1.98,f.z,.08,.18,f.d);
  for(let row=0;row<4;row++)for(const side of [-1,1])mesh(root,0xf0db9a,f.x+side*.49,.24+row*.47,f.z,.04,.04,f.d-.1);
 }
 const cold=fixtures[0],produce=fixtures[3];
 for(const side of [-1,1]){
  mesh(root,0x9aabb2,cold.x,1.08,cold.z+side*(cold.d/2-.06),cold.w,2.15,.08);
  mesh(root,0x799194,produce.x,.32,produce.z+side*(produce.d/2-.07),produce.w,.28,.09);
 }
 // Small warehouse cartons inside existing shelf footprint; representative only.
 const crates=[];
 for(let i=0;i<12;i++)crates.push(mesh(root,0xb48a5d,-5+(i%2?.22:-.22),2.17+Math.floor(i/6)*.22,-2.3+Math.floor(i%6/2)*.52,.38,.21,.44));
 // Checkout equipment stays inside the authored counter.
 mesh(root,0x303c42,-.75,1.13,-4.9,.54,.13,.38);
 mesh(root,0x99bcc4,-.75,1.205,-4.9,.39,.02,.24);
 mesh(root,0x2c3941,.7,1.21,-4.9,.34,.36,.28);
 mesh(root,0x83b6b7,.7,1.22,-4.74,.28,.2,.025);
 // Sliding glass visual, outer collision remains the original room boundary.
 const doors=[];
 const glass=new T.MeshStandardMaterial({color:0xa6d3df,transparent:true,opacity:.46,roughness:.22,depthWrite:false});ownedMaterial.push(glass);
 for(const side of [-1,1]){
  const leaf=new T.Group();root.add(leaf);
  const pane=new T.Mesh(box,glass);pane.position.set(0,1.17,0);pane.scale.set(.78,2.28,.05);leaf.add(pane);
  for(const edge of [-1,1])mesh(leaf,0x617982,edge*.39,1.17,0,.04,2.32,.07);
  mesh(leaf,0x617982,0,2.32,0,.82,.06,.07);leaf.position.set(side*.4,0,5.78);doors.push(leaf);
 }
 const trolley=new T.Group();root.add(trolley);
 mesh(trolley,0x778b90,0,.65,0,.45,.05,.65);
 for(const sign of [-1,1]){
  mesh(trolley,0x769a92,sign*.23,.82,0,.035,.32,.65);
  mesh(trolley,0x769a92,0,.82,sign*.325,.45,.32,.035);
  for(const zz of [-.25,.25]){const wheel=mesh(trolley,0x30393e,sign*.20,.12,zz,.15,.065,.15,cylinder);wheel.rotation.z=Math.PI/2;}
 }
 mesh(trolley,0x426f67,0,1.04,.42,.48,.07,.07);
 const basket=new T.Group();root.add(basket);mesh(basket,0x397a70,0,.11,0,.43,.22,.32);mesh(basket,0x9ec5ba,0,.23,0,.42,.04,.32);
 const prior=new Int32Array(24);prior.fill(-1);let previousLimit=-1,doorOpen=0,disposed=false,previousWarehouse=-1;
 const indices={box:0,bottle:0,can:0,fruit:0,label:0};
 function rebuild(profile,quality){
  for(const key of ['box','bottle','can','fruit','label'])indices[key]=0;
  for(let i=0;i<slots.length;i++){
   const {g,f,z}=slots[i],n=displayCount(shelfStock(profile,g.id),quality);prior[i]=n;
   for(let j=0;j<n;j++){
    const side=j%2?-1:1,row=Math.floor(j/2)%4,offset=j>=8?.12:-.12;
    const x=f.x+side*.24,y=.18+row*.47;
    const h=g.shape==='bottle'?.31:g.shape==='can'?.18:g.shape==='fruit'?.19:.26,w=g.shape==='bottle'?.15:g.shape==='can'?.19:g.shape==='fruit'?.20:.21;
    obj.position.set(x,y+h/2+.04,z+offset);obj.scale.set(w,h,w);obj.rotation.set(0,0,0);obj.updateMatrix();
    const batch=batches[g.shape],k=indices[g.shape]++;batch.setMatrixAt(k,obj.matrix);batch.setColorAt(k,color.setHex(g.color));
    if(g.shape!=='fruit'){
     obj.position.set(x+side*w*.5,y+h*.53+.04,z+offset);obj.scale.set(.012,h*.32,w*.86);obj.updateMatrix();
     const a=indices.label++;batches.label.setMatrixAt(a,obj.matrix);batches.label.setColorAt(a,color.setHex(0xf2eee0));
    }
   }
  }
  for(const key of ['box','bottle','can','fruit','label']){const b=batches[key];b.count=indices[key];b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true;}
  previousLimit=displayLimit(quality);
 }
 return {root,update(profile,quality,dt,player,yaw=0){
  if(disposed)return;
  let changed=previousLimit!==displayLimit(quality);
  for(let i=0;i<slots.length&&!changed;i++)changed=prior[i]!==displayCount(shelfStock(profile,slots[i].g.id),quality);
  if(changed)rebuild(profile,quality);
  const state=profile.life.supermarket;let warehouse=0;
  if(state.owned)for(let i=0;i<MART_CATALOG.length;i++)warehouse+=state.warehouse[MART_CATALOG[i].id]||0;
  const shown=Math.min(12,Math.ceil(warehouse/20));if(shown!==previousWarehouse){for(let i=0;i<crates.length;i++)crates[i].visible=i<shown;previousWarehouse=shown;}
  const near=player&&Math.hypot(player.x-1150,player.z-5.4)<2;
  const target=near?1:0;doorOpen+=Math.sign(target-doorOpen)*Math.min(Math.abs(target-doorOpen),Math.max(0,Math.min(.1,dt||0))*3);
  doors[0].position.x=-.4-doorOpen*.79;doors[1].position.x=.4+doorOpen*.79;
  const mode=profile.life.retail.martShopping?.mode;
  trolley.visible=mode!=='basket';basket.visible=mode==='basket';
  const held=mode&&player;
  const x=held?player.x-1150+Math.sin(yaw)*.65:MART_CART_POINT[0]+.6,z=held?player.z+Math.cos(yaw)*.65:MART_CART_POINT[1];
  trolley.position.set(x,0,z);trolley.rotation.y=yaw;
  basket.position.set(held?x:MART_CART_POINT[0]-.6,held?.75:0,z);
 },dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();for(const key of ['box','bottle','can','fruit','label'])batches[key].dispose();
  for(const g of ownedGeometry)g.dispose();for(const m of ownedMaterial)m.dispose();
 }};
}
