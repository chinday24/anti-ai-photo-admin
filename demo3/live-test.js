const CFG = {
  projectId: 'gen-lang-client-0253106927',
  appId: '1:640422812802:web:ef3f2442e2fa8ab828a89b',
  apiKey: 'AIzaSyDEGp_z0Yja_TDtl90imXUFrvJyKvkMUfo',
  authDomain: 'gen-lang-client-0253106927.firebaseapp.com',
  storageBucket: 'gen-lang-client-0253106927.firebasestorage.app',
  messagingSenderId: '640422812802',
};
const DB_ID = 'ai-studio-remixlogochinh-16427f78-3d2a-4787-a41d-e51a50de8249';
const SUPERS = ['chinhmanh29@gmail.com', 'baebechinh@gmail.com'];

const $=id=>document.getElementById(id);
let A,au,F,auth,db,authorized=false,issued=null,busy=false;
function status(message,error=false){$('status').textContent=message;$('status').className=error?'error-msg':'mut'}
function setBusy(value){busy=value;for(const id of ['email-login','google-login','make','logout','revoke'])$(id).disabled=value;}
const errorText=e=>e?.code==='auth/unauthorized-domain'?'Tên miền xem trước chưa được Firebase cho phép đăng nhập Google. Dùng email/mật khẩu hoặc cấu hình tên miền trong Firebase.':e?.code==='permission-denied'?'Firebase từ chối thao tác. Kiểm tra quyền Admin hoặc quy tắc bảo mật hiện tại.':e?.message||String(e);
function report(e){status(errorText(e),true)}
function keyCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const bytes=crypto.getRandomValues(new Uint8Array(16));return 'AAP-TEST-'+Array.from({length:4},(_,i)=>Array.from(bytes.slice(i*4,i*4+4),b=>chars[b%32]).join('')).join('-')}
async function checkUser(u){authorized=false;$('create').hidden=true;$('result').hidden=true;issued=null;$('login').hidden=!!u;if(!u){status('Chưa đăng nhập Admin.');return;}try{await u.reload();if(!u.emailVerified)throw new Error('Email chưa được xác minh. Hãy xác minh tài khoản Admin V2 trước.');const superAdmin=SUPERS.includes((u.email||'').toLowerCase());const member=superAdmin?null:await F.getDoc(F.doc(db,'admins',u.uid));if(!superAdmin&&(!member.exists()||(member.data().perms&&!member.data().perms.keys?.create)))throw new Error('Tài khoản chưa có quyền tạo key.');if(auth.currentUser?.uid!==u.uid)return;authorized=true;$('account').textContent=u.email;$('create').hidden=false;status('Đã xác thực Admin. Chưa ghi dữ liệu thật.');}catch(e){await au.signOut(auth);report(e);}}
async function guarded(task){if(busy)return;setBusy(true);try{await task()}catch(e){report(e)}finally{setBusy(false)}}
setBusy(true);
try {
 const base='https://www.gstatic.com/firebasejs/11.6.1/';
 [A,au,F]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(base+f)));
 const app=A.initializeApp(CFG);auth=au.getAuth(app);db=F.getFirestore(app,DB_ID);
 await au.setPersistence(auth,au.browserSessionPersistence);
 au.onAuthStateChanged(auth,u=>void checkUser(u));
 $('loginform').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;void guarded(async()=>{const v=new FormData(f);try{await au.signInWithEmailAndPassword(auth,String(v.get('email')).trim(),String(v.get('password')))}finally{f.elements.password.value=''}})});
 $('google-login').onclick=()=>guarded(async()=>{const provider=new au.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await au.signInWithPopup(auth,provider)});
 $('logout').onclick=()=>guarded(()=>au.signOut(auth));
 $('createform').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;void guarded(async()=>{
   if(!authorized||!auth.currentUser)throw new Error('Chưa có quyền Admin.');
   const cpu=String(new FormData(f).get('cpu')).trim().toUpperCase();
   if(!/^[A-Z0-9_-]{8,64}$/.test(cpu))throw new Error('Mã CPU không hợp lệ.');
   const key=keyCode(),uid=auth.currentUser.uid,ref=F.doc(db,'licenses',key),expiry=Date.now()+3600000;
   await F.runTransaction(db,async tx=>{if((await tx.get(ref)).exists())throw new Error('Trùng mã key; hãy thử lại.');tx.set(ref,{key,label:'[TEST V3] Không tính doanh thu',status:'active',isLifetime:false,expiresAt:F.Timestamp.fromMillis(expiry),durationDays:0,maxDevices:1,boundDevices:[cpu],activatedAt:null,lastUsedAt:null,createdBy:uid,createdAt:F.serverTimestamp(),updatedAt:F.serverTimestamp()})});
   issued={key,uid};$('key').textContent=key;$('expiry').textContent='Hết hạn: '+new Date(expiry).toLocaleString('vi-VN');$('result').hidden=false;$('revoke').hidden=false;f.reset();status('Firebase xác nhận đã tạo key thử. Hãy kiểm tra trên EXE.');})});
 $('copy').onclick=async()=>{if(!issued)return;try{await navigator.clipboard.writeText(issued.key);status('Đã sao chép KEY.')}catch{status('Hãy chọn và sao chép mã KEY hiển thị.',true)}};
 $('revoke').onclick=()=>guarded(async()=>{if(!authorized||!issued||auth.currentUser?.uid!==issued.uid||!issued.key.startsWith('AAP-TEST-'))throw new Error('Không có key thử hợp lệ.');if(!confirm('Khóa key thử vừa tạo?'))return;const ref=F.doc(db,'licenses',issued.key);await F.runTransaction(db,async tx=>{const s=await tx.get(ref);if(!s.exists()||s.data().createdBy!==issued.uid||s.data().label!=='[TEST V3] Không tính doanh thu')throw new Error('Không thể xác nhận đây là key thử của bạn.');tx.update(ref,{status:'revoked',updatedAt:F.serverTimestamp()})});$('revoke').hidden=true;status('Đã khóa key thử.')});
}catch(e){report(e)}
finally{setBusy(!db)}
