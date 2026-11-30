import {HIGHWAY_LIMIT,HIGHWAY_NODES,HIGHWAY_EDGES,HIGHWAY_PLACES,highwayDistrict,highwayWaterClear} from './highway-world.js';
import {ECO_PLACES,ecoDistrict} from './eco-district.js';
// Fictional northern Vietnamese countryside. All coordinates are in game metres.
export const RURAL_LIMIT=HIGHWAY_LIMIT;
export const RURAL_START=244;
export const STREAM_X=300;
export const STREAM_HALF=4;
export const BRIDGE_Z=Object.freeze([-60,0,60]);
export const RURAL_COLUMNS=Object.freeze([270,330,390]);
export const RURAL_NODES=Object.freeze([...BRIDGE_Z.flatMap(z=>[270,300,330,360,390].map(x=>({x,z}))),...RURAL_COLUMNS.flatMap(x=>[-30,30].map(z=>({x,z}))),...HIGHWAY_NODES]);
export const RURAL_EDGES=Object.freeze([...BRIDGE_Z.flatMap(z=>[240,270,300,330,360].map(x=>[{x,z},{x:x+30,z}])),...RURAL_COLUMNS.flatMap(x=>[-60,-30,0,30].map(z=>[{x,z},{x,z:z+30}])),...HIGHWAY_EDGES]);
export const RURAL_PLACES=Object.freeze([
 {id:'village',label:'Làng Nà Làng',short:'LÀNG NÀ LÀNG',x:275,z:-30,color:0xb8ad88,description:'Nhà mái ngói, hàng cây và sân làng yên bình.'},
 {id:'ricefields',label:'Đồng lúa An Bình',short:'ĐỒNG LÚA',x:285,z:5,color:0x90ad45,description:'Những thửa ruộng và bờ đất bên con suối nhỏ.'},
 {id:'ruralbridge',label:'Cầu Suối Xanh',short:'CẦU SUỐI XANH',x:310,z:60,color:0x80b0c3,description:'Cầu phía nam nối các vùng đồng quê qua suối.'},
 {id:'ruralmarket',label:'Chợ quê An Bình',short:'CHỢ QUÊ',x:335,z:30,color:0xc5a074,description:'Chợ mái tôn, sạp rau và hàng hóa trưng bày.'},
 {id:'hillview',label:'Điểm ngắm đồi Bình An',short:'ĐỒI BÌNH AN',x:385,z:-30,color:0x719b83,description:'Điểm dừng chân cạnh đường đồi, nhìn ra rừng cây.'}
,...ECO_PLACES,...HIGHWAY_PLACES
].map(p=>Object.freeze({...p,rural:true})));
export const ruralPlace=id=>RURAL_PLACES.find(p=>p.id===id);
export function ruralDistrict(x,z){return highwayDistrict(x,z)||ecoDistrict(x,z)||(x<=RURAL_START?null:x<296?(z<0?'Làng Nà Làng':'Đồng lúa An Bình'):x<=304?'Suối Xanh':x<348?'Chợ quê An Bình':'Đồi Bình An');}
// Stream is not traversable away from the three at-grade bridges. Rails leave a clear 7 m lane.
export function ruralWaterClear(x,z,r=0){return highwayWaterClear(x,z,r)&&(Math.abs(x-STREAM_X)>=STREAM_HALF+r||BRIDGE_Z.some(b=>Math.abs(z-b)<=3.5-r));}
export function normalizeRural(raw){return {visited:RURAL_PLACES.map(p=>p.id).filter(id=>Array.isArray(raw?.visited)&&raw.visited.includes(id))};}
export function discoverRural(state,id,{x,z,driving=false,indoors=false,seated=false}={}){const p=ruralPlace(id);if(!p||driving||indoors||seated||!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x-p.x,z-p.z)>3.2||state.visited.includes(id))return false;state.visited.push(id);return true;}
