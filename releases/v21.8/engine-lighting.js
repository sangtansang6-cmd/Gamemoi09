// V17.8: game-only instrument and lighting logic; no real-vehicle specifications.
import {exhaustState,vehicleVoiceId} from './audio-engine.js';
export function vehicleTelemetry(model,index,{speed=0,throttle=0,driving=false}={}){
 const v=exhaustState(vehicleVoiceId(model,index),{speed,maxSpeed:model?.max,throttle,driving});
 return {rpm:driving?Math.round(v.rpm):0,ratio:driving?v.revRatio:0,gear:!driving?'—':speed<-.15?'R':v.cvt?'D':String(v.gear)};
}
const COLORS=[0xff526d,0xffa94d,0xfbe66c,0x68ed9d,0x54dfff,0x647dff,0xd28cff];
export function customTailColor(time,enabled,braking){return braking||!enabled?0xff183b:COLORS[Math.floor(Math.max(0,Number.isFinite(time)?time:0)/1250)%COLORS.length];}

// V18.0: preferences are isolated per owned motorcycle; AB retains its dedicated effect.
export function vehicleRGBEnabled(profile,index,model){return Boolean(model?.kind&&model.kind!=='ab'&&profile.owned?.includes(index)&&profile.vehicle?.rgbByCar?.[index]===true);}
export function toggleVehicleRGB(profile,index,model){
 if(!model?.kind||model.kind==='ab'||!profile.owned?.includes(index))return false;
 const next=!vehicleRGBEnabled(profile,index,model);
 const values=profile.vehicle.rgbByCar??(profile.vehicle.rgbByCar={});
 if(next)values[index]=true;else delete values[index];return next;
}
