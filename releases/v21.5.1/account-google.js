import {getClient,getUser,readCloud,uploadCloud,restoreCloud,readLink,clearLink,bindLocal,shouldRestore,googleEnabled,storage} from './cloud-save.js';
import {SAVE_KEY,serializeSave} from './save.js';
import {recoverSave} from './save-center-core.js';
import {VEHICLE_COUNT} from './vehicle-limits.js';
import {OUTFITS} from './character.js';
const $=id=>document.getElementById(id),cars=VEHICLE_COUNT,outfits=OUTFITS.length;
let client,user,row,busy=false,enabled;
const say=t=>$('status').textContent=t;
const summary=p=>p.cash+' ₫ trong ví · '+p.owned.length+' xe';
function ui(){ $('google').hidden=!!user;$('google').disabled=busy||!client||enabled===false;$('signout').hidden=!user;$('signout').disabled=busy;$('choices').hidden=!user;$('upload').disabled=busy;$('download').disabled=busy;}
async function inspect(){
 row=await readCloud(client,user.id);const local=recoverSave(storage,cars,outfits),raw=storage.getItem(SAVE_KEY),link=readLink();
 $('summary').textContent='Máy: '+summary(local.profile)+(row?' | Đám mây: '+summary(row.save_data):' | Chưa có bản lưu đám mây.');
 $('download').hidden=!row;$('upload').hidden=['new','corrupt'].includes(local.status);
 if(row&&shouldRestore(link,user.id,local.status,raw,row.revision)){
  restoreCloud(row,user.id,cars,outfits);say('Đã khôi phục tiến trình từ tài khoản. Vào game để chơi.');return;
 }
 if(row&&link?.uid===user.id&&link.revision===row.revision&&raw&&raw!==link.baseline&&!['new','corrupt'].includes(local.status)){
  await uploadCloud(client,user.id,serializeSave(local.profile),row.revision,cars,outfits);say('Đã đồng bộ tiến trình trên máy. Vào game để chơi.');return;
 }
 if(row){say('Có hai bản lưu. Chọn bản đám mây để khôi phục, hoặc giữ tiến trình máy bằng cách tải lên. Không tự ghi đè.');}
 else say('Đăng nhập thành công. Chọn Lưu tiến trình trên máy lên tài khoản để liên kết lần đầu.');
}
async function init(){try{client=await getClient();const q=new URLSearchParams(location.search);await client.auth.getSession();if(q.has('code')||q.has('error'))history.replaceState(null,'','/account.html');try{user=await getUser(client);}catch{user=null;}if(user)await inspect();else{enabled=await googleEnabled();say(enabled===false?'Google OAuth chưa được bật trong Supabase.':'Đăng nhập Google để dùng lưu đám mây.');}}catch(e){say('Không kết nối được tài khoản: '+e.message);}ui();}
$('google').onclick=async()=>{if(busy||!client)return;busy=true;ui();try{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:'https://gamemo97882.vercel.app/account.html',queryParams:{prompt:'select_account'}}});if(error)throw error;}catch(e){say(e.message);busy=false;ui();}};
$('download').onclick=async()=>{if(busy||!user||!row||!confirm('Khôi phục dữ liệu tài khoản? Bản lưu hiện tại sẽ được giữ làm bản sao.'))return;busy=true;ui();try{row=await readCloud(client,user.id);if(!row)throw Error('Chưa có bản lưu');restoreCloud(row,user.id,cars,outfits);say('Đã khôi phục. Vào game để tiếp tục.');}catch(e){say(e.message);}finally{busy=false;ui();}};
$('upload').onclick=async()=>{if(busy||!user||!confirm(row?'Thay bản lưu đám mây bằng tiến trình trên máy này?':'Liên kết tiến trình hiện tại với tài khoản Google?'))return;busy=true;ui();try{const local=recoverSave(storage,cars,outfits);if(['new','corrupt'].includes(local.status))throw Error('Chưa có bản lưu hợp lệ');const raw=serializeSave(local.profile);const rev=await uploadCloud(client,user.id,raw,row?.revision||0,cars,outfits);row=await readCloud(client,user.id);say('Đã lưu lên tài khoản · bản '+rev+'. Vào game để chơi.');}catch(e){say('Chưa lưu: '+e.message);}finally{busy=false;ui();}};
$('signout').onclick=async()=>{if(busy||!user)return;busy=true;ui();try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;clearLink();user=null;row=null;say('Đã đăng xuất. Dữ liệu trên máy được giữ nguyên.');}catch(e){say(e.message);}finally{busy=false;ui();}};
void init();
