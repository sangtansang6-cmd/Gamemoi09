// V19: fictional collectible props and abstract light-target arcade.
export const ARCADE_ITEMS=Object.freeze([
 Object.freeze({id:'katana',label:'Katana Hắc Ngân · Trưng bày',price:850,color:0xd8e1e7,action:'Chọn ánh bạc',description:'Vỏ đen bóng, viền bạc, hoa văn vàng và dây đeo trang trí.'}),
 Object.freeze({id:'vip10',label:'VIP 10 Black Gold · Đạo cụ ảo',price:1500,color:0xe6bd63,action:'Chọn ánh vàng',description:'Vật phẩm gaming đen vàng với lõi pha lê và biểu tượng X.'})
]);
export const arcadeItem=id=>ARCADE_ITEMS.find(x=>x.id===id);
export function normalizeArcade(raw){
 const owned=ARCADE_ITEMS.filter(i=>Array.isArray(raw?.owned)&&raw.owned.includes(i.id)).map(i=>i.id);
 const best=Number.isSafeInteger(raw?.best)&&raw.best>=0?Math.min(100,raw.best):0;
 return {owned,best};
}
export function ownsArcade(profile,id){return !!arcadeItem(id)&&normalizeArcade(profile?.life?.retail?.arcade).owned.includes(id);}
export function purchaseArcade(profile,id){
 const item=arcadeItem(id);if(!item||!profile?.life?.retail)return {ok:false,message:'Vật phẩm không hợp lệ.'};
 const state=normalizeArcade(profile.life.retail.arcade);
 if(state.owned.includes(id))return {ok:false,message:'Đã sở hữu.'};
 if(!Number.isSafeInteger(profile.cash)||profile.cash<item.price)return {ok:false,message:'Ví không đủ tiền game.'};
 profile.cash-=item.price;state.owned.push(id);profile.life.retail.arcade=state;
 return {ok:true,message:'Đã mua '+item.label+' · '+item.price+' ₫ game.'};
}
// Discrete matching game, no physical trajectories, harm or NPC targeting.
export function newArcadeRound(){return {score:0,turn:0,done:false,target:0,last:null};}
export function arcadeAction(round,itemId,selected,random=Math.random){
 if(!arcadeItem(itemId)||!round||round.done||!Number.isInteger(selected)||selected<0||selected>2)return false;
 const matched=selected===round.target;round.score+=matched?10:0;round.last={selected,matched,itemId};round.turn++;
 round.done=round.turn>=10;if(!round.done){const r=Number(random());round.target=Math.max(0,Math.min(2,Math.floor((Number.isFinite(r)?r:0)*3)));}return true;
}
export function saveArcadeBest(profile,round){
 if(!round?.done||!Number.isSafeInteger(round.score)||round.score<0||round.score>100||!profile?.life?.retail)return false;
 const state=normalizeArcade(profile.life.retail.arcade);if(round.score<=state.best)return false;state.best=round.score;profile.life.retail.arcade=state;return true;
}
