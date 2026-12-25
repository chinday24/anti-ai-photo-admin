import {quote, remaining, clock} from './usage.js';
import {usageStore, readServerClock, isHourly, PREFIX, USAGE_COLLECTION} from './usage-store.js';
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
const HOUR = 3600e3, DAY = 24 * HOUR;
const TPL = 'Key kích hoạt Anti AI Photo:\n{key}\nKhách hàng: {customer}\nThời hạn: {duration}\nSố máy mỗi key: {devices}';

/* ---------- safe HTML: every interpolation is escaped unless it is itself h`` ---------- */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtVal = (v) => Array.isArray(v) ? v.map(fmtVal).join('') : v instanceof Safe ? v.s : v === false || v == null ? '' : esc(v);
const h = (s, ...v) => new Safe(s.reduce((o, p, i) => o + p + (i < v.length ? fmtVal(v[i]) : ''), ''));

const ICON = {
  keys: 'M15 7a4 4 0 1 1-3.5 6L4 20v-3l6-6a4 4 0 0 1 5-4z', customers: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6',
  trials: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9', revenue: 'M3 6h18v12H3zM3 10h18', sales: 'M5 20V10M12 20V4M19 20v-7',
  pricing: 'M3 12V4h8l10 10-7 7zM7.5 8h.01', perms: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z', templates: 'M4 5h16v11H9l-5 4z', logs: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', unlock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8-1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', msg: 'M4 5h16v11H9l-5 4z', unbind: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
};
const ic = (n) => h`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`;

const PAGES = [
  ['keys', 'License Key', 'Quản lý License Key', 'Khách & KEY'], ['customers', 'Khách hàng', 'Quản lý khách hàng'], ['trials', 'Dùng thử', 'Quản lý máy dùng thử'],
  ['revenue', 'Doanh thu', 'Thống kê doanh thu', 'Tài chính'], ['sales', 'Doanh số', 'Doanh số · Xếp hạng'], ['pricing', 'Bảng giá', 'Bảng giá'],
  ['perms', 'Phân quyền', 'Phân quyền quản trị', 'Hệ thống'], ['templates', 'Mẫu tin nhắn', 'Mẫu tin nhắn gửi khách'], ['logs', 'Lịch sử', 'Lịch sử hoạt động'],
];
const MATRIX = {
  keys: { view: 'Xem', create: 'Tạo / gia hạn', unbind: 'Gỡ máy', lock: 'Khoá / mở', delete: 'Xoá', export: 'Xuất' },
  customers: { view: 'Xem', hours: 'Cộng giờ', edit: 'Sửa / ghim', export: 'Xuất' },
  trials: { view: 'Xem', create: 'Tạo KEY', time: 'Đổi giờ', lock: 'Khoá máy' },
  revenue: { view: 'Xem doanh thu của mình' }, pricing: { view: 'Xem', add: 'Thêm', edit: 'Sửa', delete: 'Xoá' }, templates: { view: 'Sao chép', edit: 'Sửa mẫu' },
};
// Admins created by the old page have no `perms`: keep what they could already do.
const DEFAULT_PERMS = { keys: { view: 1, create: 1, unbind: 1, lock: 1, delete: 1 }, customers: { view: 1, hours: 1, edit: 1 }, trials: { view: 1, create: 1, time: 1, lock: 1 }, templates: { view: 1 } };

const S = {
  ready: false, user: null, admin: false, sup: false, perms: {}, err: '', busy: false, page: 'keys', q: '', f: {}, sort: {}, sel: new Set(), hide: false, at: 0, member: null,
  data: { licenses: [], licenseUsage: [], trials: [], admins: [], accessRequests: [], customers: [], payments: [], plans: [], priceHistory: [], auditLog: [], settings: [] },
  missing: [], dlg: null,
};
const can = (sec, act = 'view') => S.sup || Boolean(S.perms?.[sec]?.[act]);
const allowed = (p) => ['perms', 'logs'].includes(p) ? S.sup : p === 'sales' ? can('revenue') : can(p);

/* ---------- storage: Firebase ---------- */
const NOW = { __now: true };
const TS = (ms) => (ms == null ? null : { __ts: ms });
let store;

async function firebaseStore() {
  const base = 'https://www.gstatic.com/firebasejs/11.6.1/';
  const [A, au, F] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map((f) => import(base + f)));
  const app = A.initializeApp(CFG), auth = au.getAuth(app), db = F.getFirestore(app, DB_ID);
  await au.setPersistence(auth,au.browserSessionPersistence);
  const enc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v?.__now ? F.serverTimestamp() : v?.__ts !== undefined ? F.Timestamp.fromMillis(v.__ts) : v]));
  const dec = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && typeof v.toMillis === 'function' ? v.toMillis() : v]));
  return {
    serverTime:key=>readServerClock(auth,CFG.projectId,DB_ID,key),
    ...usageStore({F,db,enc,dec,serverTime:async key=>{
      const ms=await readServerClock(auth,CFG.projectId,DB_ID,key);
      serverOffset=ms-Date.now();
      return ms;
    }}),
    list: async (c, max = 5000) => (await F.getDocs(F.query(F.collection(db, c), F.limit(max)))).docs.map((d) => ({ id: d.id, ...dec(d.data()) })),
    get: async (c, id) => { const s = await F.getDoc(F.doc(db, c, id)); return s.exists() ? { id, ...dec(s.data()) } : null; },
    set: (c, id, o) => F.setDoc(F.doc(db, c, id), enc(o)),
    update: (c, id, o) => F.updateDoc(F.doc(db, c, id), enc(o)),
    del: (c, id) => F.deleteDoc(F.doc(db, c, id)),
    batch: (ops) => { const b = F.writeBatch(db); ops.forEach(([op, c, id, o]) => b[op](F.doc(db, c, id), enc(o))); return b.commit(); },
    watchAuth: (cb) => au.onAuthStateChanged(auth, cb),
    signIn: (e, p) => au.signInWithEmailAndPassword(auth, e, p),
    google: () => { const p = new au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return au.signInWithPopup(auth, p); },
    reset: (e) => au.sendPasswordResetEmail(auth, e),
    signOut: () => au.signOut(auth),
    changePassword: async (oldP, newP) => { const u = auth.currentUser; await au.reauthenticateWithCredential(u, au.EmailAuthProvider.credential(u.email, oldP)); await au.updatePassword(u, newP); },
    // secondary app so the Super Admin stays signed in while the account is created
    createAccount: async (email) => {
      const second = A.initializeApp(CFG, 'account-creator-' + Date.now()), sa = au.getAuth(second);
      try {
        const r = await au.createUserWithEmailAndPassword(sa, email, crypto.randomUUID() + 'Aa1!');
        await au.sendEmailVerification(r.user);
        await au.sendPasswordResetEmail(sa, email);
        return r.user.uid;
      } finally { await A.deleteApp(second); }
    },
  };
}

/* ---------- helpers ---------- */
const $ = (s) => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const dt = (ms) => ms ? new Date(ms).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const ym = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const money = (n) => (Number(n) || 0).toLocaleString('vi-VN') + ' đ';
const norm = (s) => String(s || '').trim().toUpperCase().replace(/\s+/g, '');
let toastT;
function toast(m) { $('#toast').innerHTML = h`<div class="toast" role="status">${m}</div>`.s; clearTimeout(toastT); toastT = setTimeout(() => ($('#toast').innerHTML = ''), 4000); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Đã sao chép'); } catch { prompt('Nhấn giữ để sao chép:', text); } }
let serverOffset=0;
const nowMs=()=>Date.now()+serverOffset;
function balance(k) {
  if(!isHourly(k.key))return null;
  const meter=meterIndex.get(k.key);
  if(!meter||k.expiresAt!==meter.untilMs||k.isLifetime)return null;
  try{return remaining(meter,nowMs())}catch{return null}
}
let meterIndex=new Map();
const term=k=>isHourly(k.key)?(balance(k)==null?'Chưa đồng bộ giờ':'Còn '+clock(balance(k))+' sử dụng'):(k.isLifetime?'Vĩnh viễn':dt(k.expiresAt));
function meterCell(k){
  const ms=balance(k);
  if(ms==null)return h`<span class="tag expired">Chưa đồng bộ giờ</span>`;
  const running=health(k)==='running';
  return h`<b data-meter="${k.key}">${clock(ms)}</b><div class="mut">Giờ sử dụng</div>
    ${ms>0 && k.status!=='revoked' && can('keys','create') && btn(running?'pauseUsage':'startUsage',k.key,running?'Tạm dừng':'Bắt đầu',running?'warn':'ok')}`;
}
setInterval(()=>{
  if(!S.admin || document.hidden)return;
  for(const cell of document.querySelectorAll('[data-meter]')){
    const m=meterIndex.get(cell.dataset.meter);
    if(!m)continue;
    const ms=remaining(m,nowMs());
    if(!ms && cell.parentElement.querySelector('[data-act=pauseUsage]') && !S.dlg){render();break}
    cell.textContent=clock(ms);
  }
},1000);
function changeUsage(id,op,options={}){
  const m=meterIndex.get(id);
  if(!m)throw Error('Chưa đọc được số dư. Hãy làm mới.');
  return store.usageAction(id,op,{...options,revision:m.revision});
}
function controlUsage(id,start) {
  const k=byId('licenses',id);
  if(!k || !can('keys','create') || !isHourly(id))return;
  const revision=meterIndex.get(id)?.revision;
  const info=start?'Giờ bắt đầu trừ ngay khi xác nhận. Khi khách ngừng dùng, hãy bấm Tạm dừng trên web, kể cả khi đã đóng EXE.':'Phần thời gian chưa dùng sẽ được giữ lại. EXE cần kết nối mạng để nhận thay đổi.';
  confirmDlg(start?'Bắt đầu tính giờ?':'Tạm dừng tính giờ?',id+' · '+term(k)+'. '+info,start?'Bắt đầu':'Tạm dừng',
    ()=>run(()=>changeUsage(id,start?'start':'stop',{revision}),(start?'Bắt đầu tính giờ ':'Tạm dừng tính giờ ')+id),start?'pri':'warn');
}
function usageTest(){
  if(!can('keys','create'))return toast('Bạn chưa có quyền tạo key.');
  if(S.missing.includes(USAGE_COLLECTION))return toast('Chưa đọc được licenseUsage. Kiểm tra Firestore Rules trước khi tạo KEY thử.');
  open({title:'Tạo KEY thử 1 giờ sử dụng',ok:'Tạo KEY thử',body:h`
    ${field('Mã CPU của EXE','cpu','','required minlength="8" maxlength="64"')}
    <p>Ghi 1 KEY thật cho 1 máy, không ghi doanh thu. KEY chờ đến khi nhân viên bấm Bắt đầu. Phải bấm Tạm dừng khi khách ngừng sử dụng.</p>
    <label><input type="checkbox" required> Xác nhận tạo trên Firebase thật</label>`,
    submit:v=>run(async()=>{
      const cpu=v.cpu.trim().toUpperCase();
      if(!/^[A-Z0-9_-]{8,64}$/.test(cpu))throw Error('Mã CPU không hợp lệ.');
      const key=PREFIX+'TEST-'+crypto.randomUUID().replaceAll('-','').slice(0,20).toUpperCase();
      const license={key,label:'[TEST V3] Không tính doanh thu',status:'active',isLifetime:false,maxDevices:1,
        boundDevices:[cpu],activatedAt:null,lastUsedAt:null,createdBy:S.user.uid,createdAt:NOW,updatedAt:NOW};
      await store.createUsage([{license}],{billing:'usage',hours:1,test:true}).catch(e=>{throw saveError(e)});
      S.page='keys'; S.f={}; S.q=key; S.hide=false;
    },'Đã tạo KEY thử. Bấm Bắt đầu trước khi nhập key trên EXE.')});
}
function updateLicense(id,op,patch) {
  return isHourly(id)?changeUsage(id,op):store.update('licenses',id,{...patch,updatedAt:NOW});
}

function health(k) {
  if (k.status === 'revoked') return 'revoked';
  if(isHourly(k.key)){
    const ms=balance(k);
    return ms==null?'unsynced':!ms?'expired':k.expiresAt>nowMs()?'running':'paused';
  }
  if (k.isLifetime) return 'active';
  const d = (k.expiresAt || 0) - Date.now();
  return d <= 0 ? 'expired' : d <= 7 * DAY ? 'expiring' : 'active';
}
const trialState = (t) => t.blocked ? 'blocked' : (t.expiresAt || 0) > Date.now() ? 'active' : 'expired';
const STATE_TEXT = { running:'Đang tính giờ', paused:'Tạm dừng', unsynced:'Chưa đồng bộ', active: 'Hoạt động', expiring: 'Sắp hết hạn', expired: 'Hết hạn', revoked: 'Đã khoá', blocked: 'Đã khoá' };
const left = (ms) => { const d = ms - Date.now(); return d <= 0 ? 'Đã hết hạn' : d < HOUR ? `Còn ${Math.ceil(d / 6e4)} phút` : d < 2 * DAY ? `Còn ${Math.ceil(d / HOUR)} giờ` : `Còn ${Math.ceil(d / DAY)} ngày`; };
const custId = (name) => encodeURIComponent(name.trim().toLowerCase()).replace(/%/g, '_').replace(/\./g, '-').slice(0, 128);
function customers() {
  const map = new Map();
  const add = (name) => { const id = custId(name); if (!map.has(id)) map.set(id, { id, name, contact: '', pinned: false, keys: [] }); return map.get(id); };
  S.data.customers.forEach((c) => Object.assign(add(c.name || c.id), { contact: c.contact || '', pinned: !!c.pinned }));
  S.data.licenses.forEach((k) => k.label && add(k.label).keys.push(k));
  const first = (c) => Math.min(...c.keys.map((k) => k.createdAt || 0), 9e15);
  [...map.values()].sort((a, b) => first(a) - first(b) || a.name.localeCompare(b.name, 'vi')).forEach((c, i) => (c.code = 'KH-' + String(i + 1).padStart(3, '0')));
  return [...map.values()].sort((a, b) => b.pinned - a.pinned || a.name.localeCompare(b.name, 'vi'));
}
const kind = (p) => { if(p.operation==='receipt')return 'Ghi thu'; if(p.operation==='create')return 'Tạo mới'; if(p.operation==='renew')return 'Gia hạn'; const k = S.data.licenses.find((x) => x.id === p.key); return k && Math.abs((k.createdAt || 0) - p.at) < 5000 ? 'Tạo mới' : 'Gia hạn'; };
const paidFor = (key) => S.data.payments.some((p) => p.key === key && !p.refunded);
const durText = (hours, life) => life ? 'Vĩnh viễn' : hours % 24 === 0 ? `${hours / 24} ngày` : `${hours} giờ`;
const message = (k) => (S.data.settings.find((s) => s.id === 'template')?.text || TPL)
  .replaceAll('{key}', k.key).replaceAll('{customer}', k.label || '').replaceAll('{duration}', isHourly(k.key)?term(k):k.isLifetime ? 'Vĩnh viễn' : 'đến ' + dt(k.expiresAt)).replaceAll('{devices}', k.maxDevices || 1);

/* ---------- hours <-> money, from the price list ---------- */
const MAXH = 87600;
const digits = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
const num = (n) => (n ? n.toLocaleString('vi-VN') : '');

/* ---------- load ---------- */
async function load(silent) {
  if (!S.admin) return;
  const want = ['licenses', USAGE_COLLECTION, 'trials', 'customers', 'plans', 'settings'];
  if (can('revenue') || can('keys', 'delete')) want.push('payments');
  if (S.sup) want.push('admins', 'accessRequests', 'auditLog', 'priceHistory', 'payments');
  const cols = [...new Set(want)];
  const currentUser=S.user; const res = await Promise.allSettled(cols.map((c) => store.list(c)));
  if(currentUser!==S.user)return; S.missing = []; S.err = '';
  res.forEach((r, i) => {
    if (r.status === 'fulfilled') S.data[cols[i]] = r.value;
    else if (['licenses', 'trials', 'admins'].includes(cols[i])) S.err = `Không đọc được "${cols[i]}": ${r.reason?.message || r.reason}`;
    else S.missing.push(cols[i]);
  });
  if(S.missing.includes(USAGE_COLLECTION))S.data.licenseUsage=[];
  meterIndex=new Map(S.data.licenseUsage.map(m=>[m.id,m]));
  const running=S.data.licenseUsage.find(m=>m.untilMs>0);
  if(running && !silent){
    try {
      const at=await store.serverTime(running.id);
      if(currentUser!==S.user)return;
      serverOffset=at-Date.now();
    }catch{S.err ||= 'Chưa đồng bộ được đồng hồ. Giờ hiển thị có thể lệch, hãy tải lại.';}
  }
  S.at = Date.now();
  if (!silent || !S.dlg) render();
  if(!silent && new URLSearchParams(location.search).get('usageTest')==='1'){
    history.replaceState(null,'',location.pathname); usageTest();
  }
}
async function log(action) { try { await store.set('auditLog', uid(), { action, by: S.user.email, at: NOW }); } catch { /* rules not published */ } }
async function run(fn, done) {
  if (S.busy) return;
  S.busy = true;
  try { await fn(); S.dlg = null; const msg = typeof done === 'function' ? done() : done; if (msg) { toast(msg); await log(msg); } await load(); }
  catch (e) { toast('Lỗi: ' + (e?.message || e)); }
  finally { S.busy = false; render(); }
}
const payOp = (p) => ['set', 'payments', uid(), { ...p, by: S.user.uid, byEmail: S.user.email, at: NOW, refunded: false }];
function csv(name, rows) {
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  download(name + '.csv', '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  toast('Đã xuất file cho Excel (.csv)');
}
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/* ---------- list filtering / sorting ---------- */
function sorted(list, getters) {
  const [col, dir] = S.sort[S.page] || [];
  const g = getters[col];
  return g ? [...list].sort((a, b) => { const x = g(a), y = g(b); return (typeof x === 'string' ? x.localeCompare(y, 'vi') : x - y) * dir; }) : list;
}
const th = (label, col) => col ? h`<th data-act="sort" data-id="${col}">${label} ↕</th>` : h`<th>${label}</th>`;
const sel = (name, label, opts) => h`<select data-f="${name}" aria-label="${label}">${opts.map(([v, t]) => h`<option value="${v}" ${S.f[name] === v ? 'selected' : ''}>${label}: ${t}</option>`)}</select>`;
const stat = (label, value, color) => h`<div class="card stat" style="--c:${color || 'var(--ac)'}"><span class="mut">${label}</span><b>${value}</b></div>`;
const chips = (items) => h`<div class="row">${items.map(([v, t, n]) => h`<button class="btn chip ${(S.f.state || '') === v ? 'on' : ''}" data-act="chip" data-id="${v}">${t} ${n}</button>`)}</div>`;
const btn = (act, id, label, cls = '', off = false) => h`<button type="button" class="btn ${cls}" data-act="${act}" data-id="${id}" ${off ? 'disabled' : ''}>${label}</button>`;
const ibtn = (act, id, icon, title, cls = '', off = false) => h`<button type="button" class="btn sq ${cls}" data-act="${act}" data-id="${id}" title="${title}" aria-label="${title}" ${off ? 'disabled' : ''}>${ic(icon)}</button>`;
const table = (head, rows, empty = 'Chưa có dữ liệu') => h`<div class="card tw"><table><thead><tr>${head}</tr></thead><tbody>${rows.length ? rows : h`<tr><td colspan="${head.length}" class="mut">${empty}</td></tr>`}</tbody></table></div>`;
const search = (ph) => h`<input class="search" id="q" value="${S.q}" placeholder="${ph}" aria-label="${ph}">`;
const match = (...v) => !S.q || v.join(' ').toLowerCase().includes(S.q.trim().toLowerCase());

function keyList() {
  const list = S.data.licenses.filter((k) => {
    const st = S.f.state, hs = health(k), used = (k.boundDevices || []).length, d = (k.expiresAt || 0) - Date.now();
    if (st && !(st === hs || (st === 'active' && ['expiring','running'].includes(hs)))) return false;
    if (S.f.cust && custId(k.label || '') !== S.f.cust) return false;
    if (S.f.dev === 'none' && used) return false;
    if (S.f.dev === 'full' && used < (k.maxDevices || 1)) return false;
    if (S.f.exp && (isHourly(k.key) || k.isLifetime || d <= 0 || d > Number(S.f.exp) * DAY)) return false;
    return match(k.key, k.label, ...(k.boundDevices || []));
  });
  return sorted(list, { key: (k) => k.key, cust: (k) => k.label || '', exp: (k) => k.isLifetime ? 9e15 : k.expiresAt || 0, dev: (k) => (k.boundDevices || []).length, state: (k) => health(k) });
}

/* ---------- pages ---------- */
const VIEW = {
  keys() {
    const all = S.data.licenses, n = (s) => all.filter((k) => health(k) === s).length, list = keyList();
    const pinned = new Set(customers().filter((c) => c.pinned).map((c) => c.id));
    return h`<div class="stats">${stat('Tổng số Key', all.length)}${stat('Đang hoạt động', n('active') + n('expiring') + n('running'), 'var(--ok)')}${stat('Hết hạn', n('expired'), 'var(--wn)')}${stat('Đã khoá', n('revoked'), 'var(--bad)')}</div>
    <div class="row">${chips([['', 'Tất cả', all.length], ['active', 'Hoạt động', n('active') + n('expiring') + n('running')], ['running', 'Đang tính giờ', n('running')], ['paused', 'Tạm dừng', n('paused')], ['expiring', 'Sắp hết hạn', n('expiring')], ['expired', 'Hết hạn', n('expired')], ['revoked', 'Đã khoá', n('revoked')]])}<span class="sp"></span>${can('keys', 'create') && btn('new', '', '+ Tạo License Key', 'pri')}${can('keys','create') && btn('usageTest','','Thử 1 giờ · 0 đ')}</div>
    <div class="row">${search('Tìm KEY, khách hàng hoặc mã CPU')}${sel('cust', 'Khách', [['', 'Tất cả'], ...customers().map((c) => [c.id, c.name])])}${sel('dev', 'Thiết bị', [['', 'Tất cả'], ['none', 'Chưa gắn'], ['full', 'Đã đủ máy']])}${sel('exp', 'Hết hạn', [['', 'Mọi lúc'], ['1', '24 giờ'], ['7', '7 ngày'], ['30', '30 ngày']])}${btn('clear', '', 'Xoá lọc', 'bad')}</div>
    <div class="row"><span class="mut">Hiển thị ${list.length} / ${all.length} KEY · Đã chọn ${S.sel.size}</span><span class="sp"></span>${btn('hide', '', S.hide ? 'Hiện mã KEY' : 'Ẩn mã KEY')}${can('keys', 'export') && btn('xkeys', '', 'Xuất Excel', 'ok')}${can('keys', 'lock') && btn('bulk', '', 'Khoá hàng loạt', '', !S.sel.size)}</div>
    ${table([h`<th><input type="checkbox" data-act="all" aria-label="Chọn tất cả" ${list.length && list.every((k) => S.sel.has(k.id)) ? 'checked' : ''}></th>`, th('Mã KEY', 'key'), th('Khách hàng', 'cust'), th('Thời hạn', 'exp'), th('Thiết bị', 'dev'), th('Trạng thái', 'state'), th('Thao tác')], list.map((k, i) => {
      const dev = k.boundDevices || [], hs = health(k);
      return h`<tr><td><input type="checkbox" data-act="pick" data-id="${k.id}" aria-label="Chọn" ${S.sel.has(k.id) ? 'checked' : ''}></td>
      <td><b>${S.hide ? k.key.slice(0, 4) + '-••••-••••' : k.key}</b><div class="row"><span class="mut">#${i + 1}</span>${btn('copykey', k.id, 'Chép')}</div></td>
      <td>${k.label || '—'}${pinned.has(custId(k.label || '')) && h`<div class="mut">★ Đã ghim</div>`}</td>
      <td>${isHourly(k.key)?meterCell(k):k.isLifetime ? 'Vĩnh viễn' : h`${dt(k.expiresAt)}<div class="mut">${left(k.expiresAt || 0)}</div>`}</td>
      <td>${dev.length}/${k.maxDevices || 1} máy<div>${dev[0] && h`<span class="dev">${dev[0]}${dev.length > 1 ? ` +${dev.length - 1}` : ''}</span>`}</div>${k.lastUsedAt && h`<div class="mut">Gần nhất: ${dt(k.lastUsedAt)}</div>`}</td>
      <td><span class="tag ${hs}">● ${STATE_TEXT[hs]}</span></td>
      <td><div class="row" style="flex-wrap:nowrap">${can('keys', 'create') && btn('renew', k.id, '+ Gia hạn', 'pri', k.isLifetime)}${can('templates') && ibtn('msg', k.id, 'msg', 'Chép tin nhắn gửi khách')}${can('keys', 'unbind') && ibtn('unbind', k.id, 'unbind', 'Gỡ máy khỏi KEY', '', !dev.length)}${can('keys', 'lock') && ibtn('lock', k.id, k.status === 'revoked' ? 'unlock' : 'lock', k.status === 'revoked' ? 'Mở khoá KEY' : 'Khoá KEY', k.status === 'revoked' ? 'ok' : 'warn')}${can('keys', 'delete') && ibtn('delkey', k.id, 'trash', 'Xoá KEY (chỉ khi chưa gắn máy, chưa có khoản thu)', 'bad', dev.length > 0 || paidFor(k.key))}</div></td></tr>`;
    }))}`;
  },
  customers() {
    const list = customers().filter((c) => match(c.name, c.code, c.contact, ...c.keys.map((k) => k.key)) && (!S.f.nk || (S.f.nk === '1' ? c.keys.length === 1 : c.keys.length > 1)));
    return h`<div class="row">${search('Tìm tên, mã KH, liên hệ, mã KEY')}${sel('nk', 'Số KEY', [['', 'Tất cả'], ['1', '1 KEY'], ['2', 'Từ 2 KEY']])}${can('customers', 'edit') && btn('cust', '', '+ Thêm khách', 'pri')}${can('customers', 'export') && btn('xcust', '', 'Xuất Excel', 'ok')}</div>
    ${table([th('Khách hàng'), th('Liên hệ'), th('KEY'), th('Đã thu'), th('Thao tác')], list.map((c) => h`<tr><td>${c.pinned ? '★ ' : ''}<b>${c.name}</b><div class="mut">${c.code}</div></td><td>${c.contact || '—'}</td><td>${c.keys.length} KEY</td><td>${can('revenue') ? money(S.data.payments.filter((p) => !p.refunded && custId(p.customer || '') === c.id).reduce((a, p) => a + p.amount, 0)) : '—'}</td>
    <td><div class="row">${can('customers', 'hours') && btn('hours', c.id, '+ Giờ', 'pri', !c.keys.length)}${btn('ckeys', c.id, 'Xem KEY')}${can('revenue') && btn('history', c.id, 'Lịch sử mua')}${can('customers', 'edit') && h`${btn('cust', c.id, 'Sửa')}${btn('pin', c.id, c.pinned ? 'Bỏ ghim' : 'Ghim')}`}</div></td></tr>`))}`;
  },
  trials() {
    const all = S.data.trials, n = (s) => all.filter((t) => trialState(t) === s).length;
    const list = all.filter((t) => (!S.f.state || trialState(t) === S.f.state) && match(t.machineId || t.id, t.cpuLabel));
    return h`<div class="stats">${stat('Tổng máy', all.length)}${stat('Đang dùng thử', n('active'), 'var(--ok)')}${stat('Đã hết giờ', n('expired'), 'var(--wn)')}${stat('Đã khoá', n('blocked'), 'var(--bad)')}</div>
    ${chips([['', 'Tất cả', all.length], ['active', 'Đang dùng thử', n('active')], ['expired', 'Hết giờ', n('expired')], ['blocked', 'Đã khoá', n('blocked')]])}<div class="row">${search('Tìm theo mã máy hoặc cấu hình')}</div>
    ${table([th('Máy'), th('Hạn'), th('Trạng thái'), th('Thao tác')], list.map((t) => h`<tr><td><b>${t.machineId || t.id}</b><div class="mut">${t.cpuLabel}</div></td><td>${dt(t.expiresAt)}<div class="mut">${left(t.expiresAt || 0)}</div></td><td><span class="tag ${trialState(t)}">${STATE_TEXT[trialState(t)]}</span></td>
    <td><div class="row">${can('trials', 'time') && h`${btn('ttime', t.id, 'Thời gian')}${btn('treset', t.id, 'Reset 1h')}`}${can('trials', 'create') && can('keys', 'create') && btn('new', t.id, 'Tạo KEY', 'pri')}${can('trials', 'lock') && btn('tblock', t.id, t.blocked ? 'Mở khoá' : 'Khoá máy', t.blocked ? 'ok' : 'warn')}${S.sup && btn('tdel', t.id, 'Xoá', 'bad')}</div></td></tr>`))}`;
  },
  revenue() {
    const mine = S.data.payments.filter((p) => S.sup || p.by === S.user.uid);
    const months = [...new Set(mine.map((p) => ym(p.at)))].sort().reverse();
    const list = mine.filter((p) => (!S.f.month || ym(p.at) === S.f.month) && (!S.f.acc || p.byEmail === S.f.acc) && match(p.customer, p.key, p.byEmail)).sort((a, b) => b.at - a.at);
    const ok = list.filter((p) => !p.refunded);
    return h`<div class="stats">${stat('Doanh thu đã ghi nhận', money(ok.reduce((a, p) => a + p.amount, 0)))}${stat('Số khoản thu', ok.length, 'var(--ok)')}${stat('Tổng giờ khách đã mua', ok.reduce((a, p) => a + (p.hours || 0), 0) + ' giờ', 'var(--wn)')}${stat('Đã hoàn tiền', money(list.filter((p) => p.refunded).reduce((a, p) => a + p.amount, 0)), 'var(--bad)')}</div>
    <div class="row">${search('Tìm khách, KEY, người thu')}${sel('month', 'Tháng', [['', 'Tất cả'], ...months.map((m) => [m, m])])}${sel('acc', 'Tài khoản', [['', 'Tất cả'], ...[...new Set(mine.map((p) => p.byEmail))].map((e) => [e, e])])}<span class="sp"></span>${btn('xrev', '', 'Xuất Excel', 'ok')}${btn('addpay', '', '+ Ghi nhận khoản thu', 'pri')}</div>
    ${table([th('Ngày'), th('Khách hàng'), th('KEY'), th('Loại'), th('Số giờ'), th('Thành tiền'), th('Người thu'), th('Thao tác')], list.map((p) => h`<tr><td>${dt(p.at)}</td><td>${p.customer || '—'}</td><td>${p.key}</td><td>${kind(p)}</td><td>${p.lifetime ? 'Vĩnh viễn' : p.hours + ' giờ'}</td><td>${p.refunded ? h`<s>${money(p.amount)}</s> <span class="tag expired">Hoàn tiền</span>` : money(p.amount)}</td><td>${p.byEmail}</td><td>${S.sup && h`<div class="row">${!p.refunded && btn('refund', p.id, 'Hoàn tiền')}${btn('delpay', p.id, 'Xoá khoản thu', 'bad')}</div>`}</td></tr>`))}`;
  },
  sales() {
    const by = Object.create(null);
    for(const u of [S.user,...(S.sup?S.data.admins:[])])if(u.email)by[u.email]={n:0,h:0,a:0};
    S.data.payments.filter((p) => !p.refunded && (S.sup || p.by === S.user.uid) && (!S.f.month || ym(p.at) === S.f.month)).forEach((p) => { const r = (by[p.byEmail] ||= { n: 0, h: 0, a: 0 }); r.n++; r.h += p.hours || 0; r.a += p.amount; });
    const months = [...new Set(S.data.payments.map((p) => ym(p.at)))].sort().reverse();
    return h`<div class="row">${sel('month', 'Tháng', [['', 'Tất cả'], ...months.map((m) => [m, m])])}</div>${table([th('Hạng'), th('Người thu'), th('Số khoản'), th('Số giờ đã bán'), th('Doanh số'),th('Thao tác')], Object.entries(by).sort((a, b) => b[1].a - a[1].a).map(([e, r], i) => h`<tr><td><b>${i + 1}</b></td><td>${e}</td><td>${r.n}</td><td>${r.h}</td><td><b>${money(r.a)}</b></td><td>${btn('salesdetail',e,'Chi tiết','pri')}</td></tr>`))}`;
  },
  pricing() {
    return h`<div class="row"><span class="mut">Giá mới chỉ áp dụng cho giao dịch từ lúc lưu.</span><span class="sp"></span>${can('pricing', 'add') && btn('plan', '', '+ Thêm gói', 'pri')}</div>
    ${table([th('Gói'), th('Thời hạn'), th('Giá bán'), th('Thao tác')], [...S.data.plans].sort((a, b) => (a.hours || 9e9) - (b.hours || 9e9)).map((p) => h`<tr><td>${p.name}</td><td>${p.hours ? durText(p.hours) : 'Vĩnh viễn'}</td><td><b>${money(p.price)}</b></td><td><div class="row">${can('pricing', 'edit') && btn('plan', p.id, 'Sửa')}${can('pricing', 'delete') && btn('delplan', p.id, 'Xoá', 'bad')}</div></td></tr>`), 'Chưa có gói giá — bấm "Thêm gói"')}
    ${S.sup && h`<h2>Lịch sử giá</h2>${table([th('Thời gian'), th('Gói'), th('Giá cũ'), th('Giá mới'), th('Người sửa')], [...S.data.priceHistory].sort((a, b) => b.at - a.at).map((p) => h`<tr><td>${dt(p.at)}</td><td>${p.name}</td><td>${money(p.from)}</td><td>${money(p.to)}</td><td>${p.by}</td></tr>`))}`}`;
  },
  perms() {
    const m = S.data.admins.find((a) => a.id === S.member);
    if (m) {
      const p = m.perms || DEFAULT_PERMS;
      return h`<div class="row">${btn('back', '', '‹ Quay lại')}</div><div class="card row"><b>${m.email}</b><span class="mut">Admin phụ</span><span class="sp"></span>${btn('sendreset', m.id, 'Gửi link đặt mật khẩu')}${btn('revoke', m.id, 'Thu hồi quyền', 'bad')}</div>
      <form class="card" data-form="perms"><h2>Quyền được dùng</h2>${Object.entries(MATRIX).map(([sec, acts]) => h`<div class="row" style="padding:9px 0;border-top:1px solid var(--soft)"><b style="width:110px">${PAGES.find((x) => x[0] === sec)[1]}</b>${Object.entries(acts).map(([a, t]) => h`<label class="row"><input type="checkbox" name="${sec}.${a}" ${p[sec]?.[a] ? 'checked' : ''}>${t}</label>`)}</div>`)}<p class="mut">Tắt "Xem" sẽ ẩn mục và tắt mọi quyền trong mục. Quyền này ẩn/hiện nút trên trang; muốn chặn cả ở máy chủ cần siết Firestore Rules.</p><button class="btn pri">Lưu quyền</button></form>`;
    }
    return h`${S.data.accessRequests.map((r) => h`<div class="card row"><b>Yêu cầu truy cập</b><span>${r.email}</span><span class="sp"></span>${btn('dismiss', r.id, 'Bỏ qua')}${btn('grant', r.id, 'Cấp quyền', 'pri')}</div>`)}
    <div class="row"><span class="mut">Super Admin cố định: ${SUPERS.join(', ')}</span><span class="sp"></span>${btn('staff', '', '+ Thêm nhân viên', 'pri')}</div>
    ${table([th('Tài khoản'), th('Vai trò'), th('Thao tác')], S.data.admins.map((a) => h`<tr><td>${a.email || a.id}</td><td>${a.role === 'superadmin' ? 'Super Admin' : 'Admin phụ'}</td><td>${a.role !== 'superadmin' && h`<div class="row">${btn('member', a.id, 'Phân quyền', 'pri')}${btn('revoke', a.id, 'Thu hồi', 'bad')}</div>`}</td></tr>`))}`;
  },
  templates() {
    const text = S.data.settings.find((s) => s.id === 'template')?.text || TPL;
    const sample = S.data.licenses[0];
    return h`<div class="stats"><form class="card" data-form="tpl"><h2>Mẫu tin nhắn</h2><textarea class="tpl" name="text" ${can('templates', 'edit') ? '' : 'readonly'}>${text}</textarea><p class="mut">Biến: {key} {customer} {duration} {devices}</p>${can('templates', 'edit') && h`<div class="row"><button class="btn pri">Lưu mẫu</button><button type="button" class="btn" data-act="tplreset">Khôi phục mặc định</button></div>`}</form>
    <div class="card"><h2>Xem trước</h2><pre>${sample ? message(sample) : text}</pre></div></div>`;
  },
  logs() {
    const since = S.f.days ? Date.now() - Number(S.f.days) * DAY : 0;
    return h`<div class="row">${search('Tìm hành động, tài khoản')}${sel('days', 'Thời gian', [['', 'Tất cả'], ['1', '24 giờ'], ['7', '7 ngày'], ['30', '30 ngày']])}${sel('lacc', 'Tài khoản', [['', 'Tất cả'], ...[...new Set(S.data.auditLog.map((l) => l.by))].map((e) => [e, e])])}</div>${table([th('Thời gian'), th('Hoạt động'), th('Tài khoản')], S.data.auditLog.filter((l) => l.at >= since && (!S.f.lacc || l.by === S.f.lacc) && match(l.action, l.by)).sort((a, b) => b.at - a.at).slice(0, 200).map((l) => h`<tr><td>${dt(l.at)}</td><td>${l.action}</td><td>${l.by}</td></tr>`))}`;
  },
};

function loginView() {
  return h`<form class="login card" data-form="login"><h1>Anti AI Photo · Admin V3</h1><div class="mut">Đăng nhập tài khoản Admin V2 để xem dữ liệu thật.</div><a href="./?usageTest=1" style="color:var(--ac)">Tạo KEY thử trên EXE đang dùng</a>${S.err && h`<div class="tag expired" style="white-space:normal">${S.err}</div>`}
  ${S.user ? h`<div class="mut">UID: ${S.user.uid}</div>${btn('out', '', 'Đăng xuất')}` : h`<input name="email" type="email" placeholder="Email" autocomplete="username" required><input name="password" type="password" placeholder="Mật khẩu" autocomplete="current-password" required><button class="btn pri">Đăng nhập</button><button type="button" class="btn" data-act="google">Đăng nhập với Google</button><button type="button" class="btn" data-act="forgot">Quên mật khẩu</button>`}</form>`;
}

function render() {
  if (!S.ready) { $('#app').innerHTML = '<p style="padding:24px">Đang tải…</p>'; return; }
  if (!S.admin) { $('#app').innerHTML = loginView().s; $('#modal').innerHTML = ''; shown = null; return; }
  if (!allowed(S.page)) S.page = PAGES.find((p) => allowed(p[0]))?.[0] || 'keys';
  const focus = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  const count = { keys: S.data.licenses.length, trials: S.data.trials.length, perms: S.data.accessRequests.length || '' };
  let group = '';
  const menu = PAGES.map(([id, label, , g]) => { if (g) group = g; if (!allowed(id)) return ''; const head = group; group = ''; return h`${head && h`<div class="group">${head}</div>`}<button class="menu ${S.page === id ? 'on' : ''}" data-act="page" data-id="${id}">${ic(id)}<span>${label}</span>${count[id] !== undefined && count[id] !== '' && h`<i>${count[id]}</i>`}</button>`; });
  $('#app').innerHTML = h`<div class="banner"><b>ADMIN V3 · FIREBASE THẬT</b> Thao tác bán key sẽ ghi doanh thu.</div><div class="shell"><aside><div class="brand"><div class="logo">${ic('perms')}</div><div><b>Anti AI Photo</b><small>ADMIN V3</small></div></div>${menu}
  <div class="foot"><button class="btn" data-act="theme">Sáng / Tối</button><div>${['#2563eb', '#0d8a72', '#7c4fd6'].map((c) => h`<button class="dot" style="background:${c}" data-act="accent" data-id="${c}" aria-label="Đổi màu nút"></button>`)}</div><div class="who">${S.user.email}</div></div></aside>
  <main><div class="row"><div><h1>${PAGES.find((p) => p[0] === S.page)[2]}</h1><div class="mut">Cập nhật lúc ${dt(S.at)}</div></div><span class="sp"></span>${S.sup && btn('backup', '', 'Sao lưu JSON', 'top blue')}${btn('refresh', '', 'Làm mới', 'top teal')}${btn('pass', '', 'Đổi mật khẩu', 'top violet')}${btn('out', '', 'Thoát', 'top rose')}</div>
  ${S.err && h`<div class="card tag expired" style="white-space:normal">${S.err}</div>`}
  ${S.missing.length > 0 && h`<div class="card tag expiring" style="white-space:normal">Chưa đọc được: ${S.missing.join(', ')}. Kiểm tra quyền Firebase. Nếu thiếu licenseUsage, cần thêm quy tắc trong v2/usage.rules.</div>`}
  ${VIEW[S.page]()}</main></div>`.s;
  if (focus === 'q') { const q = $('#q'); q?.focus(); q?.setSelectionRange(pos, pos); }
  renderDialog();
}

/* ---------- dialogs ---------- */
function open(d) { S.dlg = d; renderDialog(); }
function close() { S.dlg = null; renderDialog(); }
let shown = null;
function renderDialog() {
  const d = S.dlg;
  if (d === shown) return;
  shown = d;
  setTimeout(() => d && sync($('#modal form')), 0);
  $('#modal').innerHTML = d ? h`<div class="ov"><form class="dlg ${d.wide ? 'wide' : ''}" data-form="dlg" role="dialog" aria-modal="true"><h2>${d.title}</h2>${d.body}<div class="row"><span class="sp"></span><button type="button" class="btn" data-act="close">${d.ok ? 'Huỷ' : 'Đóng'}</button>${d.ok && h`<button class="btn ${d.cls || 'pri'}">${d.ok}</button>`}</div></form></div>`.s : '';
}
const field = (label, name, value = '', attrs = '') => h`<label>${label}<input name="${name}" value="${value}" ${new Safe(attrs)}></label>`;
const confirmDlg = (title, text, ok, fn, cls = 'bad', reason = false) => open({ title, body: h`<p>${text}</p>${reason && field('Lý do (bắt buộc)', 'reason', '', 'required')}`, ok, cls, submit: fn });

// Hours and money are linked both ways; every added hour produces a payment.
const planDuration=p=>p.hours===0?'Vĩnh viễn':p.hours%24===0? (p.hours/24)+' ngày':p.hours+' giờ';
function sortedPlans(){return [...S.data.plans].sort((a,b)=>(a.order??Infinity)-(b.order??Infinity)||(a.hours||Infinity)-(b.hours||Infinity));}
function timeFields() {
  const plans=sortedPlans().filter(p=>p.price>0);
  if(!plans.length)return h`<p class="tag expiring">Chưa có gói bán. Kiểm tra Bảng giá.</p>`;
  return h`<div class="row">${plans.map(p=>h`<button type="button" class="btn chip" data-act="dur" data-id="${p.id}">${p.name}</button>`)}</div>
    <input type="hidden" name="pack" value="${plans[0].id}">
    <div><span class="mut" data-unit>Số giờ sử dụng</span><div class="row" style="flex-wrap:nowrap"><button type="button" class="btn sq" data-act="step" data-id="-1">−</button><input name="hours" aria-label="Số giờ" inputmode="numeric" value="1" style="flex:1;text-align:center"><button type="button" class="btn sq" data-act="step" data-id="1">+</button></div></div>
    ${field('Số tiền (đ)', 'amount', num(plans[0].price), 'inputmode="numeric" style="font-size:20px;font-weight:700;color:var(--ac)"')}
    <p class="mut" data-sum aria-live="polite"></p>`;
}
function sync(f,from) {
  if(!f?.pack)return;
  const key=f.key?.value;
  const eligible=p=>!key || isHourly(key)===(p.hours===1);
  const choices=sortedPlans().filter(p=>p.price>0 && eligible(p));
  let p=choices.find(p=>p.id===f.pack.value);
  if(!p){p=choices[0]; f.pack.value=p?.id||''; from='plan'}
  const hourly=p?.hours===1;
  const out=f.querySelector('[data-sum]');
  f.querySelectorAll('[data-act="dur"]').forEach(b=>{
    b.disabled=!choices.some(plan=>plan.id===b.dataset.id);
    b.classList.toggle('on',p?.id===b.dataset.id);
  });
  f.querySelectorAll('[data-act="step"]').forEach(b=>b.disabled=!hourly);
  f.hours.readOnly=f.amount.readOnly=!hourly;
  if(!p){f.hours.value=f.amount.value='';out.textContent='Chưa có gói phù hợp. KEY theo giờ và KEY theo ngày cần cấp riêng.';return}
  f.querySelector('[data-unit]').textContent=hourly?'Số giờ sử dụng':'Thời hạn gói';
  if(hourly){
    if(from==='plan')f.hours.value='1';
    if(from==='amount'){
      const a=digits(f.amount.value);
      f.amount.value=num(a);
      f.hours.value=Math.floor(a/p.price)||'';
    }else if(from==='hours'||from==='plan'){
      const n=Math.min(MAXH,digits(f.hours.value));
      f.hours.value=n||'';f.amount.value=num(n*p.price);
    }
  }else{
    f.hours.value=durText(p.hours,p.hours===0);
    f.amount.value=num(p.price);
  }
  if(f.max){if(hourly)f.max.value='1';f.max.readOnly=hourly}
  const qty=f.qty&&!norm(f.custom.value)?Math.min(20,Math.max(1,digits(f.qty.value))):1;
  try {
    const q=readTime({pack:p.id,hours:f.hours.value,amount:f.amount.value,key});
    out.textContent=(hourly?q.hours+' giờ sử dụng':p.name)+' · Thu '+money(q.amount*qty)+' · '+S.user.email+
      (hourly?' · Nhân viên bấm Bắt đầu và Tạm dừng trên web. Đóng EXE không tự dừng tính giờ.':'');
  }catch(e){out.textContent=e.message}
}
function readTime(v) {
  const p=S.data.plans.find(p=>p.id===v.pack);
  const q=quote(p,digits(v.hours));
  if(q.amount!==digits(v.amount))throw Error('Số tiền cần khớp với giá bán và số giờ nguyên.');
  if(v.key && isHourly(v.key)!==(q.billing==='usage'))throw Error('Cần tạo KEY riêng cho loại gói này.');
  if(q.billing==='usage' && S.missing.includes(USAGE_COLLECTION))throw Error('Chưa có quyền đọc số giờ. Kiểm tra Firestore Rules cho licenseUsage.');
  return q;
}
const saveError = (e) => (e?.code === 'permission-denied' ? new Error('Firestore từ chối. Chưa lưu KEY và khoản thu — kiểm tra đã Publish Rules mới.') : e);
function createDialog(machine = '') {
  open({ title: 'Tạo License Key mới', ok: 'Tạo key', body: h`<b>1. Mã máy (bắt buộc)</b>${field('Mã CPU máy *', 'machine', machine, 'required placeholder="VD: CPU-XXXX-XXXX"')}
    <b>2. Thông tin khách (không bắt buộc)</b>${field('Tên khách hàng', 'label', '', 'maxlength="120" list="cl"')}<datalist id="cl">${customers().map((c) => h`<option value="${c.name}"></option>`)}</datalist>
    <div class="row">${field('Số điện thoại', 'phone', '', 'maxlength="30" inputmode="tel"')}${field('Email', 'email', '', 'type="email" maxlength="120"')}</div>
    <b>3. Dùng trong bao lâu?</b>${timeFields()}
    <b>4. Mấy máy, mấy key?</b><div class="row">${field('Mỗi key dùng trên mấy máy', 'max', 1, 'type="number" min="1" max="20"')}${field('Cần tạo mấy key', 'qty', 1, 'type="number" min="1" max="20"')}</div>${field('Tự đặt mã key (không bắt buộc)', 'custom')}
    <p class="mut">KEY giờ sử dụng có tiền tố AAP-HR-V3-. Không nhập tên: hệ thống tự đặt noname_1, noname_2… và cấp mã KH.</p>`,
  submit: (v) => { let summary = ''; return run(async () => {
    const t = readTime(v), custom = norm(v.custom), bound = v.machine.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{8,64}$/.test(bound)) throw new Error('Mã CPU không hợp lệ (8–64 ký tự A-Z, 0-9, -, _).');
    if (custom && !/^[A-Z0-9_-]{6,40}$/.test(custom)) throw new Error('Mã key tuỳ chỉnh không hợp lệ (6–40 ký tự A-Z, 0-9, -, _).');
    const label = v.label.trim() || 'noname_' + (1 + Math.max(0, ...S.data.licenses.map((k) => Number(/^noname_(\d+)$/.exec(k.label || '')?.[1]) || 0)));
    const qty = custom ? 1 : Math.min(20, Math.max(1, digits(v.qty) || 1));
    const hourly=t.billing==='usage';
    if(hourly && digits(v.max)!==1)throw Error('Mỗi KEY giờ sử dụng dành cho 1 máy.');
    if(!hourly && isHourly(custom))throw Error('Tiền tố '+PREFIX+' dành riêng cho KEY giờ sử dụng.');
    if(hourly && custom===PREFIX)throw Error('Cần nhập mã sau tiền tố '+PREFIX);
    if(hourly && custom && !isHourly(custom) && custom.length+PREFIX.length>40)throw Error('Mã tuỳ chỉnh quá dài khi thêm '+PREFIX);
    const made = [], ops = [], items=[];
    for (let i = 0; i < qty; i++) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const part = () => [...crypto.getRandomValues(new Uint8Array(4))].map((b) => chars[b % 32]).join('');
      const key = hourly ? (isHourly(custom)?custom:PREFIX+(custom||[part(),part(),part(),part()].join('-'))) : custom || `AAP-${part()}-${part()}-${part()}`;
      if (await store.get('licenses', key)) throw new Error(`Key "${key}" đã tồn tại.`);
      const license={ key, label, status: 'active', isLifetime: t.lifetime, expiresAt: t.lifetime ? null : TS(hourly ? 0 : Date.now() + t.hours * HOUR), durationDays: Math.floor(t.hours / 24), maxDevices: Math.min(20, Math.max(1, digits(v.max) || 1)), boundDevices: [bound], activatedAt: null, lastUsedAt: null, createdBy: S.user.uid, createdAt: NOW, updatedAt: NOW };
      const payment=payOp({key,customer:label,...t,operation:'create'});
      if(hourly)items.push({license,payment});
      else ops.push(['set','licenses',key,license],payment);
      made.push(key);
    }
    await (hourly?store.createUsage(items,t):store.batch(ops)).catch(e=>{throw saveError(e)});
    const contact = [v.phone.trim(), v.email.trim()].filter(Boolean).join(' · ');
    if (contact) await store.set('customers', custId(label), { name: label, contact: contact.slice(0, 200), pinned: false }).catch(() => toast('Đã tạo key, nhưng chưa lưu được liên hệ khách.'));
    summary = `Đã tạo ${made.length} key cho ${label} · ${t.billing==='usage'?t.hours+' giờ sử dụng':durText(t.hours, t.lifetime)} · ${money(t.amount * made.length)}`;
    setTimeout(() => open({ title: `Đã tạo ${made.length} key`, body: h`<pre>${made.join('\n')}</pre><p>${summary}</p>` }), 0);
  }, () => summary); } });
}
function renewDialog(keys) {
  const usable = keys.filter((k) => !k.isLifetime);
  if (!usable.length) return toast('Các KEY này đã là Vĩnh viễn.');
  open({ title: 'Cộng giờ cho khách', ok: 'Cộng giờ', body: h`<label>KEY<select name="key">${usable.map((k) => h`<option value="${k.id}">${k.key} · ${isHourly(k.key)?term(k):left(k.expiresAt||0)+' ('+dt(k.expiresAt)+')'}</option>`)}</select></label>${timeFields(1)}`,
  submit: (v) => { let summary = ''; return run(async () => {
    const k = await store.get('licenses', v.key), t = readTime(v);
    if (!k) throw new Error('Không tìm thấy KEY.');
    if (k.isLifetime) throw new Error('KEY đã là Vĩnh viễn.');
    const payment=payOp({key:k.key,customer:k.label||'',...t,operation:'renew'});
    if(isHourly(k.key)){
      await changeUsage(k.key,'credit',{sale:t,payment});
      summary='Đã nạp '+t.hours+' giờ sử dụng cho '+k.key+' · '+money(t.amount);
      return;
    }
    const patch = t.lifetime ? { isLifetime: true, expiresAt: null, durationDays: 0, updatedAt: NOW }
      : { isLifetime: false, expiresAt: TS(Math.max(Date.now(), k.expiresAt || 0) + t.hours * HOUR), durationDays: Math.min(36500, (k.durationDays || 0) + Math.round(t.hours / 24)), updatedAt: NOW };
    await store.batch([['update', 'licenses', k.id, patch], payment]).catch((e) => { throw saveError(e); });
    summary = `Đã cộng ${t.billing==='usage'?t.hours+' giờ sử dụng':durText(t.hours, t.lifetime)} cho ${k.key} · ${money(t.amount)}`;
  }, () => summary); } });
}
// Money received for a key whose time was already given (does not change the key).
function paymentDialog() {
  open({ title: 'Ghi nhận khoản thu', ok: 'Lưu khoản thu', body: h`<p class="mut">Chỉ ghi tiền, không cộng giờ. Dùng cho KEY đã cấp giờ nhưng chưa ghi thu.</p><label>KEY<select name="key">${S.data.licenses.map((k) => h`<option value="${k.id}">${k.key} · ${k.label || '—'}</option>`)}</select></label>${timeFields(1)}`,
  submit: (v) => run(async () => { const k = await store.get('licenses', v.key), t = readTime(v); await store.batch([payOp({key:k.key,customer:k.label||'',...t,operation:'receipt'})]); }, 'Đã lưu khoản thu') });
}

/* ---------- actions ---------- */
const byId = (c, id) => S.data[c].find((x) => x.id === id);
const setTrial = (id, patch, msg) => run(() => store.update('trials', id, { ...patch, updatedAt: NOW }), msg);
const ACT = {
  usageTest, startUsage:id=>controlUsage(id,true), pauseUsage:id=>controlUsage(id,false),
  dur:id=>{const f=$('#modal form');f.pack.value=id;sync(f,'plan')},
  step:id=>{const f=$('#modal form');if(f.hours.readOnly)return;f.hours.value=Math.max(1,digits(f.hours.value)+Number(id));sync(f,'hours')},
  page: (id) => { S.page = id; S.q = ''; S.f = {}; S.sel.clear(); S.member = null; render(); },
  chip: (id) => { S.f.state = id; render(); },
  clear: () => { S.q = ''; S.f = {}; render(); },
  sort: (id) => { const [c, d] = S.sort[S.page] || []; S.sort[S.page] = [id, c === id ? -d : 1]; render(); },
  close, refresh: () => load().then(() => toast('Đã làm mới dữ liệu')),
  hide: () => { S.hide = !S.hide; render(); },
  theme: () => setPref('theme', document.documentElement.dataset.theme === 'dark' ? '' : 'dark'),
  accent: (c) => setPref('accent', c),
  out: () => store.signOut(),
  google: () => signin(() => store.google()),
  forgot: async () => { const e = $('[name=email]').value.trim(); if (!e) return toast('Nhập email trước.'); try { await store.reset(e); } catch { /* do not reveal whether the account exists */ } toast('Nếu email có tài khoản, thư đặt lại mật khẩu đã được gửi.'); },
  pick: (id) => { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); render(); },
  all: () => { const l = keyList(), on = l.every((k) => S.sel.has(k.id)); S.sel = new Set(on ? [] : l.map((k) => k.id)); render(); },
  copykey: (id) => copy(byId('licenses', id).key),
  msg: (id) => copy(message(byId('licenses', id))),
  addpay: () => paymentDialog(),
  history: (id) => {
    const c = customers().find((x) => x.id === id), list = S.data.payments.filter((p) => custId(p.customer || '') === id && (S.sup || p.by === S.user.uid)).sort((a, b) => b.at - a.at), ok = list.filter((p) => !p.refunded);
    open({ title: `Lịch sử mua · ${c.name} (${c.code})`, wide: true, body: h`<p><b>Tổng đã mua: ${ok.reduce((a, p) => a + (p.hours || 0), 0)} giờ · Tổng đã trả: ${money(ok.reduce((a, p) => a + p.amount, 0))}</b></p>${table([th('Ngày'), th('Mã key'), th('Loại'), th('Số giờ'), th('Số tiền'), th('Người cộng')], list.map((p) => h`<tr><td>${dt(p.at)}</td><td>${p.key}</td><td>${kind(p)}${p.refunded ? ' (hoàn tiền)' : ''}</td><td>${p.lifetime ? 'Vĩnh viễn' : p.hours + ' giờ'}</td><td>${money(p.amount)}</td><td>${p.byEmail}</td></tr>`))}` });
  },
  new: (id) => createDialog(id ? byId('trials', id)?.machineId || id : ''),
  renew: (id) => renewDialog([byId('licenses', id)]),
  unbind: (id) => confirmDlg('Gỡ máy khỏi KEY?', (byId('licenses', id).boundDevices || []).join(', ') + ' — máy này phải kích hoạt lại mới dùng được.', 'Gỡ máy', () => run(() => updateLicense(id,'unbind',{boundDevices:[]}), `Đã gỡ máy khỏi ${id}`), 'warn'),
  lock: (id) => {
    const off = byId('licenses', id).status === 'revoked';
    confirmDlg(off ? 'Mở khoá KEY này?' : 'Khoá KEY này?', off ? id + (isHourly(id)?' sẽ trở về trạng thái tạm dừng.':' sẽ dùng lại được.') : id + ' sẽ ngừng dùng được, có thể mở lại.', off ? 'Mở khoá' : 'Khoá KEY', (v) => run(() => updateLicense(id,off?'unlock':'lock',{status:off?'active':'revoked'}), `${off ? 'Đã mở khoá' : 'Đã khoá'} ${id}${v.reason ? ' · ' + v.reason : ''}`), off ? 'ok' : 'warn', !off);
  },
  bulk: () => { const ids = [...S.sel]; confirmDlg('Khoá hàng loạt?', `Khoá ${ids.length} KEY đã chọn.`, 'Khoá các KEY', () => run(async () => { for (const id of ids) await updateLicense(id,'lock',{status:'revoked'}); S.sel.clear(); }, `Đã khoá ${ids.length} KEY`)); },
  delkey: (id) => confirmDlg('Xoá vĩnh viễn KEY?', id + ' — không thể hoàn tác.', 'Xoá KEY', (v) => run(() => isHourly(id)?changeUsage(id,'delete'):store.del('licenses',id), `Đã xoá ${id} · ${v.reason}`), 'bad', true),
  xkeys: () => csv('license-key', [['Mã KEY', 'Khách', 'Trạng thái', 'Hết hạn', 'Số máy', 'Thiết bị'], ...keyList().map((k) => [k.key, k.label, STATE_TEXT[health(k)], term(k), k.maxDevices, (k.boundDevices || []).join(' ')])]),
  cust: (id) => {
    const c = customers().find((x) => x.id === id);
    open({ title: c ? 'Sửa khách hàng' : 'Thêm khách hàng', ok: 'Lưu', body: h`${field('Tên khách', 'name', c?.name || '', `required maxlength="120" ${c ? 'readonly' : ''}`)}${field('Liên hệ (SĐT / email)', 'contact', c?.contact || '', 'maxlength="200"')}`,
      submit: (v) => run(() => store.set('customers', custId(v.name), { name: v.name.trim(), contact: v.contact.trim(), pinned: !!c?.pinned }), 'Đã cập nhật khách hàng') });
  },
  pin: (id) => { const c = customers().find((x) => x.id === id); run(() => store.set('customers', id, { name: c.name, contact: c.contact, pinned: !c.pinned }), 'Đã cập nhật ghim'); },
  hours: (id) => renewDialog(customers().find((x) => x.id === id).keys),
  ckeys: (id) => { const c = customers().find((x) => x.id === id); open({ title: 'KEY của khách: ' + c.name, wide: true, body: table([th('Mã KEY'), th('Thời hạn'), th('Thiết bị'), th('Trạng thái')], c.keys.map((k) => h`<tr><td><b>${k.key}</b></td><td>${term(k)}</td><td>${(k.boundDevices || []).length}/${k.maxDevices || 1}</td><td><span class="tag ${health(k)}">${STATE_TEXT[health(k)]}</span></td></tr>`)) }); },
  xcust: () => csv('khach-hang', [['Khách', 'Liên hệ', 'Số KEY'], ...customers().map((c) => [c.name, c.contact, c.keys.length])]),
  ttime: (id) => open({ title: 'Đổi thời gian dùng thử', ok: 'Áp dụng', body: field('Số phút cộng thêm (số âm để trừ)', 'min', 60, 'type="number" required'), submit: (v) => setTrial(id, { expiresAt: TS(Math.max(Date.now(), byId('trials', id).expiresAt || 0) + Number(v.min) * 6e4) }, `Đã đổi giờ máy ${id}`) }),
  treset: (id) => confirmDlg('Đặt lại 1 giờ dùng thử?', 'Hạn mới được tính từ bây giờ.', 'Đặt lại', () => setTrial(id, { expiresAt: TS(Date.now() + HOUR), blocked: false }, `Đã đặt lại 1 giờ cho ${id}`), 'warn'),
  tblock: (id) => { const b = !byId('trials', id).blocked; confirmDlg(b ? 'Khoá máy dùng thử?' : 'Mở khoá máy?', id, b ? 'Khoá máy' : 'Mở khoá', () => setTrial(id, { blocked: b }, `${b ? 'Đã khoá' : 'Đã mở khoá'} máy ${id}`), b ? 'warn' : 'ok'); },
  tdel: (id) => confirmDlg('Xoá máy dùng thử?', id + ' — máy có thể được dùng thử lại.', 'Xoá', () => run(() => store.del('trials', id), `Đã xoá máy ${id}`)),
  refund: (id) => confirmDlg('Ghi nhận hoàn tiền?', 'Khoản thu này sẽ bị trừ khỏi doanh thu.', 'Hoàn tiền', () => run(() => store.update('payments', id, { refunded: true }), 'Đã ghi hoàn tiền'), 'warn'),
  delpay: (id) => confirmDlg('Xoá khoản thu?', money(byId('payments', id).amount) + ' — tổng doanh thu sẽ giảm tương ứng.', 'Xoá khoản thu', () => run(() => store.del('payments', id), 'Đã xoá khoản thu')),
  xrev: () => csv('doanh-thu', [['Ngày', 'Khách', 'KEY', 'Giờ', 'Tiền', 'Người thu', 'Hoàn tiền'], ...S.data.payments.filter((p) => S.sup || p.by === S.user.uid).map((p) => [dt(p.at), p.customer, p.key, p.hours, p.amount, p.byEmail, p.refunded ? 'Có' : ''])]),
  plan: (id) => {
    const p = byId('plans', id);
    open({ title: p ? 'Sửa gói giá' : 'Thêm gói giá', ok: 'Lưu', body: h`${field('Tên gói', 'name', p?.name || '', 'required maxlength="60"')}${field('Số giờ (0 = Vĩnh viễn)', 'hours', p?.hours ?? 720, 'type="number" min="0" required')}${field('Giá bán (đ)', 'price', p?.price ?? 0, 'type="number" min="0" required')}`,
      submit: (v) => run(async () => {
        await store.set('plans', id || uid(), { name: v.name.trim(), hours: Number(v.hours), price: Number(v.price) });
        if (p && p.price !== Number(v.price)) { try { await store.set('priceHistory', uid(), { name: v.name, from: p.price, to: Number(v.price), by: S.user.email, at: NOW }); } catch { /* optional */ } }
      }, p ? 'Đã cập nhật gói' : 'Đã thêm gói') });
  },
  delplan: (id) => confirmDlg('Xoá gói giá?', 'Gói không còn dùng cho giao dịch mới. Doanh thu cũ giữ nguyên.', 'Xoá gói', () => run(() => store.del('plans', id), 'Đã xoá gói giá')),
  tplreset: () => run(() => store.set('settings', 'template', { text: TPL }), 'Đã khôi phục mẫu mặc định'),
  member: (id) => { S.member = id; render(); }, back: () => { S.member = null; render(); },
  grant: (id) => { const r = byId('accessRequests', id); run(async () => { await store.set('admins', id, { email: r.email, role: 'admin', addedBy: S.user.uid, createdAt: NOW }); await store.del('accessRequests', id); }, `Đã cấp quyền cho ${r.email}`); },
  dismiss: (id) => run(() => store.del('accessRequests', id), 'Đã bỏ qua yêu cầu'),
  revoke: (id) => confirmDlg('Thu hồi quyền Admin?', (byId('admins', id).email || id) + ' sẽ không vào được trang quản trị nữa.', 'Thu hồi quyền', () => { S.member = null; run(() => store.del('admins', id), 'Đã thu hồi quyền'); }),
  staff: () => open({ title: 'Thêm nhân viên', ok: 'Tạo và gửi link', body: h`${field('Email đăng nhập', 'email', '', 'type="email" required')}<p class="mut">Hệ thống gửi link đặt mật khẩu và xác minh email. Admin không biết mật khẩu.</p>`,
    submit: (v) => run(async () => { const email = v.email.trim().toLowerCase(); const id = await store.createAccount(email); await store.set('admins', id, { email, role: 'admin', addedBy: S.user.uid, createdAt: NOW }); }, 'Đã tạo tài khoản và gửi link') }),
  sendreset: (id) => store.reset(byId('admins', id).email).then(() => toast('Đã gửi link đặt mật khẩu')).catch(() => toast('Không gửi được email.')),
  pass: () => open({ title: 'Đổi mật khẩu', ok: 'Đổi mật khẩu', body: h`${field('Mật khẩu hiện tại', 'old', '', 'type="password" required')}${field('Mật khẩu mới (tối thiểu 8 ký tự)', 'next', '', 'type="password" minlength="8" required')}<p class="mut">Tài khoản đăng nhập bằng Google đổi mật khẩu tại Google.</p>`, submit: (v) => run(() => store.changePassword(v.old, v.next), 'Đã đổi mật khẩu') }),
  backup: () => { const { accessRequests, ...d } = S.data; download(`anti-ai-photo-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), exportedBy: S.user.email, ...d }, null, 2), 'application/json'); toast('Đã sao lưu JSON (hãy cất ở nơi riêng tư).'); },
};

/* ---------- events ---------- */
document.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (t && !t.disabled) ACT[t.dataset.act]?.(t.dataset.id || ''); });
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.q = e.target.value; if (!e.isComposing) render(); }
  const f = e.target.form, n = e.target.name;
  if (f?.hours && f.dataset.form === 'dlg') sync(f, n === 'hours' || n === 'amount' ? n : '');
});
document.addEventListener('compositionend', (e) => { if (e.target.id === 'q') { S.q = e.target.value; render(); } });
document.addEventListener('change', (e) => { if (e.target.name === 'key' && e.target.form?.hours) sync(e.target.form); const k = e.target.dataset.f; if (k) { S.f[k] = e.target.value; render(); } });
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.dataset.form === 'login') signin(() => store.signIn(v.email.trim().toLowerCase(), v.password));
  if (f.dataset.form === 'dlg') S.dlg?.submit?.(v);
  if (f.dataset.form === 'tpl') run(() => store.set('settings', 'template', { text: v.text.slice(0, 2000) }), 'Đã lưu mẫu tin nhắn');
  if (f.dataset.form === 'perms') {
    const perms = {};
    for (const [sec, acts] of Object.entries(MATRIX)) { perms[sec] = {}; for (const a of Object.keys(acts)) perms[sec][a] = v[`${sec}.view`] && v[`${sec}.${a}`] ? 1 : 0; }
    run(() => store.update('admins', S.member, { perms }), 'Đã lưu quyền');
  }
});
async function signin(fn) {
  S.err = '';
  try { await fn(); } catch (e) { S.err = e?.code==='auth/unauthorized-domain' ? 'Firebase chưa cho phép Google đăng nhập tại '+location.hostname+'. Thêm đúng tên miền này vào Authentication → Settings → Authorized domains hoặc dùng tài khoản đã có mật khẩu.' : /invalid-credential|wrong-password|user-not-found/.test(e?.code) ? 'Email hoặc mật khẩu không đúng.' : e?.message || 'Đăng nhập thất bại.'; render(); }
}
function setPref(k, v) { try { localStorage.setItem('adm2-' + k, v); } catch { /* private mode */ } if (k === 'theme') document.documentElement.dataset.theme = v; else document.documentElement.style.setProperty('--ac', v); }
try { for (const k of ['theme', 'accent']) { const v = localStorage.getItem('adm2-' + k); if (v) setPref(k, v); } } catch { /* ignore */ }

// sign out after 30 idle minutes; refresh every 30s when nothing is being edited
let idle;
const bump = () => { clearTimeout(idle); if (S.user) idle = setTimeout(() => store.signOut(), 30 * 60e3); };
['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach((n) => addEventListener(n, bump, { passive: true }));
setInterval(() => { if (S.admin && !S.dlg && !S.busy && !document.hidden && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) load(true); }, 30e3);

ACT.salesdetail=email=>{
 const rows=S.data.payments.filter(p=>p.byEmail===email&&(S.sup||p.by===S.user.uid)&&(!S.f.month||ym(p.at)===S.f.month)).sort((a,b)=>b.at-a.at);
 open({title:'Lịch sử bán hàng · '+email,wide:true,body:h`<p>Thực thu · ${money(rows.reduce((t,p)=>t+(p.refunded?0:p.amount),0))}</p>${table([th('Ngày'),th('Khách hàng'),th('KEY'),th('Gói'),th('Thời hạn'),th('Số tiền')],rows.map(p=>h`<tr><td>${dt(p.at)}</td><td>${p.customer||'—'}</td><td>${p.key}</td><td>${p.packageName||'Chưa lưu tên gói'}</td><td>${p.lifetime?'Vĩnh viễn':p.hours+' giờ'}</td><td>${money(p.amount)} ${p.refunded?'· Đã hoàn':''}</td></tr>`))}`});
};
render();
try {
store=await firebaseStore();
store.watchAuth(async (user) => {
  meterIndex.clear();
  Object.assign(S, { user, admin: false, sup: false, perms: {}, dlg: null, member: null });
  Object.keys(S.data).forEach((k) => (S.data[k] = []));
  if (user) {
    if (user.emailVerified && SUPERS.includes(String(user.email).toLowerCase())) Object.assign(S, { admin: true, sup: true });
    else {
      const a = await store.get('admins', user.uid).catch(() => null);
      if (a) Object.assign(S, { admin: true, sup: a.role === 'superadmin', perms: a.perms || DEFAULT_PERMS });
      else {
        S.err = `Tài khoản ${user.email} chưa được cấp quyền Admin. Hãy báo Super Admin.`;
        
      }
    }
  }
  S.ready = true; bump(); render();
  if (S.admin) await load();
});
 }catch(e){$('#app').textContent='Không thể kết nối Firebase. Hãy tải lại trang. '+e.message;}
