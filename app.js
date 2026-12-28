// Admin v2 — same Firebase project and same `licenses` / `trials` / `admins` fields as the old page.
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
// Tài khoản tạo bằng tên đăng nhập (không có email thật) — phải khớp USER_DOMAIN trong worker/lib.js
const USER_DOMAIN = 'nv.anti-ai-photo.invalid';
const isUserAcc = (e) => String(e || '').toLowerCase().endsWith('@' + USER_DOMAIN);
const uname = (e) => isUserAcc(e) ? String(e).slice(0, -USER_DOMAIN.length - 1) : (e || '');
const toLogin = (s) => { s = String(s || '').trim().toLowerCase(); return s.includes('@') ? s : `${s}@${USER_DOMAIN}`; };
const HOUR = 3600e3, DAY = 24 * HOUR;
const TPL = 'Key kích hoạt Anti AI Photo:\n{key}\nKhách hàng: {customer}\nThời hạn: {duration}\nSố máy mỗi key: {devices}';

/* ---------- safe HTML: every interpolation is escaped unless it is itself h`` ---------- */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtVal = (v) => Array.isArray(v) ? v.map(fmtVal).join('') : v instanceof Safe ? v.s : v === false || v == null ? '' : esc(v);
const h = (s, ...v) => new Safe(s.reduce((o, p, i) => o + p + (i < v.length ? fmtVal(v[i]) : ''), ''));

const ICON = { x: 'M6 6l12 12M18 6L6 18', swap: 'M7 7h13l-3-3M17 17H4l3 3', theme: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z', filter: 'M4 5h16l-6 7v6l-4 2v-8z',
  more3: 'M5 12h.01M12 12h.01M19 12h.01', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  revBox:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  revPie:'M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8a9 9 0 0 0-8-8Z',
  revList:'M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6M9 12h6M9 16h3',
  revBars:'M3 3v18h18M8 16v-4M13 16V5M18 16V9',
  revUp:'M3 17l6-6 4 4 8-9M15 6h6v6',
  keys: 'M15 7a4 4 0 1 1-3.5 6L4 20v-3l6-6a4 4 0 0 1 5-4z', customers: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6',
  trials: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9', revenue: 'M3 6h18v12H3zM3 10h18', sales: 'M5 20V10M12 20V4M19 20v-7',
  pricing: 'M3 12V4h8l10 10-7 7zM7.5 8h.01', perms: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z', templates: 'M4 5h16v11H9l-5 4z', logs: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  dash: 'M3 3v18h18M7 14l4-4 3 3 5-6', settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  bell: 'M6 9a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', more: 'M4 6h16M4 12h16M4 18h16',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', unlock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8-1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', msg: 'M4 5h16v11H9l-5 4z', unbind: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4',
};
const ic = (n) => h`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`;

const PAGES = [
  ['dash', 'Tổng quan', 'Tổng quan hệ thống'], ['keys', 'Quản lý KEY', 'Quản lý KEY', 'Khách & KEY'], ['customers', 'Khách hàng', 'Quản lý khách hàng'], ['trials', 'Dùng thử (Trial)', 'Quản lý Dùng thử (Trial)'],
  ['revenue', 'Doanh thu', 'Bảng Thống Kê Doanh Thu & Hiệu Suất Bán Hàng', 'Tài chính'], ['sales', 'Doanh số', 'Doanh số · Xếp hạng'], ['pricing', 'Bảng giá', 'Bảng giá'],
  ['perms', 'Phân quyền', 'Phân quyền quản trị', 'Hệ thống'], ['templates', 'Mẫu tin nhắn', 'Mẫu tin nhắn gửi khách'], ['logs', 'Lịch sử', 'Lịch sử hoạt động'],
  ['settings', 'Cài đặt', 'Cài đặt giao diện'],
];
const MATRIX = {
  keys: { view: 'Xem', create: 'Tạo / gia hạn', unbind: 'Gỡ máy', lock: 'Khoá / mở', delete: 'Xoá', export: 'Xuất' },
  customers: { view: 'Xem', hours: 'Cộng giờ', edit: 'Sửa / ghim', export: 'Xuất' },
  trials: { view: 'Xem', create: 'Tạo KEY', time: 'Đổi giờ', lock: 'Khoá máy' },
  revenue: { view: 'Xem doanh thu của mình' }, pricing: { view: 'Xem', add: 'Thêm', edit: 'Sửa', delete: 'Xoá' }, templates: { view: 'Sao chép', edit: 'Sửa mẫu' },
};
// Admins created by the old page have no `perms`: keep what they could already do.
const DEFAULT_PERMS = { keys: { view: 1, create: 1, unbind: 1, lock: 1, delete: 1 }, customers: { view: 1, hours: 1, edit: 1 }, trials: { view: 1, create: 1, time: 1, lock: 1 }, templates: { view: 1 } };
// Mẫu quyền: bấm 1 nút để tick sẵn, sau đó vẫn chỉnh tay được (khác mẫu → "Tuỳ chỉnh").
// Mỗi mẫu = mẫu trước + thêm quyền. Tài khoản nhân viên mới nhận mẫu NEW_PRESET.
const PRESETS = (() => {
  const add = (base, extra) => { const o = JSON.parse(JSON.stringify(base)); for (const [s, acts] of Object.entries(extra)) for (const a of acts) (o[s] ||= {})[a] = 1; return o; };
  const view = add({}, { keys: ['view'], customers: ['view'], trials: ['view'], templates: ['view'] });
  const sales = add(view, { keys: ['create'], customers: ['hours', 'edit'], trials: ['create', 'time'], revenue: ['view'] });
  const support = add(sales, { keys: ['unbind', 'lock'], trials: ['lock'] });
  const manager = add(support, { keys: ['delete', 'export'], customers: ['export'], pricing: ['view', 'add', 'edit'], templates: ['edit'] });
  const full = add({}, Object.fromEntries(Object.entries(MATRIX).map(([s, a]) => [s, Object.keys(a)])));
  return [
    ['sales', 'Mặc định', 'Bán hàng: xem + tạo / gia hạn KEY, cộng giờ, sửa khách, tạo KEY và đổi giờ máy dùng thử, xem doanh thu của mình.', sales, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2'],
    ['support', 'Hỗ trợ (CSKH)', 'Mặc định + gỡ máy khỏi KEY, khoá / mở KEY, khoá máy dùng thử.', support, 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z'],
    ['manager', 'Nâng cao', 'Hỗ trợ + xoá KEY, xuất Excel, xem / thêm / sửa bảng giá, sửa mẫu tin nhắn.', manager, 'M15 7a4 4 0 1 1-3.5 6L4 20v-3l6-6a4 4 0 0 1 5-4z'],
    ['full', 'Toàn quyền', 'Tất cả quyền trong bảng, kể cả xoá gói giá. Riêng Phân quyền, Lịch sử, Hoàn tác vẫn chỉ Super Admin.', full, 'M5 12l5 5L20 7'],
    ['view', 'Chỉ xem', 'Xem KEY, khách hàng, máy dùng thử và chép mẫu tin. Không tạo, sửa hay xoá gì.', view, 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  ];
})();
const NEW_PRESET = 'sales';
const presetPerms = (id) => JSON.parse(JSON.stringify(PRESETS.find((p) => p[0] === id)[3]));
// so khớp bộ quyền với mẫu (chỉ tính các quyền đang bật)
const permKey = (p) => Object.entries(MATRIX).flatMap(([s, acts]) => Object.keys(acts).filter((a) => p?.[s]?.[a]).map((a) => s + '.' + a)).join(',');
const presetOf = (p) => PRESETS.find((x) => permKey(x[3]) === permKey(p)) || null;

const S = {
  product: (() => { try { return localStorage.getItem('adm-product') === 'lich' ? 'lich' : 'photo'; } catch { return 'photo'; } })(),
  ready: false, bootError: '', user: null, admin: false, sup: false, perms: {}, err: '', busy: false, page: 'dash', range: 30, tab: 'recent', drawer: null, q: '', f: {}, sort: {}, sel: new Set(), hide: false, at: 0, member: null,
  data: { licenses: [], trials: [], admins: [], accessRequests: [], customers: [], payments: [], plans: [], priceHistory: [], auditLog: [], settings: [] },
  missing: [], dlg: null,
};
const can = (sec, act = 'view') => S.sup || Boolean(S.perms?.[sec]?.[act]);
const allowed = (p) => p === 'settings' ? true : p === 'dash' ? can('keys') : ['perms', 'logs'].includes(p) ? S.sup : p === 'sales' ? can('revenue') : can(p);

/* ---------- storage: Firebase ---------- */
const NOW = { __now: true };
const TS = (ms) => (ms == null ? null : { __ts: ms });
let store;

// One admin, two products: Auto Lịch keys live in their own collection
const PRODUCTS = { photo: { name: 'Anti AI Photo', col: 'licenses', trials: 'trials', trialHours: 1, prefix: 'AAP' }, lich: { name: 'Auto Lịch', col: 'licenses_lich', trials: 'trials_lich', trialHours: 3, prefix: 'LICH' } };
const product = () => PRODUCTS[S.product] || PRODUCTS.photo;
const colName = (c) => (c === 'otherKeys' ? PRODUCTS[S.product === 'lich' ? 'photo' : 'lich'].col : c === 'licenses' ? product().col : c === 'trials' ? product().trials : c);

async function firebaseStore() {
  const base = 'https://www.gstatic.com/firebasejs/11.6.1/';
  const [A, au, F] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map((f) => import(base + f)));
  const app = A.getApps().find((x) => x.name === '[DEFAULT]') || A.initializeApp(CFG);
  const auth = au.getAuth(app), db = F.getFirestore(app, DB_ID);
  const enc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v?.__now ? F.serverTimestamp() : v?.__ts !== undefined ? F.Timestamp.fromMillis(v.__ts) : v]));
  // gọi API trên Cloudflare Worker (worker/lib.js) kèm ID token của người đang đăng nhập
  const api = async (path, payload) => {
    const token = await auth.currentUser.getIdToken();
    let r;
    try { r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(payload) }); }
    catch { throw new Error('Không kết nối được máy chủ.'); }
    const body = await r.json().catch(() => null);
    if (!body) throw new Error(r.status === 404 || r.status === 405 ? 'Máy chủ chưa có chức năng này (chưa triển khai Worker).' : `Máy chủ lỗi (${r.status}).`);
    if (!r.ok) throw new Error(body.error || `Máy chủ lỗi (${r.status}).`);
    return body;
  };
  // Mỗi collection chỉ đọc đủ một lần, sau đó Firestore chỉ gửi phần thay đổi
  const live = new Map();
  let changed = () => {};
  const watch = (c) => {
    const name = c === 'auditLog' ? c : colName(c);
    if (!live.has(name)) {
      const entry = {};
      entry.ready = new Promise((resolve, reject) => {
        const q = c === 'auditLog' ? F.query(F.collection(db, c), F.orderBy('at', 'desc'), F.limit(500)) : F.collection(db, name);
        let first = true;
        entry.stop = F.onSnapshot(q, (snap) => {
          entry.rows = snap.docs.map((d) => ({ id: d.id, ...dec(d.data()) }));
          if (first) { first = false; resolve(); } else changed();
        }, (err) => { live.delete(name); reject(err); });
      });
      live.set(name, entry);
    }
    const entry = live.get(name);
    return entry.ready.then(() => structuredClone(entry.rows));
  };
  const unwatch = () => { live.forEach((e) => e.stop?.()); live.clear(); };
  const dec = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && typeof v.toMillis === 'function' ? v.toMillis() : v]));
  return {
    // tải đủ mọi bản ghi để tổng tiền không bị thiếu; riêng lịch sử chỉ lấy 500 dòng mới nhất
    list: watch,
    onChange: (cb) => { changed = cb; },
    unwatch,
    get: async (c, id) => { const s = await F.getDoc(F.doc(db, colName(c), id)); return s.exists() ? { id, ...dec(s.data()) } : null; },
    set: (c, id, o) => F.setDoc(F.doc(db, colName(c), id), enc(o)),
    update: (c, id, o) => F.updateDoc(F.doc(db, colName(c), id), enc(o)),
    del: (c, id) => F.deleteDoc(F.doc(db, colName(c), id)),
    batch: (ops) => { const b = F.writeBatch(db); ops.forEach(([op, c, id, o]) => { const ref = F.doc(db, colName(c), id); if (op === 'delete') b.delete(ref); else b[op](ref, enc(o)); }); return b.commit(); },
    watchAuth: (cb) => au.onAuthStateChanged(auth, cb),
    signIn: (e, p) => au.signInWithEmailAndPassword(auth, e, p),
    google: () => { const p = new au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return au.signInWithPopup(auth, p); },
    reset: (e) => au.sendPasswordResetEmail(auth, e),
    signOut: () => au.signOut(auth),
    // Super Admin đặt mật khẩu mới cho nhân viên — chạy trên máy chủ (Cloudflare Worker, worker/index.js)
    setStaffPassword: (uid, password) => api('/api/staff-password', { uid, password }),
    // Super Admin tạo tài khoản nhân viên bằng tên đăng nhập (không cần email) — cũng chạy trên Worker
    createStaffUser: (username, password) => api('/api/staff-create', { username, password }),
    changePassword: async (oldP, newP) => { const u = auth.currentUser; await au.reauthenticateWithCredential(u, au.EmailAuthProvider.credential(u.email, oldP)); await au.updatePassword(u, newP); },
    // secondary app so the Super Admin stays signed in while the account is created.
    // Trả về uid khi tạo mới; trả về null nếu email đã có tài khoản Firebase (vd. nhân viên cũ bị thu hồi quyền).
    createAccount: async (email) => {
      const second = A.initializeApp(CFG, 'account-creator-' + Date.now()), sa = au.getAuth(second);
      try {
        const r = await au.createUserWithEmailAndPassword(sa, email, crypto.randomUUID() + 'Aa1!');
        await au.sendEmailVerification(r.user);
        await au.sendPasswordResetEmail(sa, email);
        return r.user.uid;
      } catch (e) {
        if (e?.code === 'auth/email-already-in-use') return null;
        throw e;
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
let undoNow = null;
function toast(m, undo) {
  undoNow = undo || null;
  $('#toast').innerHTML = h`<div class="toast" role="status"><span>${m}</span>${undo && h`<button type="button" data-act="toastundo">Hoàn tác</button>`}</div>`.s;
  clearTimeout(toastT); toastT = setTimeout(() => { $('#toast').innerHTML = ''; undoNow = null; }, undo ? 7000 : 4000);
}
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Đã sao chép'); } catch { prompt('Nhấn giữ để sao chép:', text); } }
function health(k) {
  if (k.status === 'revoked') return 'revoked';
  if (k.isLifetime) return 'active';
  const d = (k.expiresAt || 0) - Date.now();
  return d <= 0 ? 'expired' : d <= 7 * DAY ? 'expiring' : 'active';
}
function rel(ms) {
  const d = ms - Date.now();
  if (d <= 0) return 'Hết hạn';
  const m = Math.ceil(d / 6e4);
  return m < 60 ? `Còn ${m}p` : d < DAY ? `Còn ${Math.floor(m / 60)}g ${m % 60}p` : `Còn ${Math.ceil(d / DAY)} ngày`;
}
const soon = (k) => k.status !== 'revoked' && !k.isLifetime && (k.expiresAt || 0) > Date.now() && k.expiresAt - Date.now() < DAY;
const expiry = (ms) => h`<span class="tag ${ms <= Date.now() ? 'expired' : ms - Date.now() < DAY ? 'expiring' : 'active'}" title="${dt(ms)}">${rel(ms)}</span>`;
const trialState = (t) => t.blocked ? 'blocked' : t.trialStarted === false ? 'pending' : (t.expiresAt || 0) > Date.now() ? 'active' : 'expired';
const STATE_TEXT = { active: 'Hoạt động', expiring: 'Sắp hết hạn', expired: 'Hết hạn', revoked: 'Đã khoá', blocked: 'Đã khoá' };
const left = (ms) => { const d = ms - Date.now(); return d <= 0 ? 'Đã hết hạn' : d < HOUR ? `Còn ${Math.ceil(d / 6e4)} phút` : d < 2 * DAY ? `Còn ${Math.ceil(d / HOUR)} giờ` : `Còn ${Math.ceil(d / DAY)} ngày`; };
const custId = (name) => encodeURIComponent(name.trim().toLowerCase()).replace(/%/g, '_').replace(/\./g, '-').slice(0, 128);
function customers() {
  const map = new Map();
  const add = (name) => { const id = custId(name); if (!map.has(id)) map.set(id, { id, name, contact: '', note: '', pinned: false, keys: [] }); return map.get(id); };
  S.data.customers.forEach((c) => Object.assign(add(c.name || c.id), { contact: c.contact || '', note: c.note || '', pinned: !!c.pinned, docId: c.id }));
  S.data.licenses.forEach((k) => k.label && add(k.label).keys.push(k));
  const first = (c) => Math.min(...c.keys.map((k) => k.createdAt || 0), 9e15);
  [...map.values()].sort((a, b) => first(a) - first(b) || a.name.localeCompare(b.name, 'vi')).forEach((c, i) => (c.code = 'KH-' + String(i + 1).padStart(3, '0')));
  return [...map.values()].sort((a, b) => b.pinned - a.pinned || a.name.localeCompare(b.name, 'vi'));
}
// set() replaces the whole record, so always carry over the fields that are not being changed
function saveCust(name, patch) {
  const id = custId(name), old = S.data.customers.find((c) => c.id === id) || S.data.customers.find((c) => custId(c.name || c.id) === id) || {};
  return store.set('customers', id, { name: old.name || name.trim(), contact: old.contact || '', pinned: !!old.pinned, ...(old.note && { note: old.note }), ...patch });
}
const kind = (p) => { const k = S.data.licenses.find((x) => x.id === p.key); return k && Math.abs((k.createdAt || 0) - p.at) < 5000 ? 'Tạo mới' : 'Gia hạn'; };
const paidFor = (key) => S.data.payments.some((p) => p.key === key && !p.refunded);
const durText = (hours, life) => life ? 'Vĩnh viễn' : hours % 24 === 0 ? `${hours / 24} ngày` : `${hours} giờ`;
const message = (k) => (S.data.settings.find((s) => s.id === 'template')?.text || TPL)
  .replaceAll('Anti AI Photo', product().name)
  .replaceAll('{key}', k.key).replaceAll('{customer}', k.label || '').replaceAll('{duration}', k.isLifetime ? 'Vĩnh viễn' : 'đến ' + dt(k.expiresAt)).replaceAll('{devices}', k.maxDevices || 1);

/* ---------- hours <-> money, from the price list ---------- */
const MAXH = 87600;
const timed = () => S.data.plans.filter((p) => p.active !== false && p.hours > 0 && p.price > 0);
// thứ tự đã lưu; gói chưa có thứ tự được chèn theo thời hạn (Vĩnh viễn cuối)
const span = (p) => p.hours || 9e9;
function sortedPlans() {
  const list = S.data.plans.filter((p) => p.order !== undefined).sort((a, b) => a.order - b.order);
  S.data.plans.filter((p) => p.order === undefined).sort((a, b) => span(a) - span(b) || a.price - b.price).forEach((p) => { const i = list.findIndex((x) => span(x) > span(p)); list.splice(i < 0 ? list.length : i, 0, p); });
  return list;
}
// gói rẻ hơn một gói ngắn hơn thường là nhập nhầm: nó kéo tiền của mọi số giờ xuống
const oddPrice = (p) => p.price > 0 && S.data.plans.some((q) => q.id !== p.id && q.hours > 0 && q.hours <= span(p) && q.price > p.price);
// "1 × Gói 1 ngày + 2 × Gói 1 giờ" cho số giờ gõ tay
function combo(hours) {
  const t = costTable(), used = {};
  for (let i = hours; i > 0;) { const p = timed().find((x) => t[i] === t[Math.max(0, i - x.hours)] + x.price); if (!p) return ''; used[p.name] = (used[p.name] || 0) + 1; i = Math.max(0, i - p.hours); }
  return Object.entries(used).map(([n, c]) => `${c} × ${n}`).join(' + ');
}
async function saveOrder(list) {
  await store.batch(list.map((p, i) => ['update', 'plans', p.id, { order: i }])).catch((e) => { throw e?.code === 'permission-denied' ? new Error('Chưa lưu được thứ tự: cần Publish Rules mới.') : e; });
}
const lifePlan = () => S.data.plans.find((p) => p.active !== false && p.hours === 0 && p.price > 0);
let costCache = [null, null];
// cheapest combination of plans that covers at least h hours
function costTable() {
  const plans = timed(), sig = plans.map((p) => p.hours + ':' + p.price).join();
  if (costCache[0] !== sig) {
    const t = new Array(MAXH + 1).fill(Infinity); t[0] = 0;
    for (let i = 1; i <= MAXH; i++) for (const p of plans) t[i] = Math.min(t[i], t[Math.max(0, i - p.hours)] + p.price);
    costCache = [sig, t];
  }
  return costCache[1];
}
const priceFor = (hours) => timed().length && hours >= 1 ? costTable()[Math.min(MAXH, hours)] : 0;
function hoursFor(amount) {
  if (!timed().length) return 0;
  const t = costTable(); let lo = 0, hi = MAXH;
  while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (t[m] <= amount) lo = m; else hi = m - 1; }
  return lo;
}
const digits = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
const num = (n) => (n ? n.toLocaleString('vi-VN') : '');

/* ---------- load ---------- */
async function load(silent) {
  if (!S.admin) return;
  // nhân viên bị khoá / thu hồi trong lúc đang đăng nhập thì bị đăng xuất ở lần làm mới kế tiếp
  if (!SUPERS.includes(String(S.user.email).toLowerCase())) {
    const me = await store.get('admins', S.user.uid).catch(() => undefined);
    if (me === null || me?.disabled) { await store.signOut(); return; }
  }
  const want = ['licenses', 'trials', 'customers', 'plans', 'settings'];
  if (can('revenue') || can('keys', 'delete')) want.push('payments');
  if (S.sup) want.push('admins', 'accessRequests', 'auditLog', 'priceHistory', 'payments');
  const cols = [...new Set(want)];
  const asked = S.product;
  const res = await Promise.allSettled(cols.map((c) => store.list(c)));
  if (asked !== S.product) return; // switched meanwhile: the newer load fills the page
  S.missing = []; S.err = '';
  res.forEach((r, i) => {
    if (r.status === 'fulfilled') S.data[cols[i]] = r.value;
    else if (['licenses', 'trials', 'admins'].includes(cols[i])) S.err = `Không đọc được "${cols[i]}": ${r.reason?.message || r.reason}`;
    else S.missing.push(cols[i]);
  });
  S.at = Date.now();
  if (S.sup && await autoGrant()) return load(silent);
  if (!silent || !S.dlg) render();
}
// Email được mời nhưng đã có tài khoản Firebase: khi người đó đăng nhập (tạo accessRequests) thì tự cấp quyền.
const invites = () => S.data.settings.find((s) => s.id === 'invites')?.emails || [];
const accKind = (a) => isUserAcc(a.email) && h`<span class="dev" title="Đăng nhập bằng tên, không có email">Tên đăng nhập</span>`;
const isSuperRow = (a) => a.role === 'superadmin' || SUPERS.includes(String(a.email || '').toLowerCase());
const staffTag = (a) => a.disabled ? h`<span class="tag blocked" title="${a.lockedBy ? 'Khoá bởi ' + a.lockedBy + ' · ' + dt(a.lockedAt) : ''}">Đã khoá</span>` : h`<span class="tag active">Hoạt động</span>`;
// cấp quyền nhân viên mới: tạo bản ghi admins (đúng khuôn Firestore Rules) rồi gán mẫu quyền mặc định
async function addStaff(id, email) {
  await store.set('admins', id, { email, role: 'admin', addedBy: S.user.uid, createdAt: NOW });
  await store.update('admins', id, { perms: presetPerms(NEW_PRESET) });
}
async function autoGrant() {
  const inv = invites(), hit = S.data.accessRequests.filter((r) => inv.includes(r.email));
  if (!hit.length) return false;
  try {
    await store.batch([
      ...hit.flatMap((r) => [['set', 'admins', r.id, { email: r.email, role: 'admin', addedBy: S.user.uid, createdAt: NOW }], ['delete', 'accessRequests', r.id, {}]]),
      ['set', 'settings', 'invites', { emails: inv.filter((e) => !hit.some((r) => r.email === e)) }],
    ]);
    for (const r of hit) { await store.update('admins', r.id, { perms: presetPerms(NEW_PRESET) }).catch(() => {}); await log(`Tự cấp quyền nhân viên đã mời: ${r.email}`); }
    return true;
  } catch { return false; }
}
async function log(action) { try { await store.set('auditLog', uid(), { action, by: S.user.email, at: NOW }); } catch { /* rules not published */ } }
async function run(fn, done, undo) {
  if (S.busy) return;
  S.busy = true;
  try { await fn(); S.dlg = null; const msg = typeof done === 'function' ? done() : done; if (msg) await log(msg); await load(); if (msg) toast(msg, undo?.()); }
  catch (e) { toast('Lỗi: ' + (e?.message || e)); }
  finally { S.busy = false; render(); }
}
// lần cộng giờ gần nhất chưa hoàn tác của một key
const lastPay = (key) => S.data.payments.filter((p) => p.key === key && !p.refunded && (p.hours > 0 || p.lifetime)).sort((a, b) => b.at - a.at)[0];
// key của khách có lần cộng giờ mới nhất chưa hoàn
const lastKey = (c) => c.keys.filter((k) => lastPay(k.key)).sort((a, b) => lastPay(b.key).at - lastPay(a.key).at)[0];
const payOp = (p) => ['set', 'payments', uid(), { ...p, product: S.product === 'lich' ? 'lich' : 'photo', by: S.user.uid, byEmail: S.user.email, at: NOW, refunded: false }];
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
// SortHeader dùng chung cho mọi bảng: S.sort[bảng] = [cột, 1 | -1]. Mỗi bảng chỉ có một cột đang xếp.
// Phần mềm của một giao dịch: giao dịch cũ không ghi sẵn thì suy ra từ KEY
const payProduct = (p) => p.product || (S.data.licenses.some((k) => k.key === p.key) ? (S.product === 'lich' ? 'lich' : 'photo') : String(p.key || '').startsWith('LICH') ? 'lich' : 'photo');
const custPays = (id) => S.data.payments.filter((p) => custId(p.customer || '') === id && payProduct(p) === (S.product === 'lich' ? 'lich' : 'photo'));
// Chỉ xoá giao dịch chắc chắn thuộc phần mềm đang chọn; không rõ thì giữ lại
const payToDelete = (p, c) => {
  const mine = S.product === 'lich' ? 'lich' : 'photo';
  if (p.product && p.product !== mine) return false;
  if (c.keys.some((k) => k.key === p.key)) return true;
  return custId(p.customer || '') === c.id && (p.product === mine || String(p.key || '').startsWith(product().prefix + '-'));
};
const paidBy = (c) => custPays(c.id).filter((p) => !p.refunded).reduce((a, p) => a + p.amount, 0);
const hoursOf = (p) => p.lifetime ? Infinity : p.hours || 0;
const span0 = (p) => p.hours || Infinity; // Vĩnh viễn dài nhất
const SORT = {
  keys: { key: (k) => k.key, cust: (k) => k.label || '', exp: (k) => k.isLifetime ? Infinity : k.expiresAt || 0, dev: (k) => (k.boundDevices || []).length, state: (k) => STATE_TEXT[health(k)] },
  cust: { name: (c) => c.name, contact: (c) => c.contact || '', keys: (c) => c.keys.length, paid: (c) => paidBy(c), last: (c) => lastBuy(c) },
  trials: { machine: (t) => t.machineId || t.id, exp: (t) => t.expiresAt || 0, state: (t) => STATE_TEXT[trialState(t)] },
  revenue: { at: (p) => p.at, cust: (p) => p.customer || '', key: (p) => p.key, kind: (p) => kind(p), hours: hoursOf, amount: (p) => p.amount, by: (p) => p.byEmail },
  sales: { rank: (r) => r.rank, by: (r) => r.email, n: (r) => r.n, hours: (r) => r.h, amount: (r) => r.a },
  plans: { order: (p) => p.pos, name: (p) => p.name, hours: span0, price: (p) => p.price },
  prices: { at: (p) => p.at, name: (p) => p.name, from: (p) => p.from, to: (p) => p.to, by: (p) => p.by },
  admins: { email: (a) => a.email || a.id, role: (a) => a.role || '' },
  logs: { at: (l) => l.at, action: (l) => l.action, by: (l) => l.by },
  bought: { at: (p) => p.at, key: (p) => p.key, kind: (p) => kind(p), hours: hoursOf, amount: (p) => p.amount, by: (p) => p.byEmail },
  ckeys: { key: (k) => k.key, exp: (k) => k.isLifetime ? Infinity : k.expiresAt || 0, dev: (k) => (k.boundDevices || []).length, state: (k) => STATE_TEXT[health(k)] },
  sale: { at: (p) => p.at, type: (p) => saleType(p), len: hoursOf, cust: (p) => p.customer || '', key: (p) => p.key, amount: (p) => p.amount },
};
function sorted(table, list) {
  const [col, dir] = S.sort[table] || [], get = SORT[table][col];
  if (!get) return list;
  return [...list].sort((a, b) => {
    const x = get(a), y = get(b);
    return dir * (typeof x === 'number' ? (x === y ? 0 : x - y) : String(x).localeCompare(String(y), undefined, { numeric: true }));
  });
}
const th = (label, id, style = '') => {
  if (!id) return h`<th style="${style}">${label}</th>`;
  const [table, col] = id.split('.'), [on, dir] = S.sort[table] || [], state = on === col ? (dir > 0 ? 'asc' : 'desc') : '';
  return h`<th style="${style}" aria-sort="${state === 'asc' ? 'ascending' : state === 'desc' ? 'descending' : 'none'}"><button type="button" class="sorth ${state}" data-act="sort" data-id="${id}">${label}<svg width="8" height="13" viewBox="0 0 8 13" aria-hidden="true"><path class="u" d="M4 0l4 5H0z"/><path class="d" d="M4 13L0 8h8z"/></svg></button></th>`;
};
const sel = (name, label, opts) => h`<select data-f="${name}" aria-label="${label}">${opts.map(([v, t]) => h`<option value="${v}" ${S.f[name] === v ? 'selected' : ''}>${label}: ${t}</option>`)}</select>`;
const revBadge=(name,tone)=>h`<span class="revBadge" aria-hidden="true" style="--tone:${tone}">${ic(name)}</span>`;
const stat = (label, value, color) => h`<div class="card stat" style="--c:${color || 'var(--ac)'}"><span class="mut">${label}</span><b>${value}</b></div>`;
const chips = (items) => h`<div class="row">${items.map(([v, t, n]) => h`<button class="btn chip ${(S.f.state || '') === v ? 'on' : ''}" data-act="chip" data-id="${v}">${t} ${n}</button>`)}</div>`;
const btn = (act, id, label, cls = '', off = false) => h`<button type="button" class="btn ${cls}" data-act="${act}" data-id="${id}" ${off ? 'disabled' : ''}>${label}</button>`;
const ibtn = (act, id, icon, title, cls = '', off = false) => h`<button type="button" class="btn sq ${cls}" data-act="${act}" data-id="${id}" title="${title}" aria-label="${title}" ${off ? 'disabled' : ''}>${ic(icon)}</button>`;
const table = (head, rows, empty = 'Chưa có dữ liệu') => h`<div class="card tw"><table><thead><tr>${head}</tr></thead><tbody>${rows.length ? rows : h`<tr><td colspan="${head.length}" class="mut"><div class="empty">${filtered() ? h`Không có kết quả phù hợp bộ lọc.${btn('clear', '', 'Xóa bộ lọc')}` : empty}</div></td></tr>`}</tbody></table></div>`;
const search = (ph) => h`<input class="search" id="q" value="${S.q}" placeholder="${ph}" aria-label="${ph}">`;
const filtered = () => Boolean(S.q) || Object.values(S.f).some(Boolean);
const match = (...v) => !S.q || v.join(' ').toLowerCase().includes(S.q.trim().toLowerCase());

function keyList() {
  const list = S.data.licenses.filter((k) => {
    const st = S.f.state, hs = health(k), used = (k.boundDevices || []).length, d = (k.expiresAt || 0) - Date.now();
    if (st === 'soon' ? !soon(k) : st && !(st === hs || (st === 'active' && hs === 'expiring'))) return false;
    if (S.f.cust && custId(k.label || '') !== S.f.cust) return false;
    if (S.f.dev === 'none' && used) return false;
    if (S.f.dev === 'full' && used < (k.maxDevices || 1)) return false;
    if (S.f.exp && (k.isLifetime || d <= 0 || d > Number(S.f.exp) * DAY)) return false;
    const contact = S.data.customers.find((c) => c.id === custId(k.label || ''))?.contact || '';
    const phone = S.q.replace(/[\s.+-]/g, '');
    if (/^\d{4,}$/.test(phone) && contact.replace(/[\s.+-]/g, '').includes(phone)) return true;
    return match(k.key, k.label, contact, ...(k.boundDevices || []));
  });
  return sorted('keys', list);
}

/* ---------- pages ---------- */
const contactOf = (name) => S.data.customers.find((c) => custId(c.name || c.id) === custId(name || ''))?.contact || '';
const keyOfMachine = (m) => S.data.licenses.find((k) => (k.boundDevices || []).includes(m));
const converted = (t) => Boolean(keyOfMachine(t.machineId || t.id));
const onlineMinutes = () => (S.product === 'lich' ? 11 : 3); // Auto Lịch báo mỗi 5 phút
const machineOnline = (t) => Boolean(t.lastSeenAt && Date.now() - t.lastSeenAt <= onlineMinutes() * 60 * 1000);
const TRIAL_FILTER = { active: (t) => !converted(t) && trialState(t) === 'active', pending: (t) => !converted(t) && trialState(t) === 'pending', expired: (t) => !converted(t) && trialState(t) === 'expired', done: converted, blocked: (t) => trialState(t) === 'blocked', online: machineOnline, offline: (t) => !machineOnline(t) };
function ago(ms) {
  if (!ms) return '—';
  const m = Math.max(1, Math.round((Date.now() - ms) / 6e4));
  return m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.floor(m / 60)} giờ trước` : m < 2880 ? 'Hôm qua' : m < 10080 ? `${Math.floor(m / 1440)} ngày trước` : m < 43200 ? `${Math.floor(m / 10080)} tuần trước` : new Date(ms).toLocaleDateString('vi-VN');
}
const lastBuy = (c) => Math.max(0, ...custPays(c.id).filter((p) => !p.refunded).map((p) => p.at));
const smartTable = (cls, head, rows, empty = 'Chưa có dữ liệu') => h`<div class="card tw smart ${cls}"><table><thead><tr>${head}</tr></thead><tbody>${rows.length ? rows : h`<tr><td colspan="${head.length}" class="mut c-empty"><div class="empty">${filtered() ? h`Không có kết quả phù hợp bộ lọc.${btn('clear', '', 'Xóa bộ lọc')}` : empty}</div></td></tr>`}</tbody></table></div>`;
const counted = (items) => chips(items.map(([v, t, n]) => [v, t, h`(${n.toLocaleString('vi-VN')})`]));
const ACCENTS = ['#2563eb', '#0d8a72', '#7c4fd6', '#d97706', '#db2777', '#475569'];
const PRESET_LABEL = { full: 'Toàn quyền', sales: 'Bán hàng', support: 'Chăm sóc khách', view: 'Chỉ xem' };
const staffPreset = (a) => isSuperRow(a) ? 'full' : presetOf(a.perms || DEFAULT_PERMS)?.[0] || '';
const activeTrialMachines = () => new Set(S.data.trials.filter((t) => trialState(t) === 'active').map((t) => t.machineId || t.id));
const CUST_FILTER = {
  vip: (c) => c.pinned,
  new: (c) => c.keys.length > 0 && new Date(Math.min(...c.keys.map((k) => k.createdAt || 0))).toDateString() === new Date().toDateString(),
  trial: (c) => { const on = activeTrialMachines(); return c.keys.some((k) => (k.boundDevices || []).some((d) => on.has(d))); },
  idle: (c) => !c.keys.some((k) => ['active', 'expiring'].includes(health(k))),
};
const myPays = () => S.data.payments.filter((p) => !p.refunded && (S.sup || p.by === S.user.uid));
// one value per bucket, oldest first
function series(items, at, value, days, buckets = 12) {
  const out = new Array(buckets).fill(0), start = Date.now() - days * DAY;
  items.forEach((x) => { const t = at(x); if (t >= start && t <= Date.now()) out[Math.min(buckets - 1, Math.floor((t - start) / (days * DAY) * buckets))] += value(x); });
  return out;
}
function spark(values, cls = 'spark') {
  const max = Math.max(1, ...values), pts = values.map((v, i) => `${(i / (values.length - 1) * 100).toFixed(1)},${(30 - v / max * 27).toFixed(1)}`).join(' ');
  return h`<svg class="${cls}" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,32 ${pts} 100,32"/><polyline points="${pts}"/></svg>`;
}
function trend(items, at, value, days) {
  const now = Date.now(), sum = (from, to) => items.filter((x) => at(x) > from && at(x) <= to).reduce((a, x) => a + value(x), 0);
  const cur = sum(now - days * DAY, now), prev = sum(now - 2 * days * DAY, now - days * DAY);
  if (!prev) return h`<span class="mut">Kỳ trước chưa có số liệu</span>`;
  const pct = (cur - prev) / prev * 100;
  return h`<span class="tag ${pct >= 0 ? 'active' : 'expired'}">${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%</span>`;
}

const VIEW = {
  dash() {
    const days = S.range, since = Date.now() - days * DAY, money_ = can('revenue');
    const pays = money_ ? myPays() : [], keys = S.data.licenses, made = (k) => k.createdAt || 0, one = () => 1;
    const started = (t) => t.startedAt || t.createdAt || 0, hasStart = S.data.trials.some(started);
    const live = keys.filter((k) => ['active', 'expiring'].includes(health(k))), ending = keys.filter(soon);
    const kpi = (label, value, extra, line, act, id) => h`<button type="button" class="card kpi" data-act="${act}" data-id="${id}"><span class="mut">${label}</span><b>${value}</b>${extra}${line && spark(line)}</button>`;
    const inRange = pays.filter((p) => p.at >= since);
    const top = Object.entries(inRange.reduce((o, p) => { const n = p.customer || '—'; o[n] = (o[n] || 0) + p.amount; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const recent = [...pays].sort((a, b) => b.at - a.at).slice(0, 6);
    return h`<div class="row">${[[7, '7 ngày'], [30, '30 ngày'], [90, '90 ngày']].map(([d, t]) => h`<button type="button" class="btn chip ${days === d ? 'on' : ''}" data-act="range" data-id="${d}">${t}</button>`)}<span class="sp"></span>${can('keys', 'create') && btn('new', '', '+ Tạo KEY mới', 'pri')}</div>
    <div class="kpis">${money_ && kpi('Doanh thu', money(inRange.reduce((a, p) => a + p.amount, 0)), trend(pays, (p) => p.at, (p) => p.amount, days), series(pays, (p) => p.at, (p) => p.amount, days), 'page', 'revenue')}
    ${kpi('KEY hoạt động', live.length, h`<span class="mut">${keys.filter((k) => made(k) >= since).length} KEY mới trong kỳ</span>`, series(keys, made, one, days), 'go', 'active')}
    ${kpi('Trial mới', hasStart ? S.data.trials.filter((t) => started(t) >= since).length : '—', hasStart ? trend(S.data.trials, started, one, days) : h`<span class="mut">Chưa ghi ngày bắt đầu</span>`, hasStart && series(S.data.trials, started, one, days), 'page', 'trials')}
    ${kpi('Sắp hết hạn', ending.length, h`<span class="mut">trong 24 giờ tới</span>`, null, 'go', 'soon')}</div>
    ${money_ && h`<div class="dashgrid"><div class="card"><h2>Biểu đồ doanh thu · ${days} ngày</h2>${spark(series(pays, (p) => p.at, (p) => p.amount, days, days > 30 ? 30 : days), 'area')}<div class="row mut"><span>${new Date(since).toLocaleDateString('vi-VN')}</span><span class="sp"></span><span>Hôm nay</span></div></div>
    <div class="card"><div class="row">${[['recent', 'Hoạt động gần đây'], ['top', 'Top khách hàng']].map(([v, t]) => h`<button type="button" class="btn chip ${S.tab === v ? 'on' : ''}" data-act="tab" data-id="${v}">${t}</button>`)}</div>
    <ul class="lines">${S.tab === 'top' ? top.map(([n, a]) => h`<li><span>${n}</span><b>${money(a)}</b></li>`) : recent.map((p) => h`<li><span>${p.customer || '—'}<div class="mut">${kind(p)} · ${dt(p.at)}</div></span><b>${money(p.amount)}</b></li>`)}${!(S.tab === 'top' ? top : recent).length && h`<li class="mut">Chưa có dữ liệu</li>`}</ul></div></div>`}`;
  },
  settings() {
    const dark = document.documentElement.dataset.theme === 'dark';
    return h`<div class="card"><h2>Giao diện</h2><div class="row"><button type="button" class="btn chip ${dark ? '' : 'on'}" data-act="light">Sáng</button><button type="button" class="btn chip ${dark ? 'on' : ''}" data-act="dark">Tối</button></div>
    <h2 style="margin-top:14px">Màu chủ đạo</h2><div class="row">${ACCENTS.map((c) => h`<button type="button" class="swatch" style="background:${c}" data-act="accent" data-id="${c}" aria-label="Màu ${c}"></button>`)}</div></div>
    ${S.sup && h`<div class="card row"><b>Yêu cầu truy cập</b><span class="tag ${S.data.accessRequests.length ? 'expiring' : 'active'}">${S.data.accessRequests.length}</span><span class="sp"></span>${btn('page', 'perms', 'Xem phân quyền')}${btn('page', 'logs', 'Mở Audit Log')}</div>`}
    <div class="card"><h2>Phím tắt</h2><p><kbd>Ctrl/⌘ K</kbd> tìm nhanh · <kbd>/</kbd> ô tìm kiếm · <kbd>N</kbd> tạo KEY · <kbd>Esc</kbd> đóng</p></div>`;
  },
  keys() {
    const all = S.data.licenses, n = (s) => all.filter((k) => health(k) === s).length, list = keyList();
    return h`${counted([['', 'Tất cả', all.length], ['active', 'Đang hoạt động', n('active') + n('expiring')], ['soon', 'Sắp hết hạn', all.filter(soon).length], ['expired', 'Hết hạn', n('expired')], ['revoked', 'Đã khoá', n('revoked')]])}
    <div class="row filters">${search('Tìm KEY, SĐT, khách hàng hoặc mã CPU')}${sel('cust', 'Khách', [['', 'Tất cả'], ...customers().map((c) => [c.id, c.name])])}${sel('dev', 'Thiết bị', [['', 'Tất cả'], ['none', 'Chưa gắn'], ['full', 'Đã đủ máy']])}${sel('exp', 'Hết hạn', [['', 'Mọi lúc'], ['1', '24 giờ'], ['7', '7 ngày'], ['30', '30 ngày']])}${btn('hide', '', S.hide ? 'Hiện mã' : 'Ẩn mã')}${can('keys', 'export') && btn('xkeys', '', 'Xuất Excel', 'ok')}</div>
    ${S.sel.size > 0 && h`<div class="bulkbar" role="toolbar" aria-label="Thao tác hàng loạt"><span>Đã chọn ${S.sel.size} KEY</span>${can('keys', 'create') && btn('brenew', '', 'Gia hạn hàng loạt', 'pri')}${btn('bcopy', '', 'Sao chép')}${can('keys', 'lock') && btn('bulk', '', 'Tạm khóa')}${btn('bclear', '', '✕ Hủy')}</div>`}
    ${smartTable('t-keys', [h`<th><input type="checkbox" data-act="all" aria-label="Chọn tất cả" ${list.length && list.every((k) => S.sel.has(k.id)) ? 'checked' : ''}></th>`, th('Mã KEY', 'keys.key'), th('Khách hàng', 'keys.cust'), th('Thời hạn còn lại', 'keys.exp'), th('Trạng thái', 'keys.state'), th('Thao tác')], list.map((k) => {
      const hs = health(k), dev = k.boundDevices || [], on = S.sel.has(k.id);
      return h`<tr class="${on ? 'picked' : ''}"><td class="c-pick"><input type="checkbox" data-act="pick" data-id="${k.id}" aria-label="Chọn ${k.key}" ${on ? 'checked' : ''}></td>
      <td class="c-main"><b>${S.hide ? k.key.slice(0, 4) + '-••••-••••' : k.key}</b><div class="mut">${dev.length}/${k.maxDevices || 1} máy${dev[0] ? ' · ' + dev[0] : ''}</div>${k.lastUsedAt && h`<div class="mut">Gần nhất: ${dt(k.lastUsedAt)}</div>`}</td>
      <td class="c-cust">${k.label || '—'}<div class="mut">${contactOf(k.label)}</div></td>
      <td class="c-exp">${k.isLifetime ? h`<span class="tag active">Vĩnh viễn</span>` : expiry(k.expiresAt || 0)}</td>
      <td class="c-state"><span class="tag ${soon(k) ? 'expiring' : hs === 'expiring' ? 'active' : hs}">${soon(k) ? 'Sắp hết hạn' : hs === 'active' || hs === 'expiring' ? 'Đang hoạt động' : STATE_TEXT[hs]}</span></td>
      <td class="c-act"><div class="row">${ibtn('copykey', k.id, 'copy', 'Sao chép KEY')}${can('keys', 'create') && btn('renew', k.id, 'Gia hạn', '', k.isLifetime)}${ibtn('kmenu', k.id, 'more3', 'Thao tác khác')}</div></td></tr>`;
    }))}`;
  },
  customers() {
    const all = customers(), st = S.f.state || '';
    const list = all.filter((c) => (!st || CUST_FILTER[st](c)) && match(c.name, c.code, c.contact, ...c.keys.map((k) => k.key)));
    const onTrial = new Set(all.filter(CUST_FILTER.trial).map((c) => c.id));
    return h`${counted([['', 'Tất cả', all.length], ...[['vip', 'Khách VIP'], ['new', 'Mới hôm nay'], ['trial', 'Đang dùng Trial'], ['idle', 'Ngừng hoạt động']].map(([v, t]) => [v, t, all.filter(CUST_FILTER[v]).length])])}
    <div class="row filters">${search('Tìm tên, SĐT, mã KH, mã KEY')}</div>
    ${smartTable('t-cust', [th('Khách hàng', 'cust.name'), th('Số KEY', 'cust.keys'), th('Tổng chi tiêu', can('revenue') && 'cust.paid'), th('Lần cuối mua', can('revenue') && 'cust.last'), th('Thao tác')], sorted('cust', list).map((c) => h`<tr class="${S.drawer === c.id ? 'picked' : ''}" data-row="${c.id}">
      <td class="c-main"><div class="who3"><span class="face" style="--hue:${[...c.name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360}">${c.name.trim().split(/\s+/).pop().slice(0, 1).toUpperCase()}</span><div><b>${c.name}</b><div class="mut">${c.contact || c.code}</div>${c.pinned && h`<span class="tag vip">VIP</span>`}${onTrial.has(c.id) && h`<span class="tag expiring">Trial</span>`}</div></div></td>
      <td class="c-keys">${c.keys.length} KEY</td>
      <td class="c-paid">${can('revenue') ? money(paidBy(c)) : '—'}</td>
      <td class="c-last">${can('revenue') ? ago(lastBuy(c)) : '—'}</td>
      <td class="c-act"><div class="row">${can('keys', 'create') && btn('newfor', c.id, '+ Tạo KEY')}${ibtn('detail', c.id, 'eye', 'Xem chi tiết')}</div></td></tr>`))}`;
  },
  trials() {
    const all = S.data.trials, st = S.f.state || '', lich = S.product === 'lich';
    const list = sorted('trials', all.filter((t) => (!st || TRIAL_FILTER[st]?.(t)) && match(t.machineId || t.id, t.cpuLabel)));
    const picked = list.filter((t) => S.sel.has(t.id));
    const onlineCount = all.filter(machineOnline).length;
    return h`${counted([['', 'Tất cả máy', all.length], ...[['online', 'Đang online', onlineCount], ['offline', 'Offline', all.length - onlineCount], ...(lich ? [['pending', 'Chưa mở thử', all.filter(TRIAL_FILTER.pending).length]] : []), ['active', 'Đang dùng thử', all.filter(TRIAL_FILTER.active).length], ['expired', 'Hết giờ', all.filter(TRIAL_FILTER.expired).length], ['done', 'Đã chuyển KEY', all.filter(TRIAL_FILTER.done).length], ['blocked', 'Đã khoá', all.filter(TRIAL_FILTER.blocked).length]].map(([v, t, n]) => [v, t, n])])}
    <div class="banner">Lịch sử máy được giữ lại trong hệ thống. Online = có tín hiệu trong ${onlineMinutes()} phút gần nhất. Anti AI Photo: ${PRODUCTS.photo.trialHours} giờ • Lịch Pro: ${PRODUCTS.lich.trialHours} giờ.</div>
    <div class="row filters">${search('Tìm theo mã máy hoặc cấu hình')}</div>
    ${picked.length > 0 && can('trials', 'lock') && h`<div class="bulkbar" role="toolbar" aria-label="Thao tác hàng loạt"><span>Đã chọn ${picked.length} máy</span>${btn('tbulk', '', 'Khoá máy')}${btn('bclear', '', '✕ Hủy')}</div>`}
    ${smartTable('t-trials', [h`<th><input type="checkbox" data-act="tall" aria-label="Chọn tất cả" ${list.length && picked.length === list.length ? 'checked' : ''}></th>`, th('Mã máy (CPU ID)', 'trials.machine'), th('Sản phẩm'), th('Trạng thái máy'), th('Dùng thử'), th('Số file đã xuất'), th('Thao tác')], list.map((t) => {
      const id = t.machineId || t.id, done = converted(t), used = t.exportCount || 0, on = S.sel.has(t.id), online = machineOnline(t);
      return h`<tr class="${on ? 'picked' : ''}"><td class="c-pick"><input type="checkbox" data-act="pick" data-id="${t.id}" aria-label="Chọn ${id}" ${on ? 'checked' : ''}></td>
      <td class="c-main"><div class="who3">${ic('chip')}<div><b>${id}</b><div class="mut">${t.cpuLabel || 'Chưa rõ cấu hình'} · Lần cuối: ${ago(t.lastSeenAt)}</div></div></div></td>
      <td class="c-prod"><span class="tag ${lich ? 'p-lich' : 'p-photo'}">${product().name}</span></td>
      <td class="c-online">${online ? h`<span class="tag active">● Đang online</span>` : h`<span class="tag">Offline</span>`}</td>
      <td class="c-exp">${done ? h`<span class="tag active">Đã chuyển KEY</span>` : t.blocked ? h`<span class="tag blocked">Đã khoá</span>` : lich && t.trialStarted === false ? h`<span class="tag expiring">Chưa mở thử</span>` : (t.expiresAt || 0) <= Date.now() ? h`<span class="tag expired" title="${dt(t.expiresAt)}">Hết giờ</span>` : expiry(t.expiresAt)}</td>
      <td class="c-files">${done ? h`<span class="mut">Đã lên KEY</span>` : lich ? h`<span>${used}/10 file${used >= 10 ? ' (Hết lượt)' : ''}</span><progress class="${used >= 10 ? 'full' : ''}" max="10" value="${Math.min(10, used)}" aria-label="Số file đã xuất"></progress>` : h`<span class="mut">Không giới hạn</span>`}</td>
      <td class="c-act"><div class="row">${!done && can('trials', 'time') && btn('treset', t.id, (lich && t.trialStarted === false ? 'Mở thử ' : 'Reset ') + product().trialHours + 'h', 'pri')}${done ? btn('seekey', id, 'Xem KEY') : can('trials', 'create') && can('keys', 'create') && btn('new', t.id, 'Nâng cấp KEY')}${can('trials', 'lock') && ibtn('tblock', t.id, t.blocked ? 'unlock' : 'lock', t.blocked ? 'Mở khoá máy' : 'Khoá máy')}</div></td></tr>`;
    }))}`;
  },
  revenue() {
    const mine = S.data.payments.filter((p) => S.sup || p.by === S.user.uid);
    const months = [...new Set(mine.map((p) => ym(p.at)))].sort().reverse();
    const planOf = (p) => p.lifetime ? lifePlan() : S.data.plans.find((x) => x.hours === p.hours);
    const packOf = (p) => planOf(p)?.name || (p.lifetime ? 'Vĩnh viễn' : 'Tuỳ chỉnh');
    const pass = (p) => (!S.f.acc || p.byEmail === S.f.acc) && (!S.f.pack || packOf(p) === S.f.pack) && (!S.f.type || kind(p) === S.f.type) && match(p.customer, p.key, p.byEmail);
    const list = mine.filter((p) => (!S.f.month || ym(p.at) === S.f.month) && pass(p)).sort((a, b) => b.at - a.at);
    const sum = (l) => l.reduce((a, p) => a + p.amount, 0);
    const ok = list.filter((p) => !p.refunded), back = list.filter((p) => p.refunded), net = sum(ok);
    const pct = (n) => net ? (n / net * 100).toFixed(1) + '%' : '0%';
    let trend = '';
    if (S.f.month) {
      const [y, m] = S.f.month.split('-').map(Number), prevKey = ym(new Date(y, m - 2, 1).getTime());
      const prev = sum(mine.filter((p) => !p.refunded && ym(p.at) === prevKey && pass(p)));
      if (prev) trend = `${net >= prev ? 'Tăng' : 'Giảm'} ${Math.abs((net - prev) / prev * 100).toFixed(1)}% so với tháng trước`;
    }
    const packs = Object.entries(ok.reduce((o, p) => { const x = (o[packOf(p)] ||= { n: 0, a: 0 }); x.n++; x.a += p.amount; return o; }, {})).sort((a, b) => b[1].a - a[1].a);
    const label = (k) => k === 'Tạo mới' ? 'Tạo mới' : k;
    const split = (name, color) => { const l = ok.filter((p) => kind(p) === name); return h`<div style="flex:1;min-width:150px;padding:14px;border-radius:12px;background:${color}"><span class="mut">${label(name)}</span><b style="display:block;font-size:22px">${money(sum(l))}</b><span class="mut">${l.length} giao dịch</span></div>`; };
    const box = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px';
    const listed = (p) => planOf(p)?.price ?? (!p.lifetime && p.hours <= MAXH ? priceFor(p.hours) : 0);
    return h`<style>.revBadge{display:inline-grid;place-items:center;width:27px;height:27px;color:var(--tone);background:color-mix(in srgb,currentColor 11%,transparent);border-radius:8px;vertical-align:middle;margin-right:8px;flex:none}.revBadge svg{width:17px;height:17px}.stat>.mut:has(.revBadge){display:flex;align-items:center;line-height:1.4}.stat>.mut{color:var(--tx);font-weight:600}.stat b .mut{font-size:12px;font-weight:400;line-height:1.6;margin-top:6px}.tw tbody tr:hover{background:var(--oks)}.tw td{white-space:nowrap}.tw th,.tw td{padding-left:5px;padding-right:5px}.tw td .btn{padding:0 10px}.tw td .row{flex-wrap:nowrap}</style><div class="row">${sel('month', 'Tháng', [['', 'Tất cả'], ...months.map((m) => [m, m])])}<span class="sp"></span>${sel('pack', 'Gói', [['', 'Tất cả'], ...[...new Set(mine.map(packOf))].map((n) => [n, n])])}${sel('type', 'Loại', [['', 'Tất cả'], ['Tạo mới', 'Tạo mới'], ['Gia hạn', 'Gia hạn']])}${sel('acc', 'Người thu', [['', 'Tất cả'], ...[...new Set(mine.map((p) => p.byEmail))].map((e) => [e, e])])}</div>
    <div class="stats">${stat(h`${revBadge('revenue','var(--ac)')}Doanh thu gộp (Gross Revenue)`, h`${money(sum(list))}<div class="mut">${list.length} khoản thu</div>`)}${stat(h`${revBadge('undo','var(--bad)')}Hoàn tiền (Refunds)`, h`${money(sum(back))}<div class="mut">${back.length} giao dịch • Tỷ lệ hoàn ${list.length ? (100*back.length/list.length).toLocaleString("vi-VN",{maximumFractionDigits:1}) : 0}%</div>`, 'var(--bad)')}${stat(h`${revBadge('revUp','var(--ok)')}Doanh thu thuần (Net Revenue)`, h`${money(net)}<div class="mut">${trend || 'Doanh thu gộp trừ hoàn tiền'}</div>`, 'var(--ok)')}${stat(h`${revBadge('revBox','#9772e8')}Phân bổ theo gói`, h`<div class="mut">${packs.length ? packs.map(([n, x]) => x.n+" "+n).join(" • ") : 'Chưa bán gói nào'}</div>`, 'var(--wn)')}</div>
    <div style="${box}"><div class="card"><h2>${revBadge('revBars','var(--ac)')}Doanh thu theo Gói dịch vụ</h2><div class="mut">Tỷ trọng từng gói trong doanh thu thuần</div>${packs.length ? packs.map(([n, x],i) => h`<div class="row" style="margin-top:10px"><span>${n}</span><span class="sp"></span><b>${money(x.a)}</b><span class="mut">${pct(x.a)}</span></div><div style="height:7px;border-radius:4px;background:var(--soft)"><div style="height:100%;border-radius:4px;background:${['var(--ac)','#229bb3','#0aab84','#94a3b8'][Math.min(i,3)]};width:${pct(x.a)}"></div></div>`) : h`<p class="mut">Chưa có dữ liệu</p>`}</div>
    <div class="card"><h2>${revBadge('revPie','var(--ok)')}Cơ cấu Doanh thu</h2><p class="mut">Doanh thu thuần từ tạo mới và gia hạn KEY</p><div class="row" style="align-items:stretch">${split('Tạo mới', 'var(--acs)')}${split('Gia hạn', 'var(--oks)')}</div></div></div>
    <div class="row">${search('Tìm theo tên khách, KEY hoặc người thu')}<span class="sp"></span>${btn('xrev', '', 'Xuất Excel', 'ok')}${btn('addpay', '', '+ Thêm giao dịch', 'pri')}</div>
    <h2>${revBadge('revList','var(--ac)')}Chi tiết Giao dịch Doanh thu</h2>
    ${table([th('Ngày giờ', 'revenue.at'), th('Khách hàng', 'revenue.cust'), th('KEY', 'revenue.key'), th('Loại', 'revenue.kind'), th('Gói mua'), th('Quy đổi (Giờ)', 'revenue.hours'), th('Giá niêm yết'), th('Thực thu', 'revenue.amount'), th('Trạng thái'), th('Người thu', 'revenue.by'), th('Thao tác')], sorted('revenue', list).map((p) => h`<tr><td>${dt(p.at)}</td><td>${p.customer || '—'}</td><td>${p.key}</td><td><span class="tag" style="background:${kind(p)==='Tạo mới'?'var(--acs)':'var(--oks)'}">${label(kind(p))}</span></td><td>${packOf(p)}</td><td>${p.lifetime ? 'Vĩnh viễn' : p.hours + ' giờ'}</td><td>${listed(p) ? money(listed(p)) : '—'}</td><td>${p.refunded ? h`<s>${money(p.amount)}</s>` : money(p.amount)}</td><td>${p.refunded ? h`<span class="tag expired">Đã hoàn tiền</span>` : h`<span class="tag" style="background:var(--oks);color:var(--ok)">Đã hoàn tất</span>`}</td><td>${p.byEmail}</td><td><div class="row">${S.sup && !p.refunded && btn('refund', p.id, 'Hoàn tiền')}${btn('payinfo', p.id, 'Xem chi tiết')}${S.sup && btn('delpay', p.id, 'Xoá', 'bad')}</div></td></tr>`))}
    <p><b>Tổng cộng: ${ok.length} giao dịch • ${ok.reduce((a, p) => a + (p.hours || 0), 0)} giờ + ${ok.filter((p) => p.lifetime).length} Vĩnh viễn • Doanh thu thực tế: ${money(net)}</b></p>`;
  },
  sales() {
    const by = {};
    S.data.payments.filter((p) => !p.refunded && (S.sup || p.by === S.user.uid) && (!S.f.month || ym(p.at) === S.f.month)).forEach((p) => { const r = (by[p.byEmail] ||= { n: 0, h: 0, a: 0, list: [] }); r.n++; r.h += p.hours || 0; r.a += p.amount; r.list.push(p); });
    const months = [...new Set(S.data.payments.map((p) => ym(p.at)))].sort().reverse();
    return h`<div class="row">${sel('month', 'Tháng', [['', 'Tất cả'], ...months.map((m) => [m, m])])}</div>${table([th('Hạng', 'sales.rank'), th('Người thu', 'sales.by'), th('Số khoản', 'sales.n'), th('Số giờ đã bán', 'sales.hours'), th('Doanh số', 'sales.amount'), th('')], sorted('sales', Object.entries(by).sort((a, b) => b[1].a - a[1].a).map(([email, r], i) => ({ ...r, email, rank: i + 1 }))).map((r) => h`<tr><td><b>${r.rank}</b></td><td>${uname(r.email)}</td><td>${r.n}</td><td>${r.h}</td><td><b>${money(r.a)}</b></td><td>${btn('who', r.email, 'Chi tiết')}</td></tr>`))}`;
  },
  pricing() {
    const list = sortedPlans(), edit = can('pricing', 'edit');
    return h`<div class="row"><span class="mut">Giá mới chỉ áp dụng cho giao dịch từ lúc lưu.${edit ? ' Kéo thẻ (hoặc bấm ↑ ↓) để đổi thứ tự.' : ''}</span><span class="sp"></span>${edit && btn('autosort', '', 'Tự sắp xếp theo thời hạn')}${can('pricing', 'add') && btn('plan', '', '+ Thêm gói', 'pri')}</div>
    ${list.length ? h`<div class="plans">${list.map((p, i) => h`<div class="card plan ${p.active === false ? 'off' : ''}" data-plan="${p.id}" draggable="${edit ? 'true' : 'false'}">
      <div class="row">${edit && h`<span class="grip" aria-hidden="true">⠿</span>`}<b>${p.name}</b><span class="sp"></span><span class="mut">${p.hours ? durText(p.hours) : 'Vĩnh viễn'}</span></div>
      <div class="price">${money(p.price)}</div><div class="mut">${p.hours ? money(Math.round(p.price / p.hours)) + '/giờ' : 'Trả một lần'}</div>
      ${oddPrice(p) && h`<div class="tag expiring" style="white-space:normal">Rẻ hơn gói ngắn hơn, kiểm tra lại</div>`}
      <div class="row">${edit ? h`<button type="button" role="switch" aria-checked="${p.active !== false}" class="switch" data-act="ptoggle" data-id="${p.id}" aria-label="Bật tắt ${p.name}"></button>` : ''}<span class="mut">${p.active === false ? 'Đang tắt' : 'Đang bật'}</span><span class="sp"></span>${edit && h`${btn('up', p.id, '↑', 'sq', i === 0)}${btn('down', p.id, '↓', 'sq', i === list.length - 1)}${btn('plan', p.id, 'Sửa')}`}${can('pricing', 'delete') && ibtn('delplan', p.id, 'trash', 'Xoá gói', 'bad')}</div></div>`)}</div>` : h`<div class="card mut">Chưa có gói giá — bấm "Thêm gói"</div>`}
    ${S.sup && h`<h2>Lịch sử thay đổi giá</h2>${table([th('Thời gian', 'prices.at'), th('Gói', 'prices.name'), th('Giá cũ', 'prices.from'), th('Giá mới', 'prices.to'), th('Người sửa', 'prices.by')], sorted('prices', [...S.data.priceHistory].sort((a, b) => b.at - a.at)).map((p) => h`<tr><td>${dt(p.at)}</td><td>${p.name}</td><td>${money(p.from)}</td><td>${money(p.to)}</td><td>${p.by}</td></tr>`))}`}`;
  },
  perms() {
    const m = S.data.admins.find((a) => a.id === S.member);
    if (m) {
      const p = m.perms || DEFAULT_PERMS;
      return h`<div class="row">${btn('back', '', '‹ Quay lại')}</div><div class="card member"><div class="who3"><span class="avatar">${(uname(m.email) || '?').slice(0, 1).toUpperCase()}</span><div><b>${uname(m.email)} <span class="mut">Admin phụ</span></b><div class="row">${accKind(m)}${staffTag(m)}</div></div></div><div class="actions">${btn('staffpass', m.id, 'Đổi mật khẩu', 'pri')}${!isUserAcc(m.email) && btn('sendreset', m.id, 'Gửi link đặt lại MK')}${btn('lockstaff', m.id, m.disabled ? 'Mở khoá' : 'Khoá', m.disabled ? '' : 'bad')}${btn('revoke', m.id, 'Thu hồi quyền', 'bad')}</div></div>
      <form class="permform" data-form="perms"><div class="card"><div class="row" style="padding-bottom:10px"><h2 style="margin:0">Quyền được dùng</h2><span class="tag ${presetOf(p) ? 'active' : 'expiring'}" id="presetNow">${presetOf(p)?.[1] || 'Tuỳ chỉnh'}</span><span class="sp"></span>
      <div class="presets"><span class="mut">Mẫu phân quyền nhanh:</span>${PRESETS.map(([id, name, desc, , icon]) => h`<button type="button" class="preset ${presetOf(p)?.[0] === id ? 'on' : ''}" data-act="preset" data-id="${id}" title="${desc}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg>${name}</button>`)}<span class="preset custom ${presetOf(p) ? '' : 'on'}" data-preset="custom" title="Tự tick từng quyền theo ý bạn — tự sáng khi khác mọi mẫu."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>Tuỳ chỉnh</span><button type="button" class="preset clear" data-act="clearperms" title="Bỏ tick tất cả quyền (nhân viên sẽ không thấy mục nào)."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>Xoá hết</button></div></div>
      </div>${Object.entries(MATRIX).map(([sec, acts]) => h`<details class="card pgroup" open><summary>${ic(sec)}<b>${PAGES.find((x) => x[0] === sec)[1]}</b></summary><div class="checks">${Object.entries(acts).map(([a, t]) => h`<label><input type="checkbox" name="${sec}.${a}" ${p[sec]?.[a] ? 'checked' : ''}>${t}</label>`)}</div></details>`)}<p class="mut note">Tắt "Xem" sẽ ẩn mục và tắt mọi quyền trong mục. Quyền này ẩn/hiện nút trên trang; muốn chặn cả ở máy chủ cần siết Firestore Rules.</p><button class="btn pri save">Lưu quyền</button></form>`;
    }
    return h`${S.data.accessRequests.map((r) => h`<div class="card row"><b>Yêu cầu truy cập</b><span>${uname(r.email)}</span><span class="sp"></span>${btn('dismiss', r.id, 'Bỏ qua')}${btn('grant', r.id, 'Cấp quyền', 'pri')}</div>`)}
    ${invites().map((e) => h`<div class="card row"><b>Đang chờ</b><span>${e}</span><span class="mut">Đã gửi link đặt mật khẩu — nhân viên đăng nhập 1 lần là tự được cấp quyền</span><span class="sp"></span>${btn('resendinvite', e, 'Gửi lại link')}${btn('cancelinvite', e, 'Huỷ mời', 'bad')}</div>`)}
    ${chips([['', 'Tất cả', S.data.admins.length], ...['full', 'sales', 'support', 'view'].map((id) => [id, PRESET_LABEL[id], S.data.admins.filter((a) => staffPreset(a) === id).length])])}
    <div class="row"><span class="mut">Super Admin cố định: ${SUPERS.join(', ')}</span><span class="sp"></span>${btn('staffuser', '', '+ Tạo tên đăng nhập', 'pri')}${btn('staff', '', '+ Thêm bằng email')}</div>
    ${table([th('Tài khoản', 'admins.email'), th('Vai trò', 'admins.role'), th('Trạng thái'), th('Thao tác')], sorted('admins', S.data.admins.filter((a) => !S.f.state || staffPreset(a) === S.f.state)).map((a) => h`<tr><td>${uname(a.email) || a.id} ${accKind(a)}</td><td>${isSuperRow(a) ? 'Super Admin' : h`Admin phụ<div class="mut">${presetOf(a.perms || DEFAULT_PERMS)?.[1] || 'Tuỳ chỉnh'}</div>`}</td><td>${staffTag(a)}</td><td>${!isSuperRow(a) && h`<div class="row">${btn('member', a.id, 'Phân quyền', 'pri')}${btn('staffpass', a.id, 'Đổi MK')}${!isUserAcc(a.email) && btn('sendreset', a.id, 'Gửi link MK')}${btn('lockstaff', a.id, a.disabled ? 'Mở khoá' : 'Khoá', a.disabled ? '' : 'bad')}${btn('revoke', a.id, 'Thu hồi', 'bad')}</div>`}</td></tr>`))}`;
  },
  templates() {
    const text = S.data.settings.find((s) => s.id === 'template')?.text || TPL;
    const sample = { key: 'AAP-ABCD-EFGH-JKLM', label: 'Khách hàng mẫu', isLifetime: false, expiresAt: Date.now() + 30 * DAY, maxDevices: 1 };
    return h`<div class="stats"><form class="card" data-form="tpl"><h2>Mẫu tin nhắn</h2><textarea class="tpl" name="text" ${can('templates', 'edit') ? '' : 'readonly'}>${text}</textarea><p class="mut">Biến: {key} {customer} {duration} {devices}</p>${can('templates', 'edit') && h`<div class="row"><button class="btn pri">Lưu mẫu</button><button type="button" class="btn" data-act="tplreset">Khôi phục mặc định</button></div>`}</form>
    <div class="card"><h2>Xem trước</h2><pre>${message(sample)}</pre></div></div>`;
  },
  logs() {
    const since = S.f.days ? Date.now() - Number(S.f.days) * DAY : 0;
    const list = S.data.auditLog.filter((l) => l.at >= since && (!S.f.lacc || l.by === S.f.lacc) && match(l.action, l.by)).sort((a, b) => b.at - a.at).slice(0, 200);
    return h`<div class="row">${search('Tìm hành động, tài khoản')}${sel('days', 'Thời gian', [['', 'Tất cả'], ['1', '24 giờ'], ['7', '7 ngày'], ['30', '30 ngày']])}${sel('lacc', 'Tài khoản', [['', 'Tất cả'], ...[...new Set(S.data.auditLog.map((l) => l.by))].map((e) => [e, e])])}</div>
    <ol class="card timeline">${list.length ? list.map((l) => h`<li><b>${l.action}</b><div class="mut">${dt(l.at)} · ${uname(l.by)}</div></li>`) : h`<li class="mut">${filtered() ? h`Không có kết quả. ${btn('clear', '', 'Xóa bộ lọc')}` : 'Chưa có dữ liệu'}</li>`}</ol>`;
  },
};

const GOOGLE_G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

function loginView() {
  return h`<div class="lwrap"><form class="login card" data-form="login">
  <div class="lhead"><img class="llogo" src="./logo.svg" alt="Anti AI Photo" width="64" height="64"><h1>Anti AI Photo</h1><p class="mut">Trang quản trị · chỉ dành cho tài khoản được cấp quyền</p></div>
  ${S.err && h`<div class="tag expired lerr">${S.err}</div>`}
  ${S.user ? h`<div class="mut" style="text-align:center">UID: ${S.user.uid}</div>${btn('out', '', 'Đăng xuất')}` : h`<label class="lf"><span>Email hoặc tên đăng nhập</span><input name="email" type="text" placeholder="ten@email.com hoặc tendangnhap" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label class="lf"><span>Mật khẩu</span><input name="password" type="password" placeholder="••••••••" autocomplete="current-password" required></label><div class="lrow"><span class="sp"></span><button type="button" class="link" data-act="forgot">Quên mật khẩu?</button></div><button class="btn pri lbtn">Đăng nhập</button><div class="lor"><span>hoặc</span></div><button type="button" class="btn lbtn" data-act="google">${new Safe(GOOGLE_G)}Đăng nhập với Google</button>`}
  </form><p class="mut lfoot">© ${new Date().getFullYear()} Anti AI Photo</p></div>`;
}

const productSwitch = () => Object.entries(PRODUCTS).map(([id, p]) => h`<button type="button" class="btn chip ${S.product === id ? 'on' : ''}" data-act="product" data-id="${id}" aria-pressed="${S.product === id}">${p.name}</button>`);
function headAction() {
  if (S.page === 'trials') return h`<button type="button" class="btn sq findbtn" data-act="findq" aria-label="Tìm và lọc máy">${ic('filter')}</button>`;
  if (S.page === 'keys' && can('keys', 'create')) return btn('new', '', '+ Tạo KEY mới', 'pri');
  if (S.page === 'customers') return h`${can('customers', 'export') && btn('xcust', '', 'Xuất Excel', 'ok')}${can('customers', 'edit') && btn('cust', '', '+ Thêm khách', 'pri')}`;
  return '';
}
function tools() {
  const alerts = S.data.licenses.filter(soon).length + S.data.accessRequests.length, me = uname(S.user.email);
  return h`<header class="topbar"><img class="mlogo" src="./logo.svg" alt="" width="30" height="30"><div class="seg">${productSwitch()}</div><button type="button" class="btn finder" data-act="palette">${ic('search')}<span>Tìm kiếm nhanh</span><kbd>Ctrl+K</kbd></button><button type="button" class="btn sq bell" data-act="bell" aria-label="Thông báo: ${alerts}">${ic('bell')}${alerts > 0 && h`<i>${alerts}</i>`}</button><button type="button" class="who2" data-act="account" aria-label="Tài khoản"><span class="avatar">${me.slice(0, 1).toUpperCase()}</span><span class="name">${me.split('@')[0]}</span></button></header>`;
}
const skeleton = () => h`<div class="kpis">${[1, 2, 3, 4].map(() => h`<div class="card skeleton" style="height:96px"></div>`)}</div><div class="card skeleton" style="height:320px" role="status" aria-label="Đang tải dữ liệu"></div>`;
function tabbar() {
  const items = [['dash', 'Tổng quan'], ['keys', 'Quản lý KEY'], ['customers', 'Khách hàng'], ['trials', 'Dùng thử']].filter(([id]) => allowed(id));
  return h`<nav class="tabbar">${items.map(([id, t]) => h`<button type="button" class="${S.page === id ? 'on' : ''}" data-act="page" data-id="${id}">${ic(id)}<span>${t}</span></button>`)}<button type="button" data-act="more">${ic('more')}<span>Thêm</span></button></nav>`;
}
function renderDrawer() {
  const c = S.admin && S.drawer && customers().find((x) => x.id === S.drawer), box = $('#drawer');
  document.body.classList.toggle('drawer-open', Boolean(c));
  if (!c) { box.innerHTML = ''; return; }
  if (box.dataset.id === c.id && box.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') return;
  box.dataset.id = c.id;
  const live = c.keys.filter((k) => ['active', 'expiring'].includes(health(k)));
  const pays = custPays(c.id).filter((p) => S.sup || p.by === S.user.uid).sort((a, b) => b.at - a.at);
  box.innerHTML = h`<aside class="drawer" role="dialog" aria-label="Chi tiết khách hàng"><div class="row"><h2>${c.pinned ? '★ ' : ''}${c.name}</h2><span class="sp"></span>${btn('dclose', '', 'Đóng')}</div><div class="mut">${c.code} · ${c.contact || 'Chưa có liên hệ'}</div>
    ${can('revenue') && h`<div>Tổng chi tiêu<div class="price">${money(paidBy(c))}</div></div>`}
    <h2>KEY đang hoạt động</h2><ul class="lines">${live.map((k) => h`<li><span>${k.key}</span>${k.isLifetime ? h`<span class="tag active">Vĩnh viễn</span>` : expiry(k.expiresAt || 0)}</li>`)}${!live.length && h`<li class="mut">Không có</li>`}</ul>
    ${can('revenue') && h`<h2>Lịch sử mua hàng</h2><ul class="lines">${pays.slice(0, 20).map((p) => h`<li><span>${dt(p.at)}<div class="mut">${p.key}${p.refunded ? ' · đã hoàn' : ''}</div></span><b>${money(p.amount)}</b></li>`)}${!pays.length && h`<li class="mut">Chưa có</li>`}</ul>`}
    ${can('customers', 'edit') && h`<form data-form="note"><h2>Ghi chú nhanh</h2><textarea name="note" maxlength="500" rows="3">${c.note}</textarea><button class="btn pri">Lưu ghi chú</button></form>`}
    <div class="row">${can('keys', 'create') && btn('newfor', c.id, '+ Tạo KEY', 'pri')}${can('customers', 'hours') && btn('hours', c.id, '+ Giờ', '', !c.keys.length)}${S.sup && btn('cundo', c.id, '↶ Hoàn cộng giờ', 'warn', !lastKey(c))}${btn('ckeys', c.id, 'Xem KEY')}${can('revenue') && btn('history', c.id, 'Lịch sử mua')}${can('customers', 'edit') && h`${btn('cust', c.id, 'Sửa')}${btn('pin', c.id, c.pinned ? 'Bỏ VIP' : 'Đặt VIP')}`}${S.sup && btn('delcust', c.id, 'Xóa khách hàng', 'bad')}</div></aside>`.s;
}

/* ---------- command palette ---------- */
function commands() {
  const go = (page, q = '') => () => { ACT.page(page); S.q = q; render(); };
  return [
    can('keys', 'create') && { group: 'quick', icon: 'keys', label: 'Tạo KEY mới', kbd: 'N', run: () => createDialog() },
    { group: 'quick', icon: 'swap', label: `Chuyển sang ${PRODUCTS[S.product === 'lich' ? 'photo' : 'lich'].name}`, run: () => ACT.product(S.product === 'lich' ? 'photo' : 'lich') },
    { group: 'quick', icon: 'theme', label: 'Đổi giao diện Sáng / Tối', run: () => ACT.theme() },
    S.sup && { group: 'quick', icon: 'logs', label: 'Mở Nhật ký hệ thống (Audit Log)', run: go('logs') },
    ...PAGES.filter((p) => allowed(p[0])).map((p) => ({ group: 'page', icon: p[0], label: p[1], hint: 'Trang', run: go(p[0]) })),
    ...(can('keys') ? S.data.licenses.map((k) => ({ group: 'data', icon: 'keys', label: `${k.key} • ${k.label || '—'}`, hint: 'KEY', find: (k.boundDevices || []).join(' '), run: go('keys', k.key) })) : []),
    ...(can('customers') ? customers().map((c) => ({ group: 'data', icon: 'customers', label: c.name, hint: c.contact || 'Khách hàng', find: c.code, run: () => { ACT.page('customers'); ACT.detail(c.id); } })) : []),
  ].filter(Boolean);
}
function openPalette() {
  if (!S.admin || $('.cmd-backdrop') || S.dlg) return;
  const all = commands(), box = document.createElement('div');
  box.className = 'cmd-backdrop';
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
  box.innerHTML = h`<div class="cmd-box" role="dialog" aria-modal="true" aria-label="Tìm nhanh"><div class="cmd-top"><div class="cmd-field">${ic('search')}<input class="cmd-input" placeholder="Tìm KEY, khách hàng, lệnh nhanh…" aria-label="Tìm nhanh" autocomplete="off" enterkeyhint="go"><button type="button" class="cmd-clear" aria-label="Xoá nội dung tìm" hidden>${ic('x')}</button><kbd>${shortcut}</kbd></div><button type="button" class="cmd-close">Đóng</button></div><div class="cmd-list"></div><div class="cmd-foot">Nhấn ↑↓ để di chuyển • Enter để chọn</div></div>`.s;
  const input = box.querySelector('input'), list = box.querySelector('.cmd-list'), clear = box.querySelector('.cmd-clear');
  const GROUPS = [['quick', 'Hành động nhanh'], ['page', 'Danh mục trang'], ['data', 'KEY & khách hàng']];
  let at = 0, shownItems = [];
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    clear.hidden = !input.value;
    // nothing typed: actions and pages only; keys and customers appear once searching
    const hits = all.filter((c) => (q ? `${c.label} ${c.hint || ''} ${c.find || ''}`.toLowerCase().includes(q) : c.group !== 'data'));
    shownItems = GROUPS.flatMap(([g]) => hits.filter((c) => c.group === g).slice(0, g === 'data' ? 12 : 20));
    at = Math.max(0, Math.min(at, shownItems.length - 1));
    list.innerHTML = shownItems.length ? h`${shownItems.map((c, i) => h`${(!i || shownItems[i - 1].group !== c.group) && h`<div class="cmd-group">${GROUPS.find((g) => g[0] === c.group)[1]}</div>`}<button type="button" class="cmd-item ${i === at ? 'active' : ''}" data-i="${i}">${ic(c.icon)}<span>${c.label}</span>${c.kbd ? h`<kbd>${c.kbd}</kbd>` : c.hint && h`<small>${c.hint}</small>`}</button>`)}`.s : '<div class="cmd-empty">Không tìm thấy</div>';
    list.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
  };
  const pick = (i) => { const c = shownItems[i]; box.remove(); c?.run(); };
  clear.onclick = () => { input.value = ''; at = 0; draw(); input.focus(); };
  box.querySelector('.cmd-close').onclick = () => box.remove();
  input.oninput = () => { at = 0; draw(); };
  input.onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + shownItems.length) % (shownItems.length || 1); draw(); }
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); pick(at); }
  };
  box.onclick = (e) => { const item = e.target.closest('[data-i]'); if (item) pick(Number(item.dataset.i)); else if (e.target === box) box.remove(); };
  document.body.append(box);
  draw();
  input.focus();
}

function render() {
  if (S.bootError) {
    $('#app').innerHTML = h`<div class="boot-screen" role="alert" style="padding:28px;text-align:center"><div style="max-width:420px;display:grid;justify-items:center;gap:12px"><img src="./logo.svg" alt="Admin"><h2>Chưa thể kết nối Admin</h2><p style="color:var(--mut);white-space:normal">${S.bootError}</p><button type="button" class="btn pri" id="boot-retry">Thử kết nối lại</button><small style="color:var(--mut)">Dữ liệu và tài khoản của bạn không bị xoá.</small></div></div>`.s;
    $('#boot-retry')?.addEventListener('click', bootstrapAdmin, { once: true });
    return;
  }
  if (!S.ready) { $('#app').innerHTML = '<div class="boot-screen" role="status" aria-label="Loading"><img src="./logo.svg" alt="Admin"><span class="boot-spinner" aria-hidden="true"></span></div>'; return; }
  if (!S.admin) { $('#app').innerHTML = loginView().s; $('#modal').innerHTML = ''; $('#drawer').innerHTML = ''; shown = null; return; }
  if (!allowed(S.page)) S.page = PAGES.find((p) => allowed(p[0]))?.[0] || 'keys';
  const focus = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  document.body.dataset.page = S.page;
  document.body.classList.toggle('drawer-open', Boolean(S.drawer));
  const count = { keys: S.data.licenses.length, trials: S.data.trials.length, perms: S.data.accessRequests.length || '' };
  let group = '';
  const menu = PAGES.map(([id, label, , g]) => { if (g) group = g; if (!allowed(id)) return ''; const head = group; group = ''; return h`${head && h`<div class="group">${head}</div>`}<button class="menu ${S.page === id ? 'on' : ''}" data-act="page" data-id="${id}">${ic(id)}<span>${label}</span>${count[id] !== undefined && count[id] !== '' && h`<i>${count[id]}</i>`}</button>`; });
  $('#app').innerHTML = h`<div class="shell"><aside><div class="brand"><img class="logo" src="./logo.svg" alt="" width="40" height="40"><div><b>${product().name}</b><small>ADMIN</small></div></div>${menu}
  <div class="foot"><button class="btn" data-act="theme">Sáng / Tối</button><div>${ACCENTS.slice(0, 3).map((c) => h`<button class="dot" style="background:${c}" data-act="accent" data-id="${c}" aria-label="Đổi màu nút"></button>`)}</div><div class="who">${uname(S.user.email)}</div></div></aside>
  <main>${S.page !== 'revenue' && tools()}<div class="row head"><div><h1>${PAGES.find((p) => p[0] === S.page)[2]}</h1><div class="mut"><span class="livedot"></span>Tự động cập nhật · ${dt(S.at)}</div></div><span class="sp"></span>${S.page === 'revenue' ? h`${S.sup && btn('backup', '', 'Sao lưu JSON', 'top blue')}${btn('pass', '', 'Đổi mật khẩu', 'top violet')}${btn('out', '', 'Thoát', 'top rose')}` : headAction()}</div>
  ${S.page === 'revenue' && h`<div class="row">${productSwitch()}</div>`}
  ${S.err && h`<div class="card tag expired" style="white-space:normal">${S.err}</div>`}
  ${S.missing.length > 0 && h`<div class="card tag expiring" style="white-space:normal">Chưa đọc được: ${S.missing.join(', ')}. Cần thêm Firestore Rules trong file firestore-additions.rules.</div>`}
  ${S.at ? VIEW[S.page]() : skeleton()}</main>${tabbar()}</div>`.s;
  renderDrawer();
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
  $('#modal').innerHTML = d ? h`<div class="ov"><form class="dlg ${d.wide ? 'wide' : ''}" data-form="dlg" role="dialog" aria-modal="true"><div class="dhead"><h2>${d.title}</h2><button type="button" class="dx" data-act="close" aria-label="Đóng">${ic('x')}</button></div>${d.body}<div class="row dfoot"><span class="sp"></span><button type="button" class="btn" data-act="close">${d.ok ? 'Huỷ' : 'Đóng'}</button>${d.ok && h`<button class="btn ${d.cls || 'pri'}">${d.ok}</button>`}</div></form></div>`.s : '';
}
const field = (label, name, value = '', attrs = '') => h`<label>${label}<input name="${name}" value="${value}" ${new Safe(attrs)}></label>`;
const confirmDlg = (title, text, ok, fn, cls = 'bad', reason = false) => open({ title, body: h`<p>${text}</p>${reason && field('Lý do (bắt buộc)', 'reason', '', 'required')}`, ok, cls, submit: fn });

// Hours and money are linked both ways; every added hour produces a payment.
function timeFields(start = 720) {
  if (!timed().length) return h`<p class="tag expiring" style="white-space:normal">Chưa có bảng giá nên chưa tính được tiền. ${S.sup ? 'Hãy thêm gói giá ở mục Bảng giá.' : 'Hãy báo Super Admin thêm gói giá.'}</p>`;
  // nút chọn nhanh lấy từ mục Bảng giá, đúng thứ tự đã sắp
  const packs = sortedPlans().filter((p) => p.active !== false && p.price > 0);
  return h`<div class="pills">${packs.map((p) => h`<button type="button" class="pill" data-act="dur" data-id="${p.hours ? p.id : 'life'}" data-hours="${p.hours || ''}">${p.name}</button>`)}${lifePlan() && !packs.some((p) => !p.hours) && h`<button type="button" class="pill" data-act="dur" data-id="life">Vĩnh viễn</button>`}</div>
  <div class="pills adds"><span class="mut">Cộng nhanh:</span>${[[1, '+1h'], [6, '+6h'], [24, '+24h'], [168, '+7 ngày'], [720, '+30 ngày']].map(([n, t]) => h`<button type="button" class="pill" data-act="quick" data-id="${n}">${t}</button>`)}</div>
  <input type="hidden" name="pack" value="">
  <input type="hidden" name="life" value="">
  <div class="cols"><div class="f"><span>Số giờ</span><div class="stepper"><button type="button" data-act="step" data-id="-1" aria-label="Bớt 1 giờ">−</button><input name="hours" aria-label="Số giờ" inputmode="numeric" value="${start}"><button type="button" data-act="step" data-id="1" aria-label="Thêm 1 giờ">+</button></div></div>
  <div class="f"><span>Số tiền (đ)</span><div class="money"><input name="amount" aria-label="Số tiền (đ), nhập tiền thì tự ra số giờ" inputmode="numeric" value="${num(priceFor(start))}"><i>đ</i></div></div></div>
  <p class="guard" data-guard hidden></p><div class="preview"><p data-sum aria-live="polite"></p></div>`;
}
// keep the other box, the new expiry and the summary up to date
function sync(f, from) {
  if (!f?.hours || !f.life) return;
  const life = f.life.value === '1';
  if (from === 'amount' || from === 'hours') f.pack.value = '';
  if (from === 'amount') { const a = digits(f.amount.value); f.amount.value = num(a); f.hours.value = hoursFor(a) || ''; }
  if (from === 'hours') { const n = Math.min(MAXH, digits(f.hours.value)); f.hours.value = n || ''; f.amount.value = num(priceFor(n)); }
  f.hours.disabled = f.amount.disabled = life;
  const chosen = f.pack.value;
  if (life) { f.hours.value = ''; f.amount.value = num(lifePlan()?.price); }
  const hours = digits(f.hours.value), amount = digits(f.amount.value), qty = f.qty ? (norm(f.custom.value) ? 1 : Math.min(20, Math.max(1, digits(f.qty.value)))) : 1;
  const k = f.key && S.data.licenses.find((x) => x.id === f.key.value);
  const until = life ? 'Vĩnh viễn' : hours ? dt((k ? Math.max(Date.now(), k.expiresAt || 0) : Date.now()) + hours * HOUR) : '—';
  const pack = S.data.plans.find((p) => p.id === f.pack.value);
  const cost = pack ? pack.price : priceFor(hours);
  const spare = !life && amount > cost ? ` · dư ${money(amount - cost)} so với bảng giá` : '';
  const parts = life ? '' : pack ? pack.name : hours ? combo(hours) : '';
  const standard = life ? lifePlan()?.price || 0 : priceFor(hours), guard = f.querySelector('[data-guard]');
  const gap = standard && amount ? (amount - standard) / standard : 0;
  if (guard) { guard.hidden = Math.abs(gap) <= 0.2; guard.textContent = `⚠ Đơn giá ${gap > 0 ? 'cao hơn' : 'thấp hơn'} giá chuẩn ${Math.round(Math.abs(gap) * 100)}% (chuẩn ${money(standard)}).`; }
  const rate = !life && hours ? ` · ${money(Math.round(amount / hours))}/giờ` : '';
  const out = f.querySelector('[data-sum]');
  f.querySelectorAll('.pill[data-act=dur]').forEach((b) => b.classList.toggle('on', life ? b.dataset.id === 'life' : chosen ? b.dataset.id === chosen : Number(b.dataset.hours) === hours));
  if (out) out.textContent = !life && !hours ? `Số tiền chưa đủ mua 1 giờ (${money(priceFor(1))}).` : `${life ? 'Vĩnh viễn' : durText(hours)}${parts ? ` (${parts})` : ''} · ${money(amount)}${qty > 1 ? ` mỗi key, tổng ${money(amount * qty)}` : ''}${spare}${rate}\nHạn mới: ${until} · Người thu: ${S.user.email}`;
}
function readTime(v) {
  if (!S.data.plans.length) throw new Error('Chưa có bảng giá.');
  const lifetime = v.life === '1';
  const hours = lifetime ? 0 : Math.min(MAXH, digits(v.hours));
  const amount = lifetime ? lifePlan()?.price || 0 : digits(v.amount);
  if (!lifetime && !hours) throw new Error('Nhập số giờ hoặc số tiền đủ mua ít nhất 1 giờ.');
  if (!amount) throw new Error('Thêm giờ phải có số tiền lớn hơn 0.');
  return { lifetime, hours, amount };
}
const saveError = (e) => (e?.code === 'permission-denied' ? new Error('Firestore từ chối. Chưa lưu KEY và khoản thu — kiểm tra đã Publish Rules mới.') : e);
// Takes back a create/renew just made, unless the key has been changed since.
function quickUndo(steps) {
  return () => run(async () => {
    const ops = [];
    for (const { id, expiresAt, patch, pay } of steps) {
      const now = await store.get('licenses', id);
      if (!now || (now.expiresAt ?? null) !== expiresAt) throw new Error(`KEY ${id} đã thay đổi, không hoàn tác tự động.`);
      ops.push(['update', 'licenses', id, { ...patch, updatedAt: NOW }], ['update', 'payments', pay, { refunded: true }]);
    }
    await store.batch(ops);
  }, 'Đã hoàn tác');
}
function createDialog(machine = '', name = '') {
  open({ title: 'Tạo License Key mới', ok: 'Tạo key', body: h`<div class="key-create">
    <section class="key-section"><h3 class="step">1. Thiết bị</h3>${field('Mã CPU máy *', 'machine', machine, 'required placeholder="VD: CPU-XXXX-XXXX"')}</section>
    <section class="key-section"><h3 class="step">2. Thông tin khách hàng</h3>${field('Tên khách hàng', 'label', name, 'maxlength="120" list="cl"')}<datalist id="cl">${customers().map((c) => h`<option value="${c.name}"></option>`)}</datalist>
      <div class="cols">${field('Số điện thoại', 'phone', '', 'maxlength="30" inputmode="tel" placeholder="09xx xxx xxx"')}${field('Email', 'email', '', 'type="email" maxlength="120" placeholder="email@example.com"')}</div></section>
    <section class="key-section"><h3 class="step">3. Thời hạn sử dụng</h3>${timeFields()}</section>
    <section class="key-section"><h3 class="step">4. Số thiết bị và số key</h3><div class="cols">${field('Thiết bị tối đa cho mỗi key', 'max', 1, 'type="number" min="1" max="20"')}${field('Số key cần tạo', 'qty', 1, 'type="number" min="1" max="20"')}</div>${field('Mã key tự đặt (không bắt buộc)', 'custom')}</section>
    <p class="mut key-hint">Nếu bỏ trống tên khách, hệ thống sẽ tự tạo tên noname_1, noname_2…</p>
  </div>`,
  submit: (v) => { let summary = ''; const steps = []; return run(async () => {
    const t = readTime(v), custom = norm(v.custom), bound = v.machine.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!/^[A-Z0-9_-]{8,64}$/.test(bound)) throw new Error('Mã CPU không hợp lệ (8–64 ký tự A-Z, 0-9, -, _).');
    if (custom && !/^[A-Z0-9_-]{6,40}$/.test(custom)) throw new Error('Mã key tuỳ chỉnh không hợp lệ (6–40 ký tự A-Z, 0-9, -, _).');
    const label = v.label.trim() || 'noname_' + (1 + Math.max(0, ...S.data.licenses.map((k) => Number(/^noname_(\d+)$/.exec(k.label || '')?.[1]) || 0)));
    const qty = custom ? 1 : Math.min(20, Math.max(1, digits(v.qty) || 1));
    const made = [], ops = [];
    for (let i = 0; i < qty; i++) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const part = () => [...crypto.getRandomValues(new Uint8Array(4))].map((b) => chars[b % 32]).join('');
      const key = custom || `${product().prefix}-${part()}-${part()}-${part()}`;
      if (await store.get('licenses', key)) throw new Error(`Key "${key}" đã tồn tại.`);
      ops.push(['set', 'licenses', key, { key, label, packageName: t.lifetime ? 'Vĩnh viễn' : (S.data.plans.find((p) => p.id === v.pack)?.name || durText(t.hours)), status: 'active', isLifetime: t.lifetime, expiresAt: t.lifetime ? null : TS(Date.now() + t.hours * HOUR), durationDays: Math.floor(t.hours / 24), maxDevices: Math.min(20, Math.max(1, digits(v.max) || 1)), boundDevices: [bound], activatedAt: null, lastUsedAt: null, createdBy: S.user.uid, createdAt: NOW, updatedAt: NOW }]);
      const pay = payOp({ key, customer: label, hours: t.hours, lifetime: t.lifetime, amount: t.amount });
      ops.push(pay);
      steps.push({ id: key, expiresAt: t.lifetime ? null : ops[ops.length - 2][3].expiresAt.__ts, patch: { status: 'revoked' }, pay: pay[2] });
      made.push(key);
    }
    await store.batch(ops).catch((e) => { throw saveError(e); });
    const contact = [v.phone.trim(), v.email.trim()].filter(Boolean).join(' · ');
    if (contact) await saveCust(label, { contact: contact.slice(0, 200) }).catch(() => toast('Đã tạo key, nhưng chưa lưu được liên hệ khách.'));
    summary = `Đã tạo ${made.length} key cho ${label} · ${durText(t.hours, t.lifetime)} · ${money(t.amount * made.length)}`;
    setTimeout(() => open({ title: `Đã tạo ${made.length} key`, body: h`<pre>${made.join('\n')}</pre><p>${summary}</p>` }), 0);
  }, () => summary, () => S.sup && quickUndo(steps)); } });
}
function renewDialog(keys) {
  const usable = keys.filter((k) => !k.isLifetime);
  if (!usable.length) return toast('Các KEY này đã là Vĩnh viễn.');
  openRenew(usable, false);
}
// bulk = every listed key gets the same time and is charged the same amount, all or nothing
function openRenew(usable, bulk) {
  open({ title: bulk ? `Gia hạn hàng loạt ${usable.length} KEY` : 'Cộng giờ cho khách', ok: 'Cộng giờ', body: h`${bulk ? h`<p class="mut">Số giờ và số tiền bên dưới áp dụng cho <b>mỗi</b> KEY.</p>` : h`<label>KEY<select name="key">${usable.map((k) => h`<option value="${k.id}">${k.key} · ${left(k.expiresAt || 0)} (${dt(k.expiresAt)})</option>`)}</select></label>`}${timeFields(1)}`,
  submit: (v) => { let summary = ''; const steps = []; return run(async () => {
    const t = readTime(v), ops = [];
    for (const id of bulk ? usable.map((k) => k.id) : [v.key]) {
      const k = await store.get('licenses', id);
      if (!k) throw new Error('Không tìm thấy KEY.');
      if (k.isLifetime) throw new Error(`KEY ${k.key} đã là Vĩnh viễn.`);
      const expires = t.lifetime ? null : Math.max(Date.now(), k.expiresAt || 0) + t.hours * HOUR;
      const patch = t.lifetime ? { isLifetime: true, expiresAt: null, durationDays: 0, updatedAt: NOW }
        : { isLifetime: false, expiresAt: TS(expires), durationDays: Math.min(36500, (k.durationDays || 0) + Math.round(t.hours / 24)), updatedAt: NOW };
      const pay = payOp({ key: k.key, customer: k.label || '', hours: t.hours, lifetime: t.lifetime, amount: t.amount });
      ops.push(['update', 'licenses', k.id, patch], pay);
      steps.push({ id: k.id, expiresAt: expires, pay: pay[2], patch: { isLifetime: false, expiresAt: TS(k.expiresAt ?? null), durationDays: k.durationDays || 0 } });
      summary = bulk ? `Đã cộng ${durText(t.hours, t.lifetime)} cho ${usable.length} KEY · ${money(t.amount * usable.length)}` : `Đã cộng ${durText(t.hours, t.lifetime)} cho ${k.key} · ${money(t.amount)}`;
    }
    await store.batch(ops).catch((e) => { throw saveError(e); });
    if (bulk) S.sel.clear();
  }, () => summary, () => S.sup && quickUndo(steps)); } });
}
// Undo a mistaken renewal: take the hours back and mark that payment refunded, both or neither.
function undoDialog(k) {
  const p = lastPay(k.key);
  if (!p) return toast('KEY này không có lần gia hạn nào để hoàn tác.');
  const backTo = () => Math.max(0, (k.expiresAt || 0) - p.hours * HOUR);
  open({ title: 'Hoàn tác gia hạn', ok: 'Hoàn tác', cls: 'warn', body: h`<p><b>${k.key}</b> · ${k.label || ''}</p>
    <p>Lần gần nhất: ${dt(p.at)} · ${p.lifetime ? 'Vĩnh viễn' : p.hours + ' giờ'} · ${money(p.amount)} · ${p.byEmail}</p>
    ${p.lifetime ? field('Trước khi nâng Vĩnh viễn, key còn bao nhiêu giờ?', 'left', 0, 'type="number" min="0" required') : h`<p>Hạn sẽ lùi từ <b>${dt(k.expiresAt)}</b> về <b>${dt(backTo())}</b>.</p>`}
    <p class="mut">${money(p.amount)} được trừ khỏi doanh thu. Nếu đây là khoản ghi thu bù (không cộng giờ) thì đừng hoàn tác.</p>`,
  submit: (v) => run(async () => {
    const [now, pay] = [await store.get('licenses', k.id), await store.get('payments', p.id)];
    if (!now || !pay || pay.refunded) throw new Error('Lần gia hạn này đã được hoàn tác.');
    if (!p.lifetime && now.isLifetime) throw new Error('KEY đang là Vĩnh viễn, hãy hoàn tác lần nâng cấp trước.');
    const expires = p.lifetime ? Date.now() + Math.max(0, Number(v.left) || 0) * HOUR : Math.max(0, now.expiresAt - p.hours * HOUR);
    await store.batch([['update', 'licenses', k.id, { isLifetime: false, expiresAt: TS(expires), durationDays: Math.max(0, (now.durationDays || 0) - Math.round(p.hours / 24)), updatedAt: NOW }],
      ['update', 'payments', p.id, { refunded: true }]]);
  }, `Đã hoàn tác gia hạn cho ${k.key}`) });
}
// Hộp lịch sử bán của một người: lọc theo loại, bấm tiêu đề để xếp tăng/giảm, số tiền ở cột ngoài cùng.
const saleType = (p) => p.lifetime ? 'Vĩnh viễn' : p.hours < 24 ? 'Gói lẻ giờ' : 'Gói ngày';
const saleLength = (p) => p.lifetime ? 'Vĩnh viễn' : p.hours < 24 ? `${p.hours} giờ` : `${Math.floor(p.hours / 24)} ngày${p.hours % 24 ? ` ${p.hours % 24} giờ` : ''}`;
const SALE_COLS = [['at', 'Ngày giờ'], ['type', 'Loại'], ['len', 'Thời lượng'], ['cust', 'Khách hàng'], ['key', 'Mã KEY'], ['amount', 'Số tiền']];
let saleView = { email: '', type: '' };
function salesDialog(email) {
  if (saleView.email !== email) { saleView = { email, type: '' }; delete S.sort.sale; }
  const { type } = saleView;
  const all = S.data.payments.filter((p) => !p.refunded && p.byEmail === email && (S.sup || p.by === S.user.uid) && (!S.f.month || ym(p.at) === S.f.month));
  const list = sorted('sale', all.filter((p) => !type || saleType(p) === type).sort((a, b) => b.at - a.at));
  const sum = (l) => l.reduce((a, p) => a + p.amount, 0);
  const chip = (t, label, l) => h`<button type="button" class="btn chip ${type === t ? 'on' : ''}" data-act="stype" data-id="${t}">${label}: ${l.length} đơn · ${money(sum(l))}</button>`;
  const right = 'text-align:right';
  open({ redraw: () => salesDialog(email), title: `Chi tiết bán · ${email}`, wide: true, body: h`<div class="row">${chip('', 'Tất cả', all)}${['Gói lẻ giờ', 'Gói ngày', 'Vĩnh viễn'].map((t) => { const l = all.filter((p) => saleType(p) === t); return l.length > 0 && chip(t, t, l); })}</div>
    <div class="tw" style="max-height:55vh;overflow:auto"><table><thead><tr><th>STT</th>${SALE_COLS.map(([id, label]) => th(label, 'sale.' + id, id === 'amount' ? right : ''))}</tr></thead>
    <tbody>${list.map((p, i) => h`<tr><td>${i + 1}</td><td>${dt(p.at)}</td><td>${saleType(p)}</td><td>${saleLength(p)}</td><td>${p.customer || '—'}</td><td>${p.key}</td><td style="${right};white-space:nowrap"><b>${money(p.amount)}</b></td></tr>`)}
    <tr><td colspan="6"><b>Tổng ${list.length} đơn</b></td><td style="${right};white-space:nowrap"><b>${money(sum(list))}</b></td></tr></tbody></table></div>` });
}
// Money received for a key whose time was already given (does not change the key).
function paymentDialog() {
  open({ title: 'Ghi nhận khoản thu', ok: 'Lưu khoản thu', body: h`<p class="mut">Chỉ ghi tiền, không cộng giờ. Dùng cho KEY đã cấp giờ nhưng chưa ghi thu.</p><label>KEY<select name="key">${S.data.licenses.map((k) => h`<option value="${k.id}">${k.key} · ${k.label || '—'}</option>`)}</select></label>${timeFields(1)}`,
  submit: (v) => run(async () => { const k = await store.get('licenses', v.key), t = readTime(v); await store.batch([payOp({ key: k.key, customer: k.label || '', hours: t.hours, lifetime: t.lifetime, amount: t.amount })]); }, 'Đã lưu khoản thu') });
}

/* ---------- actions ---------- */
const byId = (c, id) => S.data[c].find((x) => x.id === id);
const setTrial = (id, patch, msg) => run(() => store.update('trials', id, { ...patch, updatedAt: NOW }), msg);
function movePlan(id, step) {
  const list = sortedPlans(), i = list.findIndex((p) => p.id === id), j = i + step;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  delete S.sort.plans;
  return run(() => saveOrder(list), 'Đã đổi thứ tự gói');
}
const ACT = {
  kmenu: (id) => {
    const k = byId('licenses', id), dev = k.boundDevices || [];
    open({ title: k.key, body: h`<p class="mut">${k.label || '—'} · ${k.isLifetime ? 'Vĩnh viễn' : dt(k.expiresAt)}${k.lastUsedAt ? ' · Dùng gần nhất: ' + dt(k.lastUsedAt) : ''}<br>Máy: ${dev.join(', ') || 'chưa gắn'}</p><div class="more">${S.sup && btn('undo', k.id, 'Hoàn tác gia hạn', '', !lastPay(k.key))}${can('templates') && btn('msg', k.id, 'Chép tin nhắn')}${can('keys', 'unbind') && btn('unbind', k.id, 'Gỡ máy', '', !dev.length)}${can('keys', 'lock') && btn('lock', k.id, k.status === 'revoked' ? 'Mở khoá KEY' : 'Khoá KEY', k.status === 'revoked' ? 'ok' : 'warn')}${can('keys', 'delete') && btn('delkey', k.id, 'Xoá KEY', 'bad', dev.length > 0 || paidFor(k.key))}</div>` });
  },
  tmenu: (id) => open({ title: byId('trials', id).machineId || id, body: h`<div class="more">${can('trials', 'time') && h`${btn('ttime', id, 'Đổi thời gian')}${btn('treset', id, `Mở thử ${product().trialHours}h`)}`}</div>` }),
  account: () => open({ title: uname(S.user.email), body: h`<div class="more">${btn('theme', '', 'Sáng / Tối')}${btn('pass', '', 'Đổi mật khẩu')}${S.sup && btn('backup', '', 'Sao lưu JSON')}${btn('out', '', 'Thoát', 'bad')}</div>` }),
  seekey: (machine) => { const k = keyOfMachine(machine); if (!k) return; ACT.page('keys'); S.q = k.key; render(); },
  tall: () => { const st = S.f.state, l = S.data.trials.filter((t) => (!st || TRIAL_FILTER[st](t)) && match(t.machineId || t.id, t.cpuLabel)); S.sel = new Set(l.every((t) => S.sel.has(t.id)) ? [] : l.map((t) => t.id)); render(); },
  tbulk: () => { const ids = [...S.sel]; confirmDlg('Khoá hàng loạt?', `Khoá ${ids.length} máy dùng thử đã chọn.`, 'Khoá máy', () => run(async () => { await store.batch(ids.map((id) => ['update', 'trials', id, { blocked: true, updatedAt: NOW }])); S.sel.clear(); }, `Đã khoá ${ids.length} máy dùng thử`), 'warn'); },
  payinfo: (id) => { const p = S.data.payments.find((x) => x.id === id && (S.sup || x.by === S.user.uid)); if (p) open({ title: 'Chi tiết giao dịch', body: h`<p>Ngày giờ: ${dt(p.at)}</p><p>Khách hàng: ${p.customer || '—'}</p><p>KEY: ${p.key}</p><p>Loại: ${kind(p)}</p><p>Thời hạn: ${p.lifetime ? 'Vĩnh viễn' : p.hours + ' giờ'}</p><p>Số tiền: ${money(p.amount)}${p.refunded ? ' (đã hoàn)' : ''}</p><p>Người thu: ${p.byEmail}</p>` }); },
  page: (id) => { S.page = id; S.q = ''; S.f = {}; S.sel.clear(); S.member = null; S.drawer = null; if (S.dlg) close(); render(); },
  chip: (id) => { S.f.state = id; S.sel.clear(); render(); },
  go: (id) => { ACT.page('keys'); S.f.state = id; render(); },
  range: (id) => { S.range = Number(id); render(); },
  tab: (id) => { S.tab = id; render(); },
  palette: () => openPalette(),
  findq: () => { const q = $('#q'); q?.scrollIntoView({ block: 'center' }); q?.focus(); },
  bell: () => { if (S.data.accessRequests.length && S.sup) ACT.page('perms'); else ACT.go('soon'); },
  more: () => open({ title: 'Tất cả mục', body: h`<div class="more">${PAGES.filter((p) => allowed(p[0])).map((p) => h`<button type="button" class="btn" data-act="page" data-id="${p[0]}">${ic(p[0])}${p[1]}</button>`)}</div>` }),
  detail: (id) => { S.drawer = id; render(); },
  delcust: (id) => {
    if (!S.sup) return toast('Chỉ Super Admin mới được xóa khách hàng.');
    const c = customers().find((x) => x.id === id);
    if (!c) return toast('Không tìm thấy khách hàng.');
    const pays = S.data.payments.filter((p) => payToDelete(p, c));
    open({ title: 'Chọn cách xóa khách hàng', body: h`<p><b>${c.name}</b></p><p>Khách hàng hiện có <b>${c.keys.length} KEY</b> và <b>${pays.length} giao dịch</b>.</p><p class="tag expiring" style="white-space:normal">Thao tác xóa không thể tự hoàn tác. Hãy chọn đúng phạm vi trước khi tiếp tục.</p><div class="row">${btn('delcustprofile', id, 'Chỉ xóa hồ sơ')}${btn('delcustall', id, `Xóa dữ liệu ${product().name}`, 'bad')}</div>` });
  },
  delcustprofile: (id) => {
    if (!S.sup) return toast('Không đủ quyền.');
    const c = customers().find((x) => x.id === id);
    if (!c) return toast('Không tìm thấy khách hàng.');
    confirmDlg('Xác nhận xóa hồ sơ?', `Xóa hồ sơ ${c.name}? Chỉ xóa thông tin khách hàng; ${c.keys.length} KEY và lịch sử giao dịch vẫn được giữ nguyên. Khách hàng vẫn có thể xuất hiện lại nếu còn KEY gắn tên.`, 'Xóa hồ sơ', () => run(() => store.del('customers', c.docId || c.id), `Super Admin đã xóa hồ sơ khách hàng ${c.name}`), 'bad');
  },
  delcustall: async (id) => {
    if (!S.sup) return toast('Không đủ quyền.');
    const c = customers().find((x) => x.id === id);
    if (!c) return toast('Không tìm thấy khách hàng.');
    let other;
    try { other = await store.list('otherKeys'); } catch { return toast('Chưa đọc được KEY của phần mềm kia nên chưa xóa gì.'); }
    const keys = c.keys, name = product().name;
    const pays = S.data.payments.filter((p) => payToDelete(p, c));
    const keep = other.some((k) => k.label && custId(k.label) === c.id) || S.data.payments.some((p) => custId(p.customer || '') === c.id && !pays.includes(p));
    confirmDlg(`CẢNH BÁO: Xóa dữ liệu ${name} của khách?`, `Bạn sắp xóa vĩnh viễn ${keys.length} KEY và ${pays.length} giao dịch ${name} của ${c.name}. ${keep ? 'Hồ sơ khách được GIỮ LẠI vì còn dữ liệu khác.' : 'Hồ sơ khách cũng bị xóa.'} KEY đã xóa sẽ không thể kích hoạt. Thao tác không thể hoàn tác.`, 'Xóa dữ liệu', () => run(async () => {
      const ops = keep ? [] : [['delete', 'customers', c.docId || c.id]];
      keys.forEach((k) => ops.push(['delete', 'licenses', k.id]));
      pays.forEach((p) => ops.push(['delete', 'payments', p.id]));
      for (let i = 0; i < ops.length; i += 400) await store.batch(ops.slice(i, i + 400));
      S.drawer = null;
    }, `Đã xóa dữ liệu ${name} của ${c.name} (${keys.length} KEY, ${pays.length} giao dịch)`), 'bad');
  },
  dclose: () => { S.drawer = null; render(); },
  newfor: (id) => createDialog('', customers().find((c) => c.id === id)?.name || ''),
  light: () => { setPref('theme', ''); render(); },
  dark: () => { setPref('theme', 'dark'); render(); },
  toastundo: () => { const u = undoNow; $('#toast').innerHTML = ''; undoNow = null; u?.(); },
  quick: (id) => { const f = $('#modal form'); f.life.value = ''; f.hours.disabled = f.amount.disabled = false; f.hours.value = id; sync(f, 'hours'); },
  brenew: () => { const l = S.data.licenses.filter((k) => S.sel.has(k.id) && !k.isLifetime); if (!l.length) return toast('Các KEY này đã là Vĩnh viễn.'); openRenew(l, true); },
  bcopy: () => copy(S.data.licenses.filter((k) => S.sel.has(k.id)).map((k) => k.key).join('\n')),
  bclear: () => { S.sel.clear(); render(); },
  ptoggle: (id) => { const p = byId('plans', id); run(() => store.update('plans', id, { active: p.active === false }), `${p.active === false ? 'Đã bật' : 'Đã tắt'} gói ${p.name}`); },
  clear: () => { S.q = ''; S.f = {}; render(); },
  sort: (id) => {
    const [table, col] = id.split('.'), [on, dir] = S.sort[table] || [];
    S.sort[table] = [col, on === col ? -dir : 1];
    render();
    S.dlg?.redraw?.();
  },
  close,
  hide: () => { S.hide = !S.hide; render(); },
  theme: () => setPref('theme', document.documentElement.dataset.theme === 'dark' ? '' : 'dark'),
  accent: (c) => setPref('accent', c),
  out: () => store.signOut(),
  google: () => signin(() => store.google()),
  forgot: async () => { const e = $('[name=email]').value.trim(); if (!e) return toast('Nhập email trước.'); if (!e.includes('@')) return toast('Tài khoản tên đăng nhập không có email — hãy nhờ Super Admin đổi mật khẩu giúp.'); try { await store.reset(e); } catch { /* do not reveal whether the account exists */ } toast('Nếu email có tài khoản, thư đặt lại mật khẩu đã được gửi.'); },
  pick: (id) => { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); render(); },
  all: () => { const l = keyList(), on = l.every((k) => S.sel.has(k.id)); S.sel = new Set(on ? [] : l.map((k) => k.id)); render(); },
  copykey: (id) => copy(byId('licenses', id).key),
  msg: (id) => copy(message(byId('licenses', id))),
  undo: (id) => undoDialog(byId('licenses', id)),
  cundo: (id) => { const k = lastKey(customers().find((c) => c.id === id)); if (k) undoDialog(k); },
  dur: (id) => {
    const f = $('#modal form'), p = byId('plans', id);
    f.life.value = id === 'life' ? '1' : ''; f.hours.disabled = f.amount.disabled = false; f.pack.value = p ? p.id : '';
    if (p) { f.hours.value = p.hours; f.amount.value = num(p.price); }
    sync(f);
  },
  up: (id) => movePlan(id, -1),
  down: (id) => movePlan(id, 1),
  autosort: () => run(() => saveOrder([...S.data.plans].sort((a, b) => span(a) - span(b) || a.price - b.price)), 'Đã tự sắp xếp theo thời hạn'),
  who: (id) => salesDialog(id),
  stype: (id) => { saleView.type = id; salesDialog(saleView.email); },
  step: (id) => { const f = $('#modal form'); if (f.life.value) return; f.hours.value = Math.max(1, digits(f.hours.value) + Number(id)); sync(f, 'hours'); },
  addpay: () => paymentDialog(),
  history: (id) => {
    const c = customers().find((x) => x.id === id), list = custPays(id).filter((p) => S.sup || p.by === S.user.uid).sort((a, b) => b.at - a.at), ok = list.filter((p) => !p.refunded);
    open({ redraw: () => ACT.history(id), title: `Lịch sử mua · ${c.name} (${c.code})`, wide: true, body: h`<p><b>Tổng đã mua: ${ok.reduce((a, p) => a + (p.hours || 0), 0)} giờ · Tổng đã trả: ${money(ok.reduce((a, p) => a + p.amount, 0))}</b></p>${table([th('Ngày', 'bought.at'), th('Mã key', 'bought.key'), th('Loại', 'bought.kind'), th('Số giờ', 'bought.hours'), th('Số tiền', 'bought.amount'), th('Người cộng', 'bought.by')], sorted('bought', list).map((p) => h`<tr><td>${dt(p.at)}</td><td>${p.key}</td><td>${kind(p)}${p.refunded ? ' (hoàn tiền)' : ''}</td><td>${p.lifetime ? 'Vĩnh viễn' : p.hours + ' giờ'}</td><td>${money(p.amount)}</td><td>${p.byEmail}</td></tr>`))}` });
  },
  new: (id) => createDialog(id ? byId('trials', id)?.machineId || id : ''),
  renew: (id) => renewDialog([byId('licenses', id)]),
  unbind: (id) => confirmDlg('Gỡ máy khỏi KEY?', (byId('licenses', id).boundDevices || []).join(', ') + ' — máy này phải kích hoạt lại mới dùng được.', 'Gỡ máy', () => run(() => store.update('licenses', id, { boundDevices: [], updatedAt: NOW }), `Đã gỡ máy khỏi ${id}`), 'warn'),
  lock: (id) => {
    const off = byId('licenses', id).status === 'revoked';
    confirmDlg(off ? 'Mở khoá KEY này?' : 'Khoá KEY này?', off ? id + ' sẽ dùng lại được.' : id + ' sẽ ngừng dùng được, có thể mở lại.', off ? 'Mở khoá' : 'Khoá KEY', (v) => run(() => store.update('licenses', id, { status: off ? 'active' : 'revoked', updatedAt: NOW }), `${off ? 'Đã mở khoá' : 'Đã khoá'} ${id}${v.reason ? ' · ' + v.reason : ''}`), off ? 'ok' : 'warn', !off);
  },
  product: (id) => {
    if (S.product === id || S.busy) return;
    S.product = id;
    try { localStorage.setItem('adm-product', id); } catch { /* private mode */ }
    S.data.licenses = []; S.data.trials = []; S.sel.clear(); S.q = ''; S.at = 0; S.drawer = null;
    render();
    load();
  },
  bulk: () => { const ids = [...S.sel]; confirmDlg('Khoá hàng loạt?', `Khoá ${ids.length} KEY đã chọn.`, 'Khoá các KEY', () => run(async () => { for (const id of ids) await store.update('licenses', id, { status: 'revoked', updatedAt: NOW }); S.sel.clear(); }, `Đã khoá ${ids.length} KEY`)); },
  delkey: (id) => confirmDlg('Xoá vĩnh viễn KEY?', id + ' — không thể hoàn tác.', 'Xoá KEY', (v) => run(() => store.del('licenses', id), `Đã xoá ${id} · ${v.reason}`), 'bad', true),
  xkeys: () => csv('license-key', [['Mã KEY', 'Khách', 'Trạng thái', 'Hết hạn', 'Số máy', 'Thiết bị'], ...keyList().map((k) => [k.key, k.label, STATE_TEXT[health(k)], k.isLifetime ? 'Vĩnh viễn' : dt(k.expiresAt), k.maxDevices, (k.boundDevices || []).join(' ')])]),
  cust: (id) => {
    const c = customers().find((x) => x.id === id);
    open({ title: c ? 'Sửa khách hàng' : 'Thêm khách hàng', ok: 'Lưu', body: h`${field('Tên khách', 'name', c?.name || '', `required maxlength="120" ${c ? 'readonly' : ''}`)}${field('Liên hệ (SĐT / email)', 'contact', c?.contact || '', 'maxlength="200"')}`,
      submit: (v) => run(() => saveCust(v.name, { contact: v.contact.trim() }), 'Đã cập nhật khách hàng') });
  },
  pin: (id) => { const c = customers().find((x) => x.id === id); run(() => saveCust(c.name, { pinned: !c.pinned }), 'Đã cập nhật ghim'); },
  hours: (id) => renewDialog(customers().find((x) => x.id === id).keys),
  ckeys: (id) => { const c = customers().find((x) => x.id === id); open({ redraw: () => ACT.ckeys(id), title: 'KEY của khách: ' + c.name, wide: true, body: table([th('Mã KEY', 'ckeys.key'), th('Thời hạn', 'ckeys.exp'), th('Thiết bị', 'ckeys.dev'), th('Trạng thái', 'ckeys.state')], sorted('ckeys', c.keys).map((k) => h`<tr><td><b>${k.key}</b></td><td>${k.isLifetime ? 'Vĩnh viễn' : dt(k.expiresAt)}</td><td>${(k.boundDevices || []).length}/${k.maxDevices || 1}</td><td><span class="tag ${health(k)}">${STATE_TEXT[health(k)]}</span></td></tr>`)) }); },
  xcust: () => csv('khach-hang', [['Khách', 'Liên hệ', 'Số KEY'], ...customers().map((c) => [c.name, c.contact, c.keys.length])]),
  ttime: (id) => open({ title: 'Đổi thời gian dùng thử', ok: 'Áp dụng', body: field('Số phút cộng thêm (số âm để trừ)', 'min', 60, 'type="number" required'), submit: (v) => setTrial(id, { expiresAt: TS(Math.max(Date.now(), byId('trials', id).expiresAt || 0) + Number(v.min) * 6e4) }, `Đã đổi giờ máy ${id}`) }),
  treset: (id) => confirmDlg(`${byId('trials', id).trialStarted === false ? 'Mở' : 'Đặt lại'} ${product().trialHours} giờ dùng thử?`, 'Thời gian chỉ bắt đầu tính từ lúc bạn xác nhận.', 'Xác nhận', () => setTrial(id, { expiresAt: TS(Date.now() + product().trialHours * HOUR), blocked: false, ...(S.product === 'lich' ? { trialStarted: true, startedAt: TS(Date.now()), exportCount: 0 } : {}) }, `${byId('trials', id).trialStarted === false ? 'Đã mở' : 'Đã đặt lại'} ${product().trialHours} giờ cho ${id}`), 'warn'),
  tblock: (id) => { const b = !byId('trials', id).blocked; confirmDlg(b ? 'Khoá máy dùng thử?' : 'Mở khoá máy?', id, b ? 'Khoá máy' : 'Mở khoá', () => setTrial(id, { blocked: b }, `${b ? 'Đã khoá' : 'Đã mở khoá'} máy ${id}`), b ? 'warn' : 'ok'); },
  tdel: (id) => confirmDlg('Xoá máy dùng thử?', id + ' — máy có thể được dùng thử lại.', 'Xoá', () => run(() => store.del('trials', id), `Đã xoá máy ${id}`)),
  refund: (id) => confirmDlg('Ghi nhận hoàn tiền?', 'Khoản thu này sẽ bị trừ khỏi doanh thu.', 'Hoàn tiền', () => run(() => store.update('payments', id, { refunded: true }), 'Đã ghi hoàn tiền'), 'warn'),
  delpay: (id) => confirmDlg('Xoá khoản thu?', money(byId('payments', id).amount) + ' — tổng doanh thu sẽ giảm tương ứng.', 'Xoá khoản thu', () => run(() => store.del('payments', id), 'Đã xoá khoản thu')),
  xrev: () => csv('doanh-thu', [['Ngày', 'Khách', 'KEY', 'Giờ', 'Tiền', 'Người thu', 'Hoàn tiền'], ...S.data.payments.filter((p) => S.sup || p.by === S.user.uid).map((p) => [dt(p.at), p.customer, p.key, p.hours, p.amount, p.byEmail, p.refunded ? 'Có' : ''])]),
  plan: (id) => {
    const p = byId('plans', id);
    open({ title: p ? 'Sửa gói giá' : 'Thêm gói giá', ok: 'Lưu', body: h`${field('Tên gói', 'name', p?.name || '', 'required maxlength="60"')}${field('Số giờ (0 = Vĩnh viễn)', 'hours', p?.hours ?? 720, 'type="number" min="0" required')}${field('Giá bán (đ)', 'price', p?.price ?? 0, 'type="number" min="0" required')}`,
      submit: (v) => run(async () => {
        await store.set('plans', id || uid(), { name: v.name.trim(), hours: Number(v.hours), price: Number(v.price), ...(p?.order !== undefined && { order: p.order }), ...(p?.active === false && { active: false }) });
        if (p && p.price !== Number(v.price)) { try { await store.set('priceHistory', uid(), { name: v.name, from: p.price, to: Number(v.price), by: S.user.email, at: NOW }); } catch { /* optional */ } }
      }, p ? 'Đã cập nhật gói' : 'Đã thêm gói') });
  },
  delplan: (id) => confirmDlg('Xoá gói giá?', 'Gói không còn dùng cho giao dịch mới. Doanh thu cũ giữ nguyên.', 'Xoá gói', () => run(() => store.del('plans', id), 'Đã xoá gói giá')),
  tplreset: () => run(() => store.set('settings', 'template', { text: TPL }), 'Đã khôi phục mẫu mặc định'),
  member: (id) => { S.member = id; render(); }, back: () => { S.member = null; render(); },
  grant: (id) => { const r = byId('accessRequests', id); run(async () => { await addStaff(id, r.email); await store.del('accessRequests', id); }, `Đã cấp quyền cho ${r.email}`); },
  dismiss: (id) => run(() => store.del('accessRequests', id), 'Đã bỏ qua yêu cầu'),
  revoke: (id) => confirmDlg('Thu hồi quyền Admin?', (uname(byId('admins', id).email) || id) + ' sẽ không vào được trang quản trị nữa.', 'Thu hồi quyền', () => { S.member = null; run(() => store.del('admins', id), 'Đã thu hồi quyền'); }),
  staff: () => open({ title: 'Thêm nhân viên', ok: 'Tạo và gửi link', body: h`${field('Email đăng nhập', 'email', '', 'type="email" required')}<p class="mut">Hệ thống gửi link đặt mật khẩu và xác minh email. Admin không biết mật khẩu.</p>`,
    submit: (v) => { let msg = ''; run(async () => {
      const email = v.email.trim().toLowerCase();
      if (SUPERS.includes(email)) throw new Error('Email này là Super Admin cố định.');
      const old = S.data.admins.find((a) => String(a.email || '').toLowerCase() === email);
      if (old) throw new Error(old.disabled ? 'Email này đã là nhân viên (đang bị khoá) — bấm "Mở khoá".' : 'Email này đã là nhân viên.');
      const id = await store.createAccount(email);
      if (id) { await addStaff(id, email); msg = `Đã tạo tài khoản ${email} và gửi link`; return; }
      // Email đã có tài khoản Firebase (thường là nhân viên cũ đã bị thu hồi) → không tạo lại, chỉ cấp quyền.
      const req = S.data.accessRequests.find((r) => r.email === email);
      if (req) { await addStaff(req.id, email); await store.del('accessRequests', req.id); msg = `${email} đã có tài khoản — đã cấp quyền lại`; return; }
      await store.reset(email);
      await store.set('settings', 'invites', { emails: [...new Set([...invites(), email])] });
      msg = `${email} đã có tài khoản — đã gửi link đặt mật khẩu, nhân viên đăng nhập 1 lần là tự được cấp quyền`;
    }, () => msg); } }),
  staffuser: () => {
    const gen = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint8Array(12))].map((b) => c[b % c.length]).join(''); };
    open({ title: 'Tạo tài khoản bằng tên đăng nhập', ok: 'Tạo tài khoản', body: h`${field('Tên đăng nhập', 'username', '', 'required minlength="3" maxlength="32" pattern="[a-z0-9][a-z0-9._\\-]{2,31}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="vd: nhanvien01"')}<p class="mut" style="margin-top:-6px">3–32 ký tự: chữ thường không dấu, số, dấu chấm, gạch dưới, gạch ngang.</p>${field('Mật khẩu (tối thiểu 8 ký tự)', 'password', gen(), 'type="text" minlength="8" maxlength="128" autocomplete="off" required')}<p class="mut">Không cần email. Nhân viên đăng nhập bằng <b>tên đăng nhập + mật khẩu</b> này, có thể tự đổi mật khẩu sau khi vào. Quên mật khẩu thì Super Admin bấm "Đổi MK". Tài khoản mới nhận mẫu quyền <b>${PRESETS.find((p) => p[0] === NEW_PRESET)[1]}</b>, đổi ở nút "Phân quyền".</p>`,
      submit: (v) => {
        const username = v.username.trim().toLowerCase();
        if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) return toast('Tên đăng nhập không hợp lệ (3–32 ký tự, chữ thường không dấu, số, . _ -).');
        if (S.data.admins.some((a) => String(a.email || '').toLowerCase() === toLogin(username))) return toast(`Tên đăng nhập "${username}" đã có trong danh sách.`);
        let copied = false;
        run(async () => {
          const r = await store.createStaffUser(username, v.password);
          await store.update('admins', r.uid, { perms: presetPerms(NEW_PRESET) });
          try { await navigator.clipboard.writeText(`Trang quản trị: ${location.origin}\nTên đăng nhập: ${username}\nMật khẩu: ${v.password}`); copied = true; } catch { /* clipboard blocked */ }
        }, () => `Đã tạo tài khoản ${username}${copied ? ' (đã sao chép tên đăng nhập + mật khẩu)' : ''}`);
      } });
  },
  sendreset: (id) => { const email = byId('admins', id).email; confirmDlg('Đặt lại mật khẩu?', `Gửi link đặt mật khẩu mới tới ${email}. Nhân viên tự đặt mật khẩu mới qua email, Admin không biết mật khẩu.`, 'Gửi link', () => run(() => store.reset(email), `Đã gửi link đặt lại mật khẩu cho ${email}`), 'pri'); },
  staffpass: (id) => {
    const a = byId('admins', id), email = uname(a.email) || id;
    const gen = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint8Array(12))].map((b) => c[b % c.length]).join(''); };
    open({ title: 'Đổi mật khẩu nhân viên', ok: 'Đổi mật khẩu', body: h`<p><b>${email}</b></p>${field('Mật khẩu mới (tối thiểu 8 ký tự)', 'next', gen(), 'type="text" minlength="8" maxlength="128" autocomplete="off" required')}${field('Nhập lại mật khẩu mới', 'again', '', 'type="text" minlength="8" maxlength="128" autocomplete="off" required')}<p class="mut">Đã điền sẵn một mật khẩu ngẫu nhiên, có thể sửa. Nhân viên sẽ bị đăng xuất khỏi mọi thiết bị. Gửi mật khẩu cho nhân viên qua kênh riêng và nhắc họ tự đổi lại sau khi đăng nhập.</p>`,
      submit: (v) => {
        if (v.next !== v.again) return toast('Hai lần nhập mật khẩu mới không khớp.');
        let copied = false;
        run(async () => {
          await store.setStaffPassword(id, v.next);
          try { await navigator.clipboard.writeText(v.next); copied = true; } catch { /* clipboard blocked */ }
        }, () => `Đã đổi mật khẩu cho ${email}${copied ? ' (đã sao chép mật khẩu mới)' : ''}`);
      } });
  },
  lockstaff: (id) => { const a = byId('admins', id), email = uname(a.email) || id; a.disabled
    ? run(() => store.update('admins', id, { disabled: false, lockedAt: null, lockedBy: null }), `Đã mở khoá nhân viên ${email}`)
    : confirmDlg('Khoá nhân viên?', `${email} sẽ bị đăng xuất và không vào được trang quản trị cho tới khi mở khoá. Phân quyền được giữ nguyên.`, 'Khoá', () => run(() => store.update('admins', id, { disabled: true, lockedAt: NOW, lockedBy: S.user.email }), `Đã khoá nhân viên ${email}`)); },
  resendinvite: (e) => run(() => store.reset(e), `Đã gửi lại link đặt mật khẩu cho ${e}`),
  cancelinvite: (e) => run(() => store.set('settings', 'invites', { emails: invites().filter((x) => x !== e) }), `Đã huỷ lời mời ${e}`),
  pass: () => open({ title: 'Đổi mật khẩu', ok: 'Đổi mật khẩu', body: h`${field('Mật khẩu hiện tại', 'old', '', 'type="password" required')}${field('Mật khẩu mới (tối thiểu 8 ký tự)', 'next', '', 'type="password" minlength="8" autocomplete="new-password" required')}${field('Nhập lại mật khẩu mới', 'again', '', 'type="password" minlength="8" autocomplete="new-password" required')}<p class="mut">Tài khoản đăng nhập bằng Google đổi mật khẩu tại Google. Quên mật khẩu hiện tại: Thoát → "Quên mật khẩu".</p>`,
    submit: (v) => run(async () => {
      if (v.next !== v.again) throw new Error('Hai lần nhập mật khẩu mới không khớp.');
      if (v.next === v.old) throw new Error('Mật khẩu mới phải khác mật khẩu hiện tại.');
      try { await store.changePassword(v.old, v.next); } catch (e) {
        if (/invalid-credential|wrong-password/.test(e?.code)) throw new Error('Mật khẩu hiện tại không đúng.');
        if (/weak-password/.test(e?.code)) throw new Error('Mật khẩu mới quá yếu.');
        if (/too-many-requests/.test(e?.code)) throw new Error('Thử sai quá nhiều lần, hãy đợi ít phút.');
        throw e;
      }
    }, 'Đã đổi mật khẩu') }),
  backup: () => { const { accessRequests, ...d } = S.data; download(`anti-ai-photo-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), exportedBy: S.user.email, ...d }, null, 2), 'application/json'); toast('Đã sao lưu JSON (hãy cất ở nơi riêng tư).'); },
};

// đọc bộ quyền từ form Phân quyền (tắt "Xem" của mục nào thì tắt hết quyền của mục đó)
function readPerms(f) {
  const perms = {};
  for (const [sec, acts] of Object.entries(MATRIX)) { perms[sec] = {}; for (const a of Object.keys(acts)) perms[sec][a] = f.elements[`${sec}.view`]?.checked && f.elements[`${sec}.${a}`]?.checked ? 1 : 0; }
  return perms;
}
// cập nhật nhãn mẫu đang chọn khi bấm mẫu / tick tay
function syncPreset(f) {
  const pre = presetOf(readPerms(f)), now = f.querySelector('#presetNow');
  if (now) { now.textContent = (pre ? pre[1] : 'Tuỳ chỉnh') + ' · chưa lưu'; now.className = 'tag ' + (pre ? 'active' : 'expiring'); }
  f.querySelectorAll('.preset').forEach((b) => b.classList.toggle('on', pre ? b.dataset.id === pre[0] : b.dataset.preset === 'custom'));
}
ACT.preset = (id) => {
  const f = $('form[data-form=perms]'), p = presetPerms(id);
  for (const [sec, acts] of Object.entries(MATRIX)) for (const a of Object.keys(acts)) { const el = f.elements[`${sec}.${a}`]; if (el) el.checked = !!p[sec]?.[a]; }
  syncPreset(f);
};
ACT.clearperms = () => {
  const f = $('form[data-form=perms]');
  f.querySelectorAll('input[type=checkbox]').forEach((el) => { el.checked = false; });
  syncPreset(f);
};

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (t) { if (!t.disabled) ACT[t.dataset.act]?.(t.dataset.id || ''); return; }
  const row = e.target.closest('[data-row]');
  if (row) ACT.detail(row.dataset.row);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.q = e.target.value; if (!e.isComposing) render(); }
  const f = e.target.form, n = e.target.name;
  if (f?.hours && f.dataset.form === 'dlg') sync(f, n === 'hours' || n === 'amount' ? n : '');
});
document.addEventListener('compositionend', (e) => { if (e.target.id === 'q') { S.q = e.target.value; render(); } });
document.addEventListener('change', (e) => { if (e.target.form?.dataset.form === 'perms') syncPreset(e.target.form); if (e.target.name === 'key' && e.target.form?.hours) sync(e.target.form); const k = e.target.dataset.f; if (k) { S.f[k] = e.target.value; render(); } });
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.dataset.form === 'login') signin(() => store.signIn(toLogin(v.email), v.password));
  if (f.dataset.form === 'dlg') S.dlg?.submit?.(v);
  if (f.dataset.form === 'note') { const c = customers().find((x) => x.id === S.drawer); if (c) run(() => saveCust(c.name, { note: v.note.trim().slice(0, 500) }), `Đã lưu ghi chú cho ${c.name}`); }
  if (f.dataset.form === 'tpl') run(() => store.set('settings', 'template', { text: v.text.slice(0, 2000) }), 'Đã lưu mẫu tin nhắn');
  if (f.dataset.form === 'perms') {
    const perms = readPerms(f), pre = presetOf(perms), who = uname(byId('admins', S.member)?.email) || S.member;
    run(() => store.update('admins', S.member, { perms }), `Đã lưu quyền cho ${who}: ${pre ? pre[1] : 'Tuỳ chỉnh'}`);
  }
});
async function signin(fn) {
  S.err = '';
  try { await fn(); } catch (e) { S.err = /invalid-credential|wrong-password|user-not-found|invalid-email/.test(e?.code) ? 'Tài khoản hoặc mật khẩu không đúng.' : /too-many-requests/.test(e?.code) ? 'Thử sai quá nhiều lần, hãy đợi ít phút.' : e?.message || 'Đăng nhập thất bại.'; render(); }
}
function setPref(k, v) { try { localStorage.setItem('adm2-' + k, v); } catch { /* private mode */ } if (k === 'theme') document.documentElement.dataset.theme = v; else document.documentElement.style.setProperty('--ac', v); }
try { for (const k of ['theme', 'accent']) { const v = localStorage.getItem('adm2-' + k); if (v) setPref(k, v); } } catch { /* ignore */ }

document.addEventListener('keydown', (e) => {
  if (!S.admin) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (e.key === 'Escape') {
    if ($('.cmd-backdrop')) $('.cmd-backdrop').remove();
    else if (S.dlg) return; // Hộp nhập key chỉ đóng bằng nút Đóng/Huỷ.
    else if (S.drawer) ACT.dclose();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || S.dlg || $('.cmd-backdrop') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  const key = e.key.toLowerCase();
  if (key === '/') { e.preventDefault(); const q = $('#q'); if (q) q.focus(); else openPalette(); }
  else if (key === 'n' && can('keys', 'create')) { e.preventDefault(); createDialog(); }
});
// drag a price card onto another to move it there
let dragged = null;
document.addEventListener('dragstart', (e) => { const c = e.target.closest?.('[data-plan]'); if (c) { dragged = c.dataset.plan; e.dataTransfer.setData('text/plain', dragged); } });
document.addEventListener('dragover', (e) => { if (dragged && e.target.closest?.('[data-plan]')) e.preventDefault(); });
document.addEventListener('dragend', () => { dragged = null; });
document.addEventListener('drop', (e) => {
  const to = e.target.closest?.('[data-plan]')?.dataset.plan;
  if (!dragged || !to || to === dragged || !can('pricing', 'edit')) return;
  e.preventDefault();
  const list = sortedPlans(), from = list.findIndex((p) => p.id === dragged), at = list.findIndex((p) => p.id === to);
  list.splice(at, 0, ...list.splice(from, 1));
  run(() => saveOrder(list), 'Đã đổi thứ tự gói');
});
// keep countdowns moving
setInterval(() => { if (S.admin && !S.dlg && !S.busy && !S.drawer && !document.hidden && ['dash', 'keys', 'trials'].includes(S.page) && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) render(); }, 60e3);

// sign out after 30 idle minutes; refresh every 5 minutes when nothing is being edited (each refresh re-reads every record)
let idle;
const bump = () => { clearTimeout(idle); if (S.user) idle = setTimeout(() => store.signOut(), 30 * 60e3); };
['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach((n) => addEventListener(n, bump, { passive: true }));
setInterval(() => { if (S.admin && !S.dlg && !S.busy && !document.hidden && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) load(true); }, 5 * 60e3);

render();
// Điện thoại: gắn tên cột vào từng ô để bảng hiển thị thành thẻ (xem CSS @media trong index.html).
function labelTables() {
  for (const table of document.querySelectorAll('.tw:not(.smart) table')) {
    const names = [...(table.tHead?.rows[0]?.cells || [])].map((c) => c.textContent.trim());
    for (const row of table.tBodies[0]?.rows || []) [...row.cells].forEach((td, i) => {
      if (td.colSpan > 1 || td.dataset.done) return;
      td.dataset.done = '1';
      if (td.querySelector('.btn:not([data-act=copy]):not([data-act=copykey])')) { td.classList.add('acts'); return; }
      if (!names[i] || !td.childNodes.length) return;
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.append(...td.childNodes);
      td.append(cell);
      td.dataset.l = names[i];
    });
  }
}
for (const id of ['#app', '#modal']) new MutationObserver(labelTables).observe($(id), { childList: true });
// giữ mục đang mở nằm trong tầm nhìn trên thanh menu ngang
new MutationObserver(() => { const on = $('aside .menu.on'), bar = on?.parentElement; if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - 8; }).observe($('#app'), { childList: true });
// Khởi tạo có kiểm soát: lỗi tải Firebase / xác thực không được để trang treo ở loading.
let liveT;
let authStop;
const editing = () => S.dlg || S.busy || (S.page === 'perms' && S.member) || S.page === 'templates'
  || (document.activeElement?.matches('input:not([type=checkbox]), textarea, select') && document.activeElement.id !== 'q');
function liveUpdate() {
  clearTimeout(liveT);
  liveT = setTimeout(() => { if (!S.admin) return; if (editing()) return liveUpdate(); load(true).catch(showBootError); }, 400);
}
function showBootError(error) {
  S.bootError = error?.message || 'Không thể kết nối dịch vụ khởi tạo Admin.';
  S.ready = true;
  render();
}
async function bootstrapAdmin() {
  authStop?.();
  authStop = null;
  S.bootError = '';
  S.ready = false;
  render();
  try {
    store = await Promise.race([
      firebaseStore(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Khởi tạo Firebase quá lâu. Hãy kiểm tra kết nối mạng rồi thử lại.')), 15000))
    ]);
    store.onChange?.(liveUpdate);
    let authResolved = false;
    const authTimer = setTimeout(() => {
      if (!authResolved) showBootError(new Error('Chưa nhận được trạng thái đăng nhập từ Firebase. Hãy thử kết nối lại.'));
    }, 15000);
    authStop = store.watchAuth(async (user) => {
      authResolved = true;
      clearTimeout(authTimer);
      try {
        store.unwatch?.();
        Object.assign(S, { user, admin: false, sup: false, perms: {}, dlg: null, member: null, drawer: null, at: 0, bootError: '' });
        $('.cmd-backdrop')?.remove();
        Object.keys(S.data).forEach((k) => (S.data[k] = []));
        if (user) {
          if (user.emailVerified && SUPERS.includes(String(user.email).toLowerCase())) Object.assign(S, { admin: true, sup: true });
          else {
            const a = await store.get('admins', user.uid).catch(() => null);
            if (a?.disabled) S.err = `Tài khoản ${uname(user.email)} đã bị khoá. Hãy liên hệ Super Admin.`;
            else if (a) Object.assign(S, { admin: true, sup: a.role === 'superadmin', perms: a.perms || DEFAULT_PERMS });
            else {
              S.err = `Tài khoản ${uname(user.email)} chưa được cấp quyền Admin. Hãy báo Super Admin.`;
              if (user.emailVerified) await store.set('accessRequests', user.uid, { email: String(user.email).toLowerCase(), lastLoginAt: NOW }).catch(() => {});
            }
          }
        }
        S.ready = true;
        bump();
        render();
        if (S.admin) await load();
      } catch (error) {
        showBootError(error);
      }
    });
  } catch (error) {
    showBootError(error);
  }
}
// Khi mạng trở lại, tự khởi tạo lại nếu lần tải trước bị lỗi.
window.addEventListener('online', () => { if (S.bootError) bootstrapAdmin(); });
bootstrapAdmin();
