// Local, fictional farm economy. Growth advances only during active simulation.
export const FARM_CROPS=Object.freeze([
 Object.freeze({id:'rice',name:'Lúa',seconds:45,yield:4,seedPrice:12,sale:8,color:0x9bbc45}),
 Object.freeze({id:'greens',name:'Rau cải',seconds:30,yield:3,seedPrice:9,sale:7,color:0x4fae58}),
 Object.freeze({id:'corn',name:'Ngô',seconds:60,yield:5,seedPrice:15,sale:9,color:0xe3bd58})]);
export const FARM_PLOTS=Object.freeze([280,284,288].map((x,i)=>Object.freeze({id:i,x,z:17})));
const crop=id=>FARM_CROPS.find(c=>c.id===id);
const qty=(v,f=0)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,9999):f;
export function normalizeFarm(raw){return {seeds:Object.fromEntries(FARM_CROPS.map(c=>[c.id,qty(raw?.seeds?.[c.id],raw?0:1)])),produce:Object.fromEntries(FARM_CROPS.map(c=>[c.id,qty(raw?.produce?.[c.id])])),plots:FARM_PLOTS.map((_,i)=>{const p=raw?.plots?.[i],c=crop(p?.crop);return c?{crop:c.id,age:Number.isFinite(p.age)?Math.max(0,Math.min(c.seconds,p.age)):0,watered:p.watered===true}:null;}),harvested:qty(raw?.harvested),earned:qty(raw?.earned)};}
export function farmAction(profile,action,{id,plot,near}={}){
 const f=profile.life.farm,c=crop(id),p=Number.isInteger(plot)&&plot>=0&&plot<FARM_PLOTS.length?f.plots[plot]:undefined;
 const field=near==='ricefields',market=near==='ruralmarket';
 if(action==='buy'&&market&&c&&f.seeds[id]<9999&&profile.cash>=c.seedPrice){profile.cash-=c.seedPrice;f.seeds[id]++;return true;}
 if(action==='sell'&&market&&c&&f.produce[id]>0){const value=f.produce[id]*c.sale;if(!Number.isSafeInteger(profile.cash+value))return false;profile.cash+=value;f.earned=Math.min(9999,f.earned+value);f.produce[id]=0;return true;}
 if(!field||p===undefined)return false;
 if(action==='plant'&&p===null&&c&&f.seeds[id]>0){f.seeds[id]--;f.plots[plot]={crop:id,age:0,watered:false};return true;}
 if(action==='water'&&p&&!p.watered){p.watered=true;return true;}
 if(action==='harvest'&&p&&p.age>=crop(p.crop).seconds){const cc=crop(p.crop);if(f.produce[p.crop]+cc.yield>9999)return false;f.produce[p.crop]+=cc.yield;f.harvested=Math.min(9999,f.harvested+1);f.plots[plot]=null;return true;}
 return false;
}
export function stepFarm(f,dt,weather){if(!Number.isFinite(dt)||dt<=0)return;for(const p of f.plots){if(!p)continue;if(weather==='rain')p.watered=true;if(p.watered)p.age=Math.min(crop(p.crop).seconds,p.age+dt);}}
export function cropStatus(p){if(!p)return 'Đất trống';const c=crop(p.crop);return c.name+' · '+(p.age>=c.seconds?'Sẵn sàng thu hoạch':!p.watered?'Chờ tưới nước':Math.floor(p.age/c.seconds*100)+'%');}
export function createFarmVisual(T,scene,plots=FARM_PLOTS){const group=new T.Group();group.name='Farm crops V19.8';scene.add(group);const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),plots.length*24);mesh.frustumCulled=false;group.add(mesh);const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion(),color=new T.Color();let last='';return {group,mesh,update(f,body,hidden){group.visible=!hidden&&Math.hypot(body.x-plots[0].x,body.z-plots[0].z)<70;if(!group.visible)return;const key=f.plots.map(p=>p?p.crop+':'+Math.floor(p.age/crop(p.crop).seconds*10):'-').join('|');if(key===last)return;last=key;let n=0;for(const a of plots){const p=f.plots[a.id];if(!p)continue;const c=crop(p.crop),growth=.15+.85*p.age/c.seconds;for(let j=0;j<24;j++){const h=(p.crop==='corn'?.95:p.crop==='rice'?.7:.42)*growth;pos.set(a.x+(j%3-1)*.85,.12+h/2,a.z+(Math.floor(j/3)-3.5)*1.8);scale.set(p.crop==='greens'?.48:.16,h,p.crop==='greens'?.48:.19);mesh.setMatrixAt(n,matrix.compose(pos,quat,scale));mesh.setColorAt(n++,color.setHex(c.color));}}mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}};}
