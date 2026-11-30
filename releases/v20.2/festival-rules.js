// Step 10. Fictional daily in-game programme, independent of mission/save state.
export const FESTIVAL_SITE={x:-15,z:45};
export const FLOAT_TYPES=['dragon','phoenix','carp','rabbit','star','lion'];
export const PARADE_ROUTE=[[2,2],[58,2],[58,58],[2,58]];
export const FESTIVAL_EVENTS=[{from:0,to:960,label:'Chuẩn bị lễ hội',parade:false},{from:960,to:1080,label:'Chợ Trung thu & chụp ảnh',parade:false},{from:1080,to:1140,label:'Khai hội · trống hội',parade:true},{from:1140,to:1320,label:'Diễu hành đèn Trung thu',parade:true},{from:1320,to:1440,label:'Bế mạc · ngắm đèn',parade:false}];
export function festivalEvent(minutes){const m=((minutes%1440)+1440)%1440;return FESTIVAL_EVENTS.find(e=>m>=e.from&&m<e.to)||FESTIVAL_EVENTS[0];}
export function routePoint(distance,route=PARADE_ROUTE){const lengths=route.map((p,i)=>Math.hypot(route[(i+1)%route.length][0]-p[0],route[(i+1)%route.length][1]-p[1]));const total=lengths.reduce((a,b)=>a+b,0);let d=((distance%total)+total)%total;let i=0;while(d>=lengths[i]&&i<lengths.length-1)d-=lengths[i++];const a=route[i],b=route[(i+1)%route.length],t=d/lengths[i];return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,next:(i+1)%route.length,yaw:Math.atan2(a[0]-b[0],a[1]-b[1])};}
export function festivalBudget(density){return {crowd:Math.max(2,Math.floor(8*density)),lights:density>=.75?2:1,details:density>=.75};}
