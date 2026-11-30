// Camera and audio math shared with tests. World units are metres.
export const CAMERA_MODES=['far','near','first','cockpit','cinematic','free','photo'];
export const CAMERA_NAMES={far:'Thứ ba · xa',near:'Thứ ba · gần',first:'Thứ nhất',cockpit:'Trong xe',cinematic:'Điện ảnh',free:'Tự do',photo:'Chụp ảnh'};
export const detached=mode=>mode==='free'||mode==='photo';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function safeFraction(from,to,clear){
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.16));
  for(let i=1;i<=n;i++){const f=i/n;if(!clear(from.x+dx*f,from.z+dz*f))return Math.max(0,(i-1)/n);}
  return 1;
}
export function spatialMix(listener,source,yaw,range){
  const dx=source.x-listener.x,dz=source.z-listener.z,d=Math.hypot(dx,dz);
  return {gain:Math.pow(clamp(1-d/range,0,1),2),pan:clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d),-1,1)};
}
export function smoothFactor(dt,rate=10){return 1-Math.exp(-Math.max(0,dt)*rate);}
