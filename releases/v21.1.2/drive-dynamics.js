// Arcade driving in metres/second. Tuning affects virtual vehicles only.
const approach=(value,target,step)=>value<target?Math.min(target,value+step):Math.max(target,value-step);
export function stepVehicleSpeed(speed,input,vehicle,dt){
 const time=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 const max=Math.max(1,vehicle.max||20),v=Number.isFinite(speed)?speed:0;
 if(input<0){ // throttle: build acceleration progressively as speed rises
  if(v<0)return approach(v,0,(vehicle.brake||10)*time);
  const ratio=Math.min(1,v/max),a=(vehicle.acceleration||7)*(.36+.64*Math.pow(1-ratio,.65));
  return approach(v,max,a*time);
 }
 if(input>0){ // brake first; reverse only once stopped
  if(v>0)return approach(v,0,(vehicle.brake||10)*time);
  return approach(v,-5,Math.min(3.5,(vehicle.acceleration||7)*.45)*time);
 }
 // Neutral coasting: small rolling and air resistance instead of exponential braking.
 const ratio=Math.min(1,Math.abs(v)/max),bike=Boolean(vehicle.kind);
 const resistance=(bike?.38:.32)+(bike?.75:.58)*ratio*ratio;
 return approach(v,0,resistance*time);
}
