// V20.9: progression derived exclusively from validated completed shifts.
const ranks=Object.freeze([{"name":"Tập sự","shifts":0,"percent":100},{"name":"Chính thức","shifts":5,"percent":110},{"name":"Lành nghề","shifts":15,"percent":125},{"name":"Chuyên gia","shifts":30,"percent":140},{"name":"Bậc thầy","shifts":50,"percent":160}]);
export function rankInfo(life,id){
 const raw=life?.completed?.[id];
 const shifts=Number.isSafeInteger(raw)&&raw>=0?raw:0;
 let index=0;
 for(let i=1;i<ranks.length;i++)if(shifts>=ranks[i].shifts)index=i;
 const rank=ranks[index],next=ranks[index+1]||null;
 const xp=Math.min(shifts,Math.floor(Number.MAX_SAFE_INTEGER/100))*100;
 return {shifts,xp,index,name:rank.name,percent:rank.percent,next:next?.name||null,remaining:next?next.shifts-shifts:0,nextXP:next?next.shifts*100:null};
}
export function careerPay(life,id,base){
 if(!Number.isSafeInteger(base)||base<=0)return null;
 const pay=BigInt(base)*BigInt(rankInfo(life,id).percent)/100n;
 return pay>BigInt(Number.MAX_SAFE_INTEGER)?null:Number(pay);
}
