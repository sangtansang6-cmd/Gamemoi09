// All banking uses fictional game currency, never real-world funds.
export const ATM_LIMIT=1000;
export const ATM_PLACES=Object.freeze([
 {id:'atm-bank',label:'ATM · Ngân hàng Thành Tuyên',short:'ATM',x:126,z:-9,bx:135,bz:-15,atm:true},
 {id:'atm-market',label:'ATM · Siêu thị Tân Thành',short:'ATM',x:156,z:-9,bx:165,bz:-15,atm:true},
 {id:'atm-residence',label:'ATM · Bình Minh',short:'ATM',x:216,z:51,bx:225,bz:45,atm:true}
].map(Object.freeze));
export function atmById(id){return ATM_PLACES.find(p=>p.id===id)||null;}
export function bankQuote(profile,type,amount,channel='bank'){
 if(channel!=='bank'&&!atmById(channel))return {ok:false,message:'Điểm giao dịch không hợp lệ.'};
 if(!['deposit','withdraw'].includes(type)||!Number.isSafeInteger(amount)||amount<=0)return {ok:false,message:'Số tiền không hợp lệ.'};
 if(channel!=='bank'&&amount>ATM_LIMIT)return {ok:false,message:'ATM tối đa '+ATM_LIMIT+' ₫ mỗi giao dịch.'};
 const cash=profile?.cash,balance=profile?.life?.balance;
 if(![cash,balance].every(n=>Number.isSafeInteger(n)&&n>=0))return {ok:false,message:'Số dư không hợp lệ.'};
 const deposit=type==='deposit',nextCash=cash+(deposit?-amount:amount),nextBalance=balance+(deposit?amount:-amount);
 if(![nextCash,nextBalance].every(n=>Number.isSafeInteger(n)&&n>=0))return {ok:false,message:'Số dư không đủ hoặc vượt giới hạn.'};
 return {ok:true,cash:nextCash,balance:nextBalance,amount,type,channel};
}
export function bankAmounts(profile,type,channel='bank'){
 const available=type==='deposit'?profile.cash:profile.life.balance;
 if(!Number.isSafeInteger(available)||available<=0)return [];
 const maximum=channel==='bank'?available:Math.min(ATM_LIMIT,available);
 return [...new Set([50,100,250,500,1000,2500,5000,maximum].filter(n=>n<=maximum))].filter(n=>bankQuote(profile,type,n,channel).ok).sort((a,b)=>a-b);
}
export function bankStatement(history,filter='all'){
 const list=Array.isArray(history)?history.filter(t=>t&&['deposit','withdraw','salary'].includes(t.type)&&Number.isSafeInteger(t.amount)&&t.amount>0):[];
 return list.filter(t=>filter==='all'||t.type===filter).slice().reverse();
}
