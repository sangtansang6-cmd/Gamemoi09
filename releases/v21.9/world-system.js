export const WEATHER_MODES=['clear','cloudy','rain','fog'];
export const DAY_PHASES=[
  {id:'night',from:0,to:300,label:'Đêm'},
  {id:'dawn',from:300,to:450,label:'Bình minh'},
  {id:'morning',from:450,to:690,label:'Buổi sáng'},
  {id:'noon',from:690,to:900,label:'Buổi trưa'},
  {id:'sunset',from:900,to:1110,label:'Hoàng hôn'},
  {id:'night',from:1110,to:1440,label:'Đêm'},
];

export function createLiveWorld({minutes=470,weather='clear',timeScale=.55}={}) {
  return {minutes:Number.isFinite(minutes)?minutes:470,weather:WEATHER_MODES.includes(weather)?weather:'clear',timeScale,elapsed:0};
}
export function updateLiveWorld(world,dt) {
  if(!Number.isFinite(dt)||dt<=0) return world;
  world.elapsed+=dt;
  world.minutes=(world.minutes+dt*world.timeScale)%1440;
  return world;
}
export function phaseAt(minutes) {
  const value=((minutes%1440)+1440)%1440;
  return DAY_PHASES.find(phase=>value>=phase.from&&value<phase.to)??DAY_PHASES[0];
}
export function formatClock(minutes) {
  const value=Math.floor(((minutes%1440)+1440)%1440);
  return `${String(Math.floor(value/60)).padStart(2,'0')}:${String(value%60).padStart(2,'0')}`;
}
export function nextWeather(weather) {
  return WEATHER_MODES[(WEATHER_MODES.indexOf(weather)+1)%WEATHER_MODES.length];
}
export function weatherLabel(weather) {
  return {clear:'Trời quang',cloudy:'Nhiều mây',rain:'Mưa',fog:'Sương mù'}[weather]??'Trời quang';
}
export function worldLighting(world) {
  const angle=(world.minutes/1440)*Math.PI*2-Math.PI/2;
  const daylight=Math.max(0,Math.sin(angle));
  const dusk=Math.max(0,1-Math.abs(world.minutes-1080)/150);
  const weatherLight={clear:1,cloudy:.72,rain:.52,fog:.66}[world.weather]??1;
  return {
    daylight, dusk,
    sunIntensity:(.12+daylight*2.9)*weatherLight,
    ambientIntensity:(.28+daylight*1.05)*Math.max(.7,weatherLight),
    fogDensity:{clear:.0048,cloudy:.0062,rain:.009,fog:.018}[world.weather],
    rain:world.weather==='rain'?1:0,
    wet:world.weather==='rain'?1:0,
  };
}

// V19.0: every transactional save captures the current simulation clock.
export function snapshotWorldSettings(settings,world){
 if(!settings||!world)return false;
 if(Number.isFinite(world.minutes))settings.worldMinutes=((world.minutes%1440)+1440)%1440;
 if(WEATHER_MODES.includes(world.weather))settings.weather=world.weather;
 return true;
}
