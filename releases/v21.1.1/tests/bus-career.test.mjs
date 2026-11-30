import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {BUS_INDEX,TRUCK_INDEX,VEHICLE_COUNT} from '../vehicle-limits.js';
import {BUS_ROUTES,BUS_SPEC,busStatus,busDriveSpec,normalizeBusCareer,validBusStop} from '../bus-career.js';
import {buildCityBus} from '../bus-model.js';
import {JOBS,normalizeLife,startCareer,careerTarget,canWork,advanceCareer,placeById,insideCity} from '../city-life.js';
import {defaultProfile,migrateSave,serializeSave} from '../save.js';
import {findRoute,routeLength} from '../navigation.js';
import {canCallOwnedVehicle,callOwnedVehicle} from '../vehicle-call.js';

const state=(p,extra={})=>{const {x,z}=careerTarget(p.life);return {x,z,driving:true,bike:false,car:BUS_INDEX,speed:0,...extra};};
for(const route of BUS_ROUTES)test('bus contract '+route.id+' all stops and one payout',()=>{
 const p=defaultProfile();p.cash=25;assert.ok(startCareer(p.life,'bus',route.id));assert.equal(startCareer(p.life,'truck'),false);
 for(let i=0;i<route.stages.length;i++){
  const g=careerTarget(p.life),dest=placeById(route.stages[i].place);assert.equal(g.id,dest.id);assert.ok(insideCity(g.x,g.z));
  const from=placeById(i?route.stages[i-1].place:'jobs');assert.ok(routeLength(findRoute(from,dest))>0);
  assert.equal(busStatus(p.life.career).passengers,[0,5,9,0][i]);
  for(const wrong of [{car:0},{driving:false},{bike:true},{speed:.5},{speed:-.5},{speed:NaN},{room:'other'},{x:g.x+6}])assert.equal(canWork(p.life,state(p,wrong)),false);
  const r=advanceCareer(p,state(p));assert.equal(r.ok,true);assert.equal(r.reward,i===route.stages.length-1?route.salary:0);
 }
 assert.equal(p.cash,25+route.salary);assert.equal(p.life.completed.bus,1);assert.equal(p.life.career,null);assert.equal(advanceCareer(p,{x:0,z:0}).ok,false);
});
test('bus save migration, vehicle call and load state are compatible',()=>{
 const p=defaultProfile();p.cash=100;p.owned.push(BUS_INDEX);p.car=BUS_INDEX;startCareer(p.life,'bus','song-lo-loop');advanceCareer(p,state(p));
 const restored=migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile;assert.equal(restored.car,BUS_INDEX);assert.ok(restored.owned.includes(BUS_INDEX));assert.deepEqual(restored.life.career,p.life.career);assert.equal(busStatus(restored.life.career).passengers,5);
 assert.equal(canCallOwnedVehicle(restored,BUS_INDEX,VEHICLE_COUNT),true);assert.equal(callOwnedVehicle(restored,BUS_INDEX,VEHICLE_COUNT).ok,true);assert.equal(validBusStop({car:BUS_INDEX,driving:true,speed:0}),true);assert.equal(validBusStop({car:TRUCK_INDEX,driving:true,speed:0}),false);
});
test('bus contract and malformed values normalize safely',()=>{
 assert.deepEqual(normalizeBusCareer({route:'fake',stage:-2}),{id:'bus',route:'binh-minh-loop',stage:0});
 assert.equal(validBusStop({car:BUS_INDEX,driving:true,speed:Infinity}),false);
 assert.equal(normalizeLife({career:{id:'bus',route:'song-lo-loop',stage:3}}).career.stage,3);
 assert.equal(normalizeLife({career:{id:'no'}}).career,null);
});
test('passenger load changes arcade bus handling only while carrying',()=>{
 const p=defaultProfile();startCareer(p.life,'bus');assert.equal(busDriveSpec(BUS_SPEC,p.life.career),BUS_SPEC);advanceCareer(p,state(p));const loaded=busDriveSpec(BUS_SPEC,p.life.career);assert.ok(loaded.acceleration<BUS_SPEC.acceleration);assert.ok(loaded.mass>BUS_SPEC.mass);assert.equal(busDriveSpec({max:20},p.life.career).max,20);
});
test('bus mesh is original Three.js geometry with windows, wheels and passenger group',()=>{
 const {root,wheels,passengers}=buildCityBus(T,BUS_SPEC);const size=new T.Box3().setFromObject(root).getSize(new T.Vector3());assert.equal(wheels.length,4);assert.ok(size.z>5&&size.y>2);assert.equal(passengers.visible,false);assert.equal(root.name,'CityBus204');let meshes=0;root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes>45&&meshes<130);
});
test('vehicle call rejects unowned indexes without changing selection',()=>{
 const p=defaultProfile();p.car=0;assert.equal(canCallOwnedVehicle(p,BUS_INDEX,VEHICLE_COUNT),false);assert.equal(callOwnedVehicle(p,BUS_INDEX,VEHICLE_COUNT).ok,false);assert.equal(p.car,0);assert.equal(JOBS.length,12);
});
