// Private invite rooms; only ephemeral, non-identifying game pose data is exchanged.
export const ROOM_LIMIT=8,ROOM_TTL=45000,MAX_ROOMS=128;
export function cleanPose(p){
 if(!p||!['city','race','race10','hidden'].includes(p.zone)||![p.x,p.y,p.z,p.yaw].every(Number.isFinite))return null;
 if(Math.abs(p.x)>3000||Math.abs(p.z)>(p.zone==='race10'?5200:3000)||Math.abs(p.y)>100||Math.abs(p.yaw)>1e6)return null;
 return {zone:p.zone,x:Math.round(p.x*100)/100,y:Math.round(p.y*100)/100,z:Math.round(p.z*100)/100,yaw:Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw)),mode:['walk','bike','car'].includes(p.mode)?p.mode:'walk'};
}
export function createRooms({randomCode,randomToken,clock=()=>Date.now()}){
 const rooms=new Map();
 function sweep(){const now=clock();for(const [code,room] of rooms){for(const [token,p] of room.members)if(now-p.seen>ROOM_TTL)room.members.delete(token);if(!room.members.size)rooms.delete(code);}}
 function add(code,room){const token=randomToken(),id=room.nextId++;room.members.set(token,{id,seen:clock(),pose:null});return {room:code,token,id};}
 function create(){sweep();if(rooms.size>=MAX_ROOMS)return {error:'Máy chủ đã đầy'};let code;for(let i=0;i<10;i++){const candidate=randomCode();if(!rooms.has(candidate)){code=candidate;break;}}if(!code)return {error:'Không thể tạo mã'};const room={members:new Map(),nextId:1};rooms.set(code,room);return add(code,room);}
 function join(code){sweep();const room=rooms.get(code);if(!room)return {error:'Phòng không tồn tại hoặc đã hết hạn'};if(room.members.size>=ROOM_LIMIT)return {error:'Phòng đã đủ người'};return add(code,room);}
 function sync(code,token,pose){sweep();const room=rooms.get(code),p=room?.members.get(token);if(!p)return {error:'Phiên đã hết hạn'};const valid=cleanPose(pose);if(!valid)return {error:'Trạng thái không hợp lệ'};p.pose=valid;p.seen=clock();return {players:[...room.members.values()].filter(q=>q!==p&&q.pose).map(q=>({id:q.id,...q.pose})),count:room.members.size};}
 function leave(code,token){const room=rooms.get(code);room?.members.delete(token);if(room&&!room.members.size)rooms.delete(code);return {ok:true};}
 return {create,join,sync,leave,sweep};
}
