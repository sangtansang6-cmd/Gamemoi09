// Google OAuth uses only the Supabase publishable key (not a server secret).
const URL_BASE='https://frbgtlonocghkkvgueko.supabase.co';
const PUBLIC_KEY="sb_publishable_4RHxNz_g7nEn_jcAV36nkw_GHharuA3";
const CANONICAL='https://gamemo97882.vercel.app/account.html';
const $=id=>document.getElementById(id);
const google=$('google'),signout=$('signout'),status=$('status');
let auth=null,providerEnabled=null,busy=false,validUser=false;
const say=s=>status.textContent=s;
function refreshUI(){google.hidden=validUser;google.disabled=busy||!auth||providerEnabled===false;signout.hidden=!validUser;signout.disabled=busy;}
async function verifyUser(){
 const {data,error}=await auth.getUser();
 validUser=!!data?.user&&!error;
 if(validUser)say('Đã đăng nhập. Có thể trở về game. Phiên Google chỉ dùng cho tài khoản; lưu game chưa đồng bộ đám mây.');
 else if(providerEnabled===false)say('Google OAuth chưa được bật trong Supabase. Bạn vẫn có thể chơi khách.');
 else say('Bạn đang ở chế độ khách.');
 refreshUI();
}
async function init(){
 if(location.origin!=='https://gamemo97882.vercel.app'){say('Đăng nhập Google chỉ hỗ trợ tại website game chính thức.');return;}
 try{
  const sdk=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
  const client=sdk.createClient(URL_BASE,PUBLIC_KEY,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:'tq-city-auth-v193'}});
  auth=client.auth;
  const query=new URLSearchParams(location.search);
  const oauthError=query.has('error')||query.has('error_code')||location.hash.includes('error=');
  const {error:sessionError}=await auth.getSession();
  if(query.has('code')||oauthError)history.replaceState(null,'',CANONICAL);
  try{const r=await fetch(URL_BASE+'/auth/v1/settings',{headers:{apikey:PUBLIC_KEY},cache:'no-store'});if(r.ok){const cfg=await r.json();if(typeof cfg?.external?.google==='boolean')providerEnabled=cfg.external.google;}}catch{}
  await verifyUser();
  if(oauthError||sessionError)say('Không hoàn tất được đăng nhập. Hãy thử lại hoặc chơi khách.');
 }catch{say('Không tải được dịch vụ tài khoản. Bạn vẫn có thể chơi khách.');}
 refreshUI();
}
google.onclick=async()=>{if(!auth||busy||validUser||providerEnabled===false)return;busy=true;refreshUI();say('Đang chuyển đến Google…');try{const {error}=await auth.signInWithOAuth({provider:'google',options:{redirectTo:CANONICAL,queryParams:{prompt:'select_account'}}});if(error)throw error;}catch{say('Không mở được Google. Hãy kiểm tra cấu hình nhà cung cấp.');busy=false;refreshUI();}};
signout.onclick=async()=>{if(!auth||busy)return;busy=true;refreshUI();try{const {error}=await auth.signOut({scope:'local'});if(error)throw error;validUser=false;say('Đã đăng xuất trên thiết bị này.');}catch{say('Chưa đăng xuất được. Hãy thử lại.');}finally{busy=false;refreshUI();}};
void init();
