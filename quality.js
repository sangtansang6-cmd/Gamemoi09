// Four manual presets and automatic adaptation. Legacy save names still accepted.
export const QUALITY_MODES=['auto','low','medium','high','ultra'];
export const QUALITY_LEVELS={
 low:{label:'LOW',maxPixelRatio:.85,pixels:500000,npcDensity:.55,shadows:false,rain:180,shadowSize:512},
 medium:{label:'MEDIUM',maxPixelRatio:1.35,pixels:1100000,npcDensity:.75,shadows:true,rain:350,shadowSize:512},
 high:{label:'HIGH',maxPixelRatio:1.8,pixels:1800000,npcDensity:1,shadows:true,rain:500,shadowSize:1024},
 ultra:{label:'ULTRA',maxPixelRatio:2,pixels:2600000,npcDensity:1,shadows:true,rain:700,shadowSize:1024}
};
export const SLOW_FPS=26,FAST_FPS=57,SLOW_SECONDS=3,FAST_SECONDS=10;
export function normalizeMode(mode){return mode==='potato'?'low':mode==='cinematic'?'ultra':QUALITY_MODES.includes(mode)?mode:'auto';}
export function createQuality(mode='auto',mobile=false){mode=normalizeMode(mode);return {mode,level:mode==='auto'?(mobile?'low':'medium'):mode,mobile,scale:1,slow:0,fast:0,recommended:mobile?'low':'medium'};}
const levels=QUALITY_MODES.slice(1);
export function sampleFps(state,fps,limit=0){
 if(!Number.isFinite(fps)||fps<=0)return false;
 const slow=limit?Math.min(state.mobile?26:45,limit*.85):state.mobile?26:45,fast=limit?Math.min(state.mobile?34:57,limit*.96):state.mobile?34:57;
 if(state.mobile&&state.mode==='auto'&&fps<12){state.emergency=(state.emergency||0)+1;if(state.emergency>=2&&(state.level!=='low'||state.scale>.45)){state.level='low';state.scale=.45;state.slow=state.fast=0;return true;}}else state.emergency=0;
 if(fps<slow){state.slow++;state.fast=0;}else if(fps>=fast){state.fast++;state.slow=0;}else{state.slow=state.fast=0;}
 const idx=levels.indexOf(state.level);
 if(state.slow>=SLOW_SECONDS){state.slow=0;state.recommended=levels[Math.max(0,idx-1)];if(state.mode!=='auto')return false;if(state.scale>.71){state.scale=Math.max(.7,Math.round((state.scale-.1)*100)/100);return true;}if(idx>0){state.level=levels[idx-1];state.scale=.9;return true;}}
 if(state.fast>=FAST_SECONDS){state.fast=0;state.recommended=levels[Math.min(state.mobile?2:3,idx+1)];if(state.mode!=='auto')return false;if(state.scale<1){state.scale=Math.min(1,Math.round((state.scale+.05)*100)/100);return true;}if(idx<(state.mobile?2:3)){state.level=levels[idx+1];state.scale=.9;return true;}}
 return false;
}
export function pixelRatioFor(state,dpr,width,height){const q=QUALITY_LEVELS[normalizeMode(state.level)]||QUALITY_LEVELS.medium;return Math.min(dpr,q.maxPixelRatio,Math.sqrt(q.pixels*(state.mobile?.72:1)/Math.max(1,width*height)))*(state.scale??1);}
export function nextMode(mode){return QUALITY_MODES[(QUALITY_MODES.indexOf(normalizeMode(mode))+1)%QUALITY_MODES.length];}
// Render cadence is independent from the simulation callback cadence.
export const FRAME_LIMITS=['auto','30','60','unlimited'];
export const normalizeFrameLimit=value=>FRAME_LIMITS.includes(value)?value:'auto';
export function frameLimit(value,mobile){const mode=normalizeFrameLimit(value);return mode==='auto'?(mobile?30:0):mode==='unlimited'?0:Number(mode);}
export function nextFrameLimit(value){return FRAME_LIMITS[(FRAME_LIMITS.indexOf(normalizeFrameLimit(value))+1)%FRAME_LIMITS.length];}
// Return the next phase anchor, or null when this callback should not render.
// Carry fractional timing forward, but never issue catch-up renders in a burst.
export function renderDeadline(time,anchor,limit){if(!Number.isFinite(time))return null;if(!limit||!Number.isFinite(anchor)||time<anchor)return time;const interval=1000/limit,elapsed=time-anchor;if(elapsed+.5<interval)return null;return elapsed>=interval*2?time:anchor+interval;}

// Static AB orbit preview has its own resolution budget; no second WebGL context.
export function abPreviewRatio(dpr,w,h,mobile=false){return Math.min(Math.max(.5,dpr),2.25,Math.sqrt((mobile?1500000:3000000)/Math.max(1,w*h)));}
