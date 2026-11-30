// V16.9 camera-only math; no changes to player positions, save schema or physics.
import {clamp,smoothFactor} from './experience.js';
export const CINEMA_SHOTS=Object.freeze({orbit:{label:'Toàn cảnh',distance:8.8,pitch:.39,fov:48},follow:{label:'Bám theo',distance:6.6,pitch:.25,fov:54},low:{label:'Góc thấp',distance:5.8,pitch:.12,fov:43}});
export const PHOTO_LENSES=Object.freeze([30,40,55,70,85]);
export const PHOTO_SPEEDS=Object.freeze([2,7,12]);
export const createPhotoSettings=()=>({lens:2,roll:0,grid:false,speed:1});
export function photoAction(s,action){
 switch(action){case 'zoomIn':return {...s,lens:clamp(s.lens-1,0,PHOTO_LENSES.length-1)};case 'zoomOut':return {...s,lens:clamp(s.lens+1,0,PHOTO_LENSES.length-1)};case 'left':return {...s,roll:clamp(s.roll-5,-30,30)};case 'right':return {...s,roll:clamp(s.roll+5,-30,30)};case 'grid':return {...s,grid:!s.grid};case 'speed':return {...s,speed:(s.speed+1)%PHOTO_SPEEDS.length};case 'reset':return createPhotoSettings();default:return s;}
}
export function shotPose(shot,elapsed,heading,indoors=false){
 const p=CINEMA_SHOTS[shot]||CINEMA_SHOTS.orbit,t=Number.isFinite(elapsed)?elapsed:0;
 return {yaw:heading+(shot==='follow'?.18:shot==='low'?.85:Math.sin(t*.32)*.7+.6),distance:indoors?3.25:p.distance,pitch:p.pitch,fov:p.fov};
}
export function directionAngles(dir){return {yaw:Math.atan2(-dir.x,-dir.z),pitch:Math.asin(clamp(-dir.y,-1,1))};}
export function lensFov(mode,shot,settings){return mode==='cinematic'?(CINEMA_SHOTS[shot]||CINEMA_SHOTS.orbit).fov:mode==='photo'?PHOTO_LENSES[settings.lens]:mode==='first'||mode==='cockpit'?72:61;}
export function stepLens(current,target,dt){return Math.abs(current-target)<.015?target:current+(target-current)*smoothFactor(dt,8);}
export function freeMove(x,z,vertical,yaw,speed,dt){const norm=Math.max(1,Math.hypot(x,z,vertical)),s=speed*dt/norm;return {x:(Math.sin(yaw)*z+Math.cos(yaw)*x)*s,y:vertical*s,z:(Math.cos(yaw)*z-Math.sin(yaw)*x)*s};}
