import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../audio-engine.js',import.meta.url),'utf8');
const {abAudioFrame,exhaustState}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const base={frequency:42,cutoff:1500,gain:.14,bass:.25,air:.06};
let count=0;
function check(v,msg){assert(v,msg);count++}
for(const driving of [true,false])for(const throttle of [0,.5,1])for(const speed of [-30,0,15,30]){
 const v=abAudioFrame(base,{time:1,driving,throttle,speed,maxSpeed:30});
 check(Object.values(v).filter(x=>typeof x==='number').every(Number.isFinite),'finite');
 check(v.gain>=0&&v.gain<=.17&&v.bass<=.29&&v.air<=.075,'bounded');
 if(!driving)check(v.gain===0&&v.bass===0&&v.air===0,'silent');
}
const v=abAudioFrame(base,{time:1,driving:true,throttle:0});
const a=abAudioFrame(base,{time:1.03,driving:true,throttle:1},v.state);
const b=abAudioFrame(base,{time:1.06,driving:true,throttle:1},a.state);
const c=abAudioFrame(base,{time:1.09,driving:true,throttle:0},b.state);
check(a.state.load>0&&a.state.load<1&&b.state.load>a.state.load,'attack');
check(c.state.load>0&&c.state.load<b.state.load,'release');
check(abAudioFrame(base,{time:0,driving:true,throttle:.2},b.state).state.load===.2,'clock reset');
for(const speed of [0,4,12,30]){const base=exhaustState('ab',{speed,maxSpeed:30,throttle:.6,driving:true});const mix={...base,...abAudioFrame(base,{time:1,driving:true,speed,maxSpeed:30,throttle:.6})};assert.equal(mix.rpm,base.rpm);assert.equal(mix.cvt,true);}
console.log(count+' envelope assertions passed; telemetry retained at four speeds');
