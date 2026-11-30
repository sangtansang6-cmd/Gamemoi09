import {VEHICLE_COUNT} from './vehicle-limits.js';

// Pure ownership gate used by CityOS before the 3D scene places a vehicle.
// It intentionally stores only an index; meshes are rebuilt by the game at runtime.
export function canCallOwnedVehicle(profile,index,vehicleCount=VEHICLE_COUNT){
 return !!profile&&Array.isArray(profile.owned)&&Number.isInteger(index)&&index>=0&&index<vehicleCount&&profile.owned.includes(index);
}
export function callOwnedVehicle(profile,index,vehicleCount=VEHICLE_COUNT){
 if(!canCallOwnedVehicle(profile,index,vehicleCount))return {ok:false,message:'Xe chưa nằm trong garage cá nhân.'};
 profile.car=index;
 return {ok:true,index,message:'Đã gọi xe cá nhân qua CityOS.'};
}
