export function engineFrequency(speed,maxSpeed) {
  const ratio=Math.min(1,Math.abs(speed)/Math.max(1,maxSpeed));
  return 48+ratio*128;
}
// Original fictional sound designs, not recordings or technical specifications of actual vehicles.
// [idle, redline, pulse order, gear count (0=CVT), tone, low resonance, air noise, filter]
const VOICES={
 amg:[780,6700,3.6,7,[1,.71,.34,.23,.12,.08],.31,.052,1120],
 m4:[850,7300,3,6,[1,.48,.42,.25,.16,.08],.23,.060,1650],
 gt3:[1000,8900,3,7,[1,.40,.55,.26,.19,.09],.15,.049,2600],
 r8:[900,8500,4.6,7,[1,.43,.47,.21,.15,.08],.20,.058,2220],
 comet:[800,5900,2,5,[1,.50,.30,.16,.12,.07],.16,.035,790],
 suv:[740,4800,1.7,5,[1,.42,.17,.28,.08,.04],.29,.042,560],
 sport:[900,6900,3,6,[1,.43,.35,.20,.12,.08],.19,.055,1250],
 ab:[1500,8300,.5,0,[1,.64,.43,.25,.19,.12,.075,.04],.29,.041,1150],
 wave:[1300,7600,.5,4,[1,.76,.51,.32,.21,.13,.08,.045],.21,.045,1520],
 vision:[1550,7200,.5,0,[1,.49,.23,.12,.065,.035],.14,.026,900],
 exciter:[1350,8800,.5,5,[1,.81,.63,.42,.25,.12],.19,.06,1750],
 winner:[1400,8500,.5,6,[1,.75,.51,.39,.24,.13],.22,.05,1550],
 sh:[1450,7700,.5,0,[1,.60,.31,.20,.11,.05],.17,.04,950],
 vario:[1500,8200,.5,0,[1,.77,.48,.30,.15,.08],.20,.06,1450],
 aquila:[950,8400,4.2,6,[1,.34,.52,.21,.25,.10,.08,.04],.17,.055,2400],
 rosso:[1000,8900,4.7,7,[1,.29,.52,.18,.20,.12,.07,.05],.11,.05,2850],
 spectral:[820,7400,3.4,6,[1,.66,.33,.43,.17,.11],.20,.055,1500],
 bugatti:[780,6700,3.5,7,[1,.70,.26,.38,.22,.11,.06],.31,.07,1180]
};
// Per-voice resonant colour and irregular pulse texture; authored synthetic sounds.
const COLORS={amg:[3.4,.44,.16],m4:[4.7,.33,.09],gt3:[6.6,.38,.05],r8:[5.8,.41,.08],exciter:[6.4,.45,.17],winner:[6,.39,.14],sh:[3.8,.22,.08],vario:[5.1,.36,.14],comet:[3.2,.22,.09],suv:[2.1,.32,.12],sport:[4.8,.35,.07],ab:[5.4,.42,.20],wave:[5.8,.38,.16],vision:[3.3,.18,.05],aquila:[5.7,.46,.08],rosso:[7.2,.55,.06],spectral:[4.4,.38,.14],bugatti:[2.8,.48,.16]};
export const VEHICLE_VOICE_IDS=Object.freeze(Object.keys(VOICES));
export function vehicleVoiceId(model,index=0){return model?.kind||model?.supercar||['comet','suv','sport'][index]||'comet';}
const clamp01=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
export function exhaustState(id,{speed=0,maxSpeed=20,throttle=0,driving=true}={}){
 const [idle,redline,order,gears,harmonics,bass,air,cutoff]=VOICES[id]||VOICES.comet;
 const ratio=clamp01(Math.abs(speed)/Math.max(1,maxSpeed)),load=clamp01(throttle);
 // Artistic drivetrain response: CVT rises smoothly; geared vehicles drop revs at shift boundaries.
 let gear=0,rev;
 if(gears){const progress=Math.pow(ratio,.80)*gears;gear=Math.min(gears-1,Math.floor(progress));const fraction=Math.min(1,progress-gear);rev=gear===0?fraction*.82:.45+fraction*.47;}
 else rev=.82*Math.pow(ratio,.70);
 rev=clamp01(rev*(.89+.11*load)+load*.19*(1-ratio));
 const rpm=idle+(redline-idle)*rev,frequency=Math.max(18,rpm/60*order);
 return {rpm,frequency,gear:gear+1,cvt:gears===0,revRatio:clamp01(rpm/redline),cutoff:cutoff*(.42+1.35*rev+.85*load),gain:driving?(.057+.084*load+.022*ratio):0,bass:driving?bass*(.44+.56*load):0,air:driving?air*(.18+.82*load):0,harmonics};
}
// V14: game-only AB sound envelope; telemetry RPM stays unchanged.
export function abAudioFrame(base, input={}, previous=null) {
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,Number.isFinite(x)?x:min));
  const time=Number.isFinite(input.time)?input.time:0,active=Boolean(input.driving);
  const valid=previous&&Number.isFinite(previous.time)&&time>=previous.time&&time-previous.time<=.5&&previous.active===active;
  const dt=valid?clamp(time-previous.time,0,.1):0;
  const target=active?clamp(input.throttle,0,1):0;
  const old=valid?clamp(previous.load,0,1):0;
  const load=valid?old+(target-old)*(1-Math.exp(-dt/(target>old?.085:.22))):target;
  const ratio=clamp(Math.abs(Number.isFinite(input.speed)?input.speed:0)/Math.max(1,Number.isFinite(input.maxSpeed)?input.maxSpeed:20),0,1);
  const coasting=active?(1-load)*ratio:0;
  const idle=active?(1-ratio)*(1-load):0;
  const flutter=1+idle*(.012*Math.sin(time*13)+.006*Math.sin(time*29));
  const state={time,load,active};
  return {state,frequency:Math.max(18,base.frequency*flutter),cutoff:clamp(base.cutoff*(.72+.39*load+.09*coasting),180,4400),gain:active?clamp(base.gain*(.98+.10*load+.08*coasting),0,.18):0,bass:active?clamp(base.bass*(1.05+.10*idle),0,.32):0,air:active?clamp(base.air*(.55+.32*load+.15*coasting),0,.065):0,attack:load>.15?.075:.14,release:coasting>.15?.22:.26};
}
// Independent fictional game mix for Wave and Vision. No AB sample reuse.
export function streetBikeAudioFrame(id,base,input={},previous=null){
 const wave=id==='wave',active=Boolean(input.driving),time=Number.isFinite(input.time)?input.time:0;
 const target=active?clamp01(input.throttle):0;
 const valid=previous?.id===id&&previous.active===active&&time>=previous.time&&time-previous.time<=.5;
 const old=valid?clamp01(previous.load):target,dt=valid?Math.min(.1,time-previous.time):0;
 const load=valid?old+(target-old)*(1-Math.exp(-dt/(target>old?(wave?.07:.13):(wave?.18:.28)))):target;
 const flutter=1+(1-load)*(wave?.012:.004)*Math.sin(time*(wave?16:11));
 return {state:{id,time,active,load},frequency:Math.max(18,base.frequency*flutter),cutoff:Math.max(180,Math.min(4200,base.cutoff*(wave?.82+.27*load:.83+.17*load))),gain:active?Math.min(.16,base.gain*(wave?.92: .78)):0,bass:active?Math.min(.28,base.bass):0,air:active?Math.min(.06,base.air*.75):0,attack:wave?.075:.14,release:wave?.18:.28};
}
export function exhaustWave(id){
 const h=(VOICES[id]||VOICES.comet)[4], [formant,texture,irregular]=COLORS[id]||COLORS.comet;
 const real=new Float32Array(25),imag=new Float32Array(25);
 for(let n=1;n<25;n++){
  const base=h[n-1]??h.at(-1)*Math.exp(-(n-h.length)*.23);
  const resonance=texture*Math.exp(-(((n-formant)/2.1)**2))/Math.sqrt(n);
  const amp=(base+resonance)*(1+irregular*Math.cos(n*2.37));
  const phase=.31*n+irregular*Math.sin(n*1.8);real[n]=amp*Math.sin(phase);imag[n]=amp*Math.cos(phase);
 }return {real,imag};
}
// Fictional, volume-limited arcade exhaust audio effect. No physical combustion simulation.
export function makeBackfireSample(sampleRate,variant=0){
 // Original stylized game sound: soft low thump, textured crackle, fading tail.
 // No recording or physical exhaust model. Amplitude is bounded.
 if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('Invalid audio sample rate');
 const v=((Math.trunc(Number.isFinite(variant)?variant:0)%6)+6)%6,duration=[.16,.21,.13,.19,.25,.15][v],n=Math.ceil(sampleRate*duration),out=new Float32Array(n);
 let seed=(0x6145d+v*3871)>>>0,low=0,mid=0,peak=0;
 for(let i=0;i<n;i++){
  const t=i/sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;
  low+=.065*(noise-low);mid+=.22*(noise-mid);
  const attack=Math.min(1,t/.005),fade=Math.max(0,Math.min(1,(n-1-i)/(sampleRate*.035)));
  const texture=(noise-mid)*Math.exp(-t*(95+v*8))*.24;
  const body=Math.sin(2*Math.PI*(84+v*9)*t)*Math.exp(-t*(25+v%3*5))*.70;
  const grit=(mid-low)*Math.exp(-t*36)*.48;
  const tail=(low*.35+.12*Math.sin(2*Math.PI*61*t))*Math.exp(-t*17);
  out[i]=Math.tanh((texture+body+grit+tail)*1.12)*attack*fade;peak=Math.max(peak,Math.abs(out[i]));
 }
 if(peak>0){const gain=Math.min(1,.76/peak);for(let i=0;i<n;i++)out[i]*=gain;}
 return out;
}
export function createBackfireSequencer(random=Math.random){
 let armedSince=null,armed=false,pending=[],nextAllowed=0,lastTime=-Infinity;
 function reset(){armedSince=null;armed=false;pending=[];nextAllowed=0;lastTime=-Infinity;}
 function update({time,vehicleId,driving,throttle=0,speed=0,maxSpeed=20,enabled=true}){
  if(!enabled||!driving||vehicleId!=='ab'||!Number.isFinite(time)){reset();return null;}
  if(time<lastTime){reset();}lastTime=time;
  const ratio=clamp01(Math.abs(speed)/Math.max(1,maxSpeed));
  if(throttle>.65){pending=[];if(ratio>.25){if(armedSince===null)armedSince=time;if(time-armedSince>=.22)armed=true;}else{armedSince=null;armed=false;}return null;}
  if(throttle>.15){pending=[];return null;}
  if(armed&&ratio>.21&&time>=nextAllowed){
   const count=3+Math.floor(clamp01(random())*3.999);let offset=.015;pending=[];
   for(let i=0;i<count;i++){pending.push({at:time+offset,variant:Math.floor(clamp01(random())*5.999),gain:(.68+.24*clamp01(random()))*(1-i*.065)});offset+=.085+.075*clamp01(random())+(i===1?.045:0);}
   nextAllowed=time+1.05;
  }
  armed=false;armedSince=null;
  if(ratio<.12){pending=[];return null;}
  while(pending.length&&time-pending[0].at>.12)pending.shift();
  return pending.length&&pending[0].at<=time?pending.shift():null;
 }
 return {update,reset};
}
export function ambienceFor(weather) {
  return {rain:{rain:.8,wind:.28},fog:{rain:0,wind:.18},cloudy:{rain:0,wind:.22},clear:{rain:0,wind:.08}}[weather]??{rain:0,wind:.08};
}
export function engineEvent(previous,next){if(!next||!previous||previous.id!==next.id)return null;if(!previous.running&&next.running)return 'start';if(previous.running&&!next.running)return 'stop';if(next.running&&!next.cvt&&previous.gear!==next.gear)return 'shift';return null;}
// V14.2: audio samples stored locally, separate from game saves.
export const AB_AUDIO_SLOTS=Object.freeze(['idle','start','stop','backfire-1','backfire-2','backfire-3']);
export const AB_AUDIO_MAX_BYTES=4*1024*1024;
export function validABAudioSlot(name){return AB_AUDIO_SLOTS.includes(name);}
function abAudioDB(){
 return new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB)return reject(Error('IndexedDB unavailable'));
  const request=globalThis.indexedDB.open('tq-city-ab-audio',1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('samples'))request.result.createObjectStore('samples');};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error('Audio database blocked'));
 });
}
async function abAudioTransaction(mode,action){
 const db=await abAudioDB();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('samples',mode);
  let req;try{req=action(tx.objectStore('samples'));}catch(e){reject(e);return;}
  tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error||req.error);tx.onabort=()=>reject(tx.error||Error('Audio storage aborted'));
 });}finally{db.close();}
}
export async function readABAudio(name){if(!validABAudioSlot(name))throw Error('Invalid audio slot');return abAudioTransaction('readonly',store=>store.get(name));}
export async function saveABAudio(name,bytes,meta={}){
 if(!validABAudioSlot(name)||!(bytes instanceof ArrayBuffer)||bytes.byteLength<1||bytes.byteLength>AB_AUDIO_MAX_BYTES)throw Error('Invalid audio file');
 return abAudioTransaction('readwrite',store=>store.put({bytes,filename:String(meta.filename||'audio').slice(0,150),credit:String(meta.credit||'').slice(0,300),duration:Number(meta.duration)||0},name));
}
// Save three user-reviewed field recording clips together, or none.
export async function saveABBackfirePack(clips,credit){
 if(!Array.isArray(clips)||clips.length!==3||!String(credit||'').trim()||clips.some(c=>!(c.bytes instanceof ArrayBuffer)||c.bytes.byteLength<44||c.bytes.byteLength>AB_AUDIO_MAX_BYTES||!Number.isFinite(c.duration)||c.duration<.04||c.duration>1))throw Error('Bộ ba mẫu không hợp lệ');
 return abAudioTransaction('readwrite',store=>{let req;for(let i=0;i<3;i++){const c=clips[i];req=store.put({bytes:c.bytes,filename:'recorded-backfire-'+(i+1)+'.wav',credit:String(credit).slice(0,300),duration:c.duration},'backfire-'+(i+1));}return req;});
}
export async function removeABAudio(name){if(!validABAudioSlot(name))throw Error('Invalid audio slot');return abAudioTransaction('readwrite',store=>store.delete(name));}

export function createAudioEngine() {
  let context=null,master=null,engine=null,engineGain=null,engineFilter=null,engineBass=null,bassGain=null,airGain=null,voiceId=null,voiceWaves=new Map(),rainGain=null,windGain=null,nextDrum=0,beat=0,trafficBus=null,riverBus=null,drumBus=null,nextStep=0,muted=false;
  const backfire=createBackfireSequencer(),popBuffers=new Map(),activePops=new Set();
  let remoteEngine=null,remoteFilter=null,remoteBus=null,lastDrive=null,abAudioMemory=null,streetAudioMemory=null;
  const activeTransients=new Set();
  // V14.1: optional local, licensed field recordings; never fetch third-party URLs.
  let recordedPackPromise=null,recordedLoop=null,recordedLoopGain=null;
  const recordedBuffers=new Map();
  const recordedNames=AB_AUDIO_SLOTS;
  let onlineBackfirePromise=null,onlineBackfireState='built-in-v196';
  async function loadOnlineBackfire(){
    if(onlineBackfirePromise)return onlineBackfirePromise;
    onlineBackfirePromise=(async()=>{
      await loadRecordedPack();
      const names=['backfire-1','backfire-2','backfire-3'];
      if(names.every(n=>recordedBuffers.has(n))){onlineBackfireState='local-or-bundled';return;}
      onlineBackfireState='loading';
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
      try{
        const response=await fetch('https://sfxfree.com/audio/fs-705363?v=16.938500',{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
        if(!response.ok)throw Error('Recording unavailable');
        const bytes=await response.arrayBuffer();
        if(!bytes.byteLength||bytes.byteLength>AB_AUDIO_MAX_BYTES)throw Error('Recording size invalid');
        const original=await context.decodeAudioData(bytes);
        if(!Number.isFinite(original.duration)||original.duration<.45||original.duration>30)throw Error('Recording duration invalid');
        const {backfireCandidates,encodeBackfireClip}=await import('./ab-backfire-clip.js');
        const channels=Array.from({length:original.numberOfChannels},(_,i)=>original.getChannelData(i));
        const starts=backfireCandidates(channels,original.sampleRate);
        const decoded=await Promise.all(starts.map(start=>context.decodeAudioData(encodeBackfireClip(channels,original.sampleRate,start).bytes)));
        for(let i=0;i<names.length;i++)if(!recordedBuffers.has(names[i]))recordedBuffers.set(names[i],decoded[i]);
        onlineBackfireState='recorded-candidates';
      }catch(e){onlineBackfireState='unavailable';console.info('Bản thu online không khả dụng; dùng âm thanh hiện có.',e.message);}
      finally{clearTimeout(timer);}
    })();
    return onlineBackfirePromise;
  }
  function loadRecordedPack(){
    if(recordedPackPromise)return recordedPackPromise;
    recordedPackPromise=Promise.allSettled(recordedNames.map(async name=>{
      const local=await readABAudio(name).catch(()=>null);
      if(local?.bytes instanceof ArrayBuffer&&local.bytes.byteLength<=AB_AUDIO_MAX_BYTES){
        try{const decoded=await context.decodeAudioData(local.bytes.slice(0));if(decoded.duration>.04&&decoded.duration<=30){recordedBuffers.set(name,decoded);return;}}catch{}
      }
      const response=await fetch(new URL('./assets/audio/ab160/'+name+'.mp3',import.meta.url));
      if(!response.ok)throw Error('sample unavailable');
      const bytes=await response.arrayBuffer();
      if(bytes.byteLength>AB_AUDIO_MAX_BYTES)throw Error('sample too large');
      const buffer=await context.decodeAudioData(bytes);
      if(buffer.duration>.04&&buffer.duration<=30)recordedBuffers.set(name,buffer);
    })).then(()=>{if(['backfire-1','backfire-2','backfire-3'].some(n=>recordedBuffers.has(n)))onlineBackfireState='local-or-bundled';return recordedBuffers.size;});
    return recordedPackPromise;
  }
  function stopRecordedLoop(){
    if(!recordedLoop)return;
    try{recordedLoop.stop();}catch{}
    recordedLoop.disconnect();recordedLoopGain.disconnect();
    recordedLoop=null;recordedLoopGain=null;
  }
  function syncRecordedLoop(active,voice,t){
    // One stable idle loop, pitched by the existing virtual engine state.
    if(!active||muted||!recordedBuffers.has('idle')){stopRecordedLoop();return false;}
    if(!recordedLoop){
      recordedLoop=context.createBufferSource();recordedLoop.buffer=recordedBuffers.get('idle');recordedLoop.loop=true;
      recordedLoopGain=context.createGain();recordedLoopGain.gain.value=0;
      recordedLoop.connect(recordedLoopGain).connect(master);recordedLoop.start(t);
    }
    recordedLoop.playbackRate.setTargetAtTime(Math.max(.85,Math.min(2.3,voice.rpm/1500)),t,.12);
    recordedLoopGain.gain.setTargetAtTime(Math.min(.16,voice.gain*.85),t,.12);return true;
  }
  function playRecordedTransient(name,t){
    const buffer=recordedBuffers.get(name);if(!buffer)return false;
    const source=context.createBufferSource(),gain=context.createGain();
    source.buffer=buffer;gain.gain.value=.12;source.connect(gain).connect(master);
    activeTransients.add(source);source.onended=()=>{activeTransients.delete(source);source.disconnect();gain.disconnect();};
    source.start(t);return true;
  }
  function stopTransients(){for(const o of activeTransients){try{o.stop(context.currentTime);}catch{}}activeTransients.clear();}
  function engineTransient(kind,frequency,t,id){
    if(id==='ab'&&playRecordedTransient(kind,t))return;
    const osc=context.createOscillator(),gain=context.createGain();const duration=id==='ab'?(kind==='start'?.48:kind==='stop'?.30:.12):(kind==='start'?.38:kind==='stop'?.26:.12);
    osc.type=kind==='shift'||id==='ab'?'triangle':'sawtooth';osc.frequency.setValueAtTime(Math.max(22,frequency*(kind==='start'?.45:1)),t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(18,frequency*(kind==='start'?1.15:kind==='stop'?.25:.65)),t+duration);
    gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(kind==='shift'?.025:.055,t+.025);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(gain).connect(master);activeTransients.add(osc);osc.onended=()=>{activeTransients.delete(osc);osc.disconnect();gain.disconnect();};osc.start(t);osc.stop(t+duration+.01);
  }
  function stopPops(){for(const source of activePops){try{source.stop(context.currentTime);}catch{}}activePops.clear();backfire.reset();}
  function playPop(event){
    const samples=['backfire-1','backfire-2','backfire-3'].map(n=>recordedBuffers.get(n)).filter(Boolean);
    if(!samples.length&&!popBuffers.has(event.variant)){const sample=makeBackfireSample(context.sampleRate,event.variant),buffer=context.createBuffer(1,sample.length,context.sampleRate);buffer.getChannelData(0).set(sample);popBuffers.set(event.variant,buffer);}
    const source=context.createBufferSource(),gain=context.createGain();
    source.buffer=samples.length?samples[Math.abs(Math.trunc(event.variant||0))%samples.length]:popBuffers.get(event.variant);
    gain.gain.value=Math.min(.30,Math.max(0,event.gain*(samples.length?.30:.34)));
    source.connect(gain).connect(master);activePops.add(source);
    source.onended=()=>{activePops.delete(source);source.disconnect();gain.disconnect();};source.start(context.currentTime);
  }
  function noise(gain,filterFrequency) {
    const length=context.sampleRate*2,buffer=context.createBuffer(1,length,context.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++) data[i]=Math.random()*2-1;
    const source=context.createBufferSource();source.buffer=buffer;source.loop=true;
    const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=filterFrequency;
    source.connect(filter).connect(gain);source.start();return source;
  }
  function spatialBus(){const gain=context.createGain();gain.gain.value=0;const pan=typeof context.createStereoPanner==='function'?context.createStereoPanner():null;if(pan)gain.connect(pan).connect(master);else gain.connect(master);return {gain,pan};}
  function mix(bus,gain,pan,t){bus.gain.gain.setTargetAtTime(gain,t,.2);if(bus.pan)bus.pan.pan.setTargetAtTime(pan,t,.15);}
  function footstep(t,fast){const length=Math.ceil(context.sampleRate*.095),buffer=context.createBuffer(1,length,context.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/length*6);const source=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=fast?760:480;g.gain.value=fast?.14:.09;source.connect(filter).connect(g).connect(master);source.start(t);source.onended=()=>{source.disconnect();filter.disconnect();g.disconnect();};}
  async function unlock() {
    if(!globalThis.AudioContext&&!globalThis.webkitAudioContext) return false;
    if(!context) {
      const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;context=new Audio();
      master=context.createGain();master.gain.value=.36;if(typeof context.createDynamicsCompressor==='function'){const limiter=context.createDynamicsCompressor();limiter.threshold.value=-9;limiter.knee.value=12;limiter.ratio.value=4;limiter.attack.value=.008;limiter.release.value=.18;master.connect(limiter).connect(context.destination);}else master.connect(context.destination);
      engineGain=context.createGain();engineGain.gain.value=0;engineGain.connect(master);
      engine=context.createOscillator();engine.type='sawtooth';engine.frequency.value=48;
      engineFilter=context.createBiquadFilter();engineFilter.type='lowpass';engineFilter.frequency.value=520;engineFilter.Q.value=.65;
      engine.connect(engineFilter).connect(engineGain);engine.start();
      engineBass=context.createOscillator();engineBass.type='sine';engineBass.frequency.value=28;bassGain=context.createGain();bassGain.gain.value=0;engineBass.connect(bassGain).connect(engineFilter);engineBass.start();
      airGain=context.createGain();airGain.gain.value=0;airGain.connect(engineFilter);noise(airGain,1450);
      rainGain=context.createGain();rainGain.gain.value=0;rainGain.connect(master);noise(rainGain,1900);
      windGain=context.createGain();windGain.gain.value=0;windGain.connect(master);noise(windGain,420);
      trafficBus=spatialBus();noise(trafficBus.gain,270);
      remoteBus=spatialBus();remoteEngine=context.createOscillator();remoteEngine.type='triangle';remoteEngine.frequency.value=55;remoteFilter=context.createBiquadFilter();remoteFilter.type='lowpass';remoteFilter.frequency.value=420;remoteEngine.connect(remoteFilter).connect(remoteBus.gain);remoteEngine.start();riverBus=spatialBus();noise(riverBus.gain,930);drumBus=spatialBus();
    }
    if(context.state==='suspended') await context.resume();
    if(context.state==='running')loadRecordedPack();
    return context.state==='running';
  }
  function update({speed=0,maxSpeed=20,driving=false,vehicleId='comet',throttle=0,weather='clear',festival=0,festivalPan=0,traffic=0,trafficPan=0,trafficSpeed=0,river=0,riverPan=0,walking=false,running=false,indoors=false,backfireEvent=undefined}={}) {
    if(!context) return;
    const t=context.currentTime,ambience=ambienceFor(weather);
    if(vehicleId!==voiceId){voiceId=vehicleId;if(!voiceWaves.has(vehicleId)){const wave=exhaustWave(vehicleId);voiceWaves.set(vehicleId,context.createPeriodicWave(wave.real,wave.imag));}engine.setPeriodicWave(voiceWaves.get(vehicleId));}
    const popEnabled=!muted&&context.state==='running'&&driving&&vehicleId==='ab';
    // Use the new built-in pack or explicitly imported/bundled samples; avoid unsolicited third-party downloads.
    if(!popEnabled)stopPops();
    const pop=backfireEvent===undefined?backfire.update({time:t,vehicleId,driving,throttle,speed,maxSpeed,enabled:popEnabled}):backfireEvent;if(popEnabled&&pop)playPop(pop);
    const base=exhaustState(vehicleId,{speed,maxSpeed,throttle,driving});
    let voice=base;if(vehicleId==='ab'){const frame=abAudioFrame(base,{time:t,speed,maxSpeed,throttle,driving},abAudioMemory);abAudioMemory=frame.state;voice={...base,...frame};}else abAudioMemory=null;
    if(vehicleId==='wave'||vehicleId==='vision'){const frame=streetBikeAudioFrame(vehicleId,base,{time:t,throttle,driving},streetAudioMemory);streetAudioMemory=frame.state;voice={...base,...frame};}else streetAudioMemory=null;
    const current={id:vehicleId,running:driving,gear:voice.gear,cvt:voice.cvt};
    if(!muted&&context.state==='running'){const event=lastDrive?.id===vehicleId?engineEvent(lastDrive,current):vehicleId==='ab'&&driving?'start':null;if(event)engineTransient(event,voice.frequency,t,vehicleId);}
    lastDrive=current;
    const remoteRatio=clamp01(Math.abs(trafficSpeed)/9);remoteEngine.frequency.setTargetAtTime(44+remoteRatio*65,t,.18);remoteFilter.frequency.setTargetAtTime(280+remoteRatio*350,t,.2);mix(remoteBus,clamp01(traffic)*(.025+.035*remoteRatio),trafficPan,t);
    engine.frequency.setTargetAtTime(voice.frequency,t,['ab','wave','vision'].includes(vehicleId)?(throttle>.15?voice.attack:voice.release):(throttle>.15?.085:.23));
    engineBass.frequency.setTargetAtTime(Math.max(12,voice.frequency*.5),t,['ab','wave','vision'].includes(vehicleId)?(throttle>.15?voice.attack+.025:voice.release):(throttle>.15?.11:.24));
    engineFilter.frequency.setTargetAtTime(voice.cutoff,t,.12);
    const realLoop=syncRecordedLoop(vehicleId==='ab'&&driving,voice,t);
    engineGain.gain.setTargetAtTime(voice.gain*(realLoop?.22:1),t,.10);bassGain.gain.setTargetAtTime(voice.bass*(realLoop?.25:1),t,.13);airGain.gain.setTargetAtTime(voice.air*(realLoop?.25:1),t,.16);
    rainGain.gain.setTargetAtTime(ambience.rain*.16*(indoors?.16:1),t,.5);
    windGain.gain.setTargetAtTime(ambience.wind*.12*(indoors?.12:1),t,.6);
    mix(trafficBus,traffic*.22,trafficPan,t);mix(riverBus,river*.16,riverPan,t);mix(drumBus,1,festivalPan,t);
    if(walking&&!muted&&context.state==='running'&&t>=nextStep){footstep(t,running);nextStep=t+(running?.29:.48);}
    // Original synthesized drum pattern; scheduled only while audible and audio is unlocked.
    if(!muted&&festival>.04&&context.state==='running'&&t>=nextDrum){const accents=[1,.48,.75,.45,1,.68,.52,.78],accent=accents[beat++%accents.length];const osc=context.createOscillator(),g=context.createGain();osc.type='sine';osc.frequency.setValueAtTime(155+accent*35,t);osc.frequency.exponentialRampToValueAtTime(52,t+.15);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.24*festival*accent,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+.22);osc.connect(g).connect(drumBus.gain);osc.start(t);osc.stop(t+.24);osc.onended=()=>{osc.disconnect();g.disconnect();};nextDrum=t+.28;}

  }
  function setMuted(value) {muted=Boolean(value);if(muted){stopPops();stopTransients();stopRecordedLoop();lastDrive=null;abAudioMemory=null;streetAudioMemory=null;}if(master&&context) master.gain.setTargetAtTime(muted?0:.36,context.currentTime,.08);}
  return {unlock,update,setMuted,get ready(){return context?.state==='running';},get recordedSamples(){return [...recordedBuffers.keys()];},get backfireRecordingStatus(){return onlineBackfireState;}};
}
