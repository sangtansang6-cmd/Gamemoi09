// V17.9: arcade-only fictional vehicle dynamics; not an engineering or driving model.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const finite=(x,f=0)=>Number.isFinite(x)?x:f;
const damp=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
export const createVehiclePhysics=()=>({steer:0,pitch:0,roll:0,heave:0,phase:0,abs:false,grip:1});
export function surfaceGrip(wet,grip=1){return clamp(finite(grip,1),.5,1.3)*(1-.30*clamp(finite(wet),0,1));}
export function tractionTune(vehicle,wet,condition=100){
 const bike=Boolean(vehicle.kind),mass=clamp(finite(vehicle.mass,bike?120:1500),50,3000),reference=bike?120:1500;
 const inertia=clamp(Math.pow(reference/mass,.20),.78,1.20),grip=surfaceGrip(wet,vehicle.grip),brake=finite(vehicle.brake,10),cap=(bike?10.5:14)*grip;
 return {acceleration:finite(vehicle.acceleration,7)*inertia*(.7+.003*clamp(finite(condition,100),0,100))*Math.min(1,grip+.12),brake:Math.min(brake,cap),abs:brake>cap,grip,inertia};
}
export function stepVehicleSteering(state,{input=0,speed=0,grip=1,dt=0}){
 dt=clamp(finite(dt),0,.1);speed=finite(speed);const turn=clamp(finite(input),-1,1);
 state.steer=damp(state.steer,turn,turn===0?13:10,dt);
 if(speed===0)return 0;
 const v=Math.abs(speed),rate=(1.84-.65*Math.min(1,v/21))*clamp(finite(grip,1),.3,1.3)/(1+Math.max(0,v-21)/22);
 return -state.steer*clamp(speed/3.1,-1,1)*rate*dt;
}
export function stepSuspension(state,{speed=0,previous=0,bike=false,dt=0,roughness=0,collided=false}){
 dt=clamp(finite(dt),0,.1);speed=finite(speed);previous=finite(previous);const v=Math.abs(speed),moving=clamp(v/6,0,1),rough=clamp(finite(roughness),0,1);
 const acceleration=dt>.0001?clamp((speed-previous)/dt,-16,16):0;
 state.phase=(state.phase+v*dt*2.2)%(Math.PI*2);
 const pitch=clamp(acceleration*(bike?.0035:.0045),-.07,.07);
 const roll=-state.steer*moving*(bike?.29:.055)*clamp(v/12,.2,1);
 const heave=(Math.sin(state.phase)*.012+Math.sin(state.phase*.51)*.007)*rough*moving;
 state.pitch=damp(state.pitch,pitch,9,dt);state.roll=damp(state.roll,roll,8,dt);state.heave=damp(state.heave,heave+(collided?.025:0),14,dt);
 return state;
}
