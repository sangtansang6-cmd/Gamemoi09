// V18.2: extract short auditionable candidates from an existing recording for game audio.
export function backfireCandidates(channels,sampleRate){
 if(!Array.isArray(channels)||!channels.length||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('Âm thanh không hợp lệ');
 const n=Math.min(...channels.map(c=>c.length));if(n<sampleRate*.45||n>sampleRate*30)throw Error('Bản thu cần dài 0,45–30 giây');
 const hop=Math.max(1,Math.round(sampleRate*.012)),scores=[],energy=[];
 for(let i=0;i+hop<n;i+=hop){let e=0,peak=0;for(const c of channels){for(let j=i;j<i+hop;j++){const v=Math.abs(c[j]);e+=v*v;peak=Math.max(peak,v);}}energy.push(Math.sqrt(e/(hop*channels.length)));scores.push(peak);}
 const ranked=[];
 for(let i=4;i<scores.length-4;i++){
  const before=(energy[i-1]+energy[i-2]+energy[i-3]+energy[i-4])/4;
  const score=Math.max(0,scores[i]-before*2)*Math.sqrt(scores[i]+.001);
  if(scores[i]>.025&&score>0)ranked.push({time:i*hop/sampleRate,score});
 }
 ranked.sort((a,b)=>b.score-a.score);const picked=[];
 for(const item of ranked){if(picked.every(p=>Math.abs(p-item.time)>.48)){picked.push(item.time);if(picked.length===3)break;}}
 if(picked.length<3)throw Error('Không tìm đủ ba ứng viên rõ; chọn các đoạn ngắn thủ công.');
 return picked.sort((a,b)=>a-b).map(t=>Math.max(0,Math.min(n/sampleRate-.32,t-.045)));
}
export function encodeBackfireClip(channels,sampleRate,start,duration=.32){
 if(!Array.isArray(channels)||!channels.length||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000||!Number.isFinite(start)||start<0||!Number.isFinite(duration)||duration<.06||duration>1)throw Error('Đoạn âm thanh không hợp lệ');
 const n=Math.min(...channels.map(c=>c.length)),offset=Math.round(start*sampleRate),len=Math.min(n-offset,Math.round(duration*sampleRate));
 if(len<sampleRate*.06)throw Error('Đoạn quá ngắn');
 // Mono PCM WAV, no artificial noise or synthesized layer. Fade and normalize conservatively.
 const data=new Float32Array(len);let peak=0;const fadeIn=Math.max(1,Math.round(sampleRate*.004)),fadeOut=Math.max(1,Math.round(sampleRate*.045));
 for(let i=0;i<len;i++){let v=0;for(const c of channels)v+=c[offset+i]/channels.length;v*=Math.min(1,i/fadeIn,(len-1-i)/fadeOut);data[i]=v;peak=Math.max(peak,Math.abs(v));}
 if(peak<.0001)throw Error('Đoạn âm thanh quá nhỏ hoặc trống');
 const gain=Math.min(4,.74/peak),bytes=new ArrayBuffer(44+len*2),v=new DataView(bytes);
 const tag=(i,s)=>{for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j));};
 tag(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,len*2,true);
 for(let i=0;i<len;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,data[i]*gain))*32767),true);
 return {bytes,duration:len/sampleRate,start:offset/sampleRate};
}
