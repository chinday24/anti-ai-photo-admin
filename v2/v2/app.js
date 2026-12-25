// Admin v3 đặt tại v2. Phần quy tắc dưới đây sao từ v3/functions/core.js (chỉ dùng cho ?demo).
// Toàn bộ quy tắc tiền và giờ. `tx` là giao dịch: get(col,id), rows(keys), set(col,id,data).
// Luôn đọc hết rồi mới ghi (yêu cầu của Firestore transaction).
const DEFAULTS = { hourPrice: 5000, lifetimePrice: 4000000 };
class Fail extends Error {}
const need = (ok, msg) => { if (!ok) throw new Fail(msg); };
const posInt = (n) => Number.isInteger(n) && n > 0;
// quyền: 'super' = chỉ Admin chính; còn lại là tên quyền của nhân viên
const PERM = { create: 'sell', sell: 'sell', upgrade: 'sell', lock: 'lock', unlock: 'lock', gift: 'super', refund: 'super', transfer: 'super', remove: 'super' };

async function apply(tx, actor, req, now) {
  const { op, id, requestId } = req;
  need(Object.hasOwn(PERM, op), 'Thao tác không hợp lệ');
  need(actor && !actor.disabled && (actor.super || actor.perms?.[PERM[op]] === true), 'Không có quyền');
  need(/^[\w-]{8,64}$/.test(requestId || ''), 'Thiếu requestId');
  need(/^[A-Z0-9_-]{6,40}$/.test(id || ''), 'Mã key không hợp lệ');
  const done = await tx.get('v3_ops', requestId);
  if (done) return done.result; // bấm hai lần chỉ ghi một
  const cfg = { ...DEFAULTS, ...(await tx.get('v3_config', 'main')) };
  let key = await tx.get('v3_keys', id);
  const rows = [], extra = [];
  const reason = String(req.reason || '').trim();
  const row = (type, data) => rows.push({ key: id, type, hours: 0, amount: 0, unitPrice: cfg.hourPrice, method: null, by: actor.uid, credit: actor.uid, ref: null, reason, at: now, ...data });
  const method = () => { need(['cash', 'bank'].includes(req.method), 'Chọn tiền mặt hoặc chuyển khoản'); return req.method; };

  if (op === 'create') {
    need(!key, 'Key đã tồn tại');
    need(/^[A-Z0-9_-]{8,64}$/.test(req.cpu || ''), 'Mã CPU bắt buộc');
    key = { cpu: req.cpu, customer: String(req.customer || '').trim() || 'noname', status: 'new', lifetime: false, balanceMin: 0, freeMin: 0, paid: 0, chain: [id] };
  }
  need(key && key.status !== 'deleted', 'Không tìm thấy key');
  if (['lock', 'refund', 'transfer'].includes(op)) need(reason, 'Bắt buộc nhập lý do');

  if (op === 'create' || op === 'sell' || op === 'gift') {
    need(key.status !== 'locked', 'Key đang khoá');
    need(!key.lifetime, 'Key đã Vĩnh viễn');
    let hours = req.hours;
    if (hours === undefined && req.money !== undefined) {
      need(posInt(req.money) && req.money % cfg.hourPrice === 0, 'Số tiền phải là bội số của giá 1 giờ');
      hours = req.money / cfg.hourPrice;
    }
    need(posInt(hours) && hours <= 100000, 'Số giờ không hợp lệ');
    key.balanceMin += hours * 60;
    if (op === 'gift') { key.freeMin += hours * 60; row('gift', { hours }); }
    else {
      const amount = Math.min(hours * cfg.hourPrice, cfg.lifetimePrice - key.paid);
      key.paid += amount;
      key.lifetime = key.paid >= cfg.lifetimePrice;
      row(key.lifetime ? 'upgrade' : 'sale', { hours, amount, method: method() });
    }
  } else if (op === 'upgrade') {
    need(key.status !== 'locked' && !key.lifetime, 'Không nâng cấp được key này');
    const amount = Math.max(0, cfg.lifetimePrice - key.paid);
    key.paid += amount; key.lifetime = true;
    row('upgrade', { amount, method: method() });
  } else if (op === 'refund') {
    const all = await tx.rows(key.chain);
    const sales = all.filter((r) => r.amount > 0).sort((a, b) => b.at - a.at);
    const back = (s, f) => all.filter((r) => r.ref === s.id).reduce((t, r) => t - r[f], 0);
    let want = key.lifetime ? req.money : req.hours;
    need(posInt(want), 'Nhập số cần hoàn');
    // trừ giờ miễn phí trước, nên giờ còn hoàn được = còn lại − giờ miễn phí còn lại
    if (key.lifetime) need(want <= key.paid, 'Vượt số đã trả');
    else need(want * 60 <= key.balanceMin - key.freeMin, 'Vượt số giờ mua còn lại');
    const pay = method();
    for (const s of sales) {
      if (!want) break;
      const left = key.lifetime ? s.amount - back(s, 'amount') : s.hours - back(s, 'hours');
      const n = Math.min(want, left);
      if (n <= 0) continue;
      const hours = key.lifetime ? 0 : n;
      const amount = key.lifetime ? n : n * s.unitPrice;
      row('refund', { hours: -hours, amount: -amount, unitPrice: s.unitPrice, credit: s.credit, ref: s.id, method: pay });
      key.balanceMin -= hours * 60; key.paid -= amount; want -= n;
    }
    need(!want, 'Không đủ lần mua để hoàn');
    if (key.lifetime) key.status = 'locked';
  } else if (op === 'lock') {
    key.status = 'locked';
  } else if (op === 'unlock') {
    need(key.status === 'locked' && !key.movedTo, 'Không mở khoá được');
    need(!(key.lifetime && key.paid < cfg.lifetimePrice && (await tx.rows(key.chain)).some((r) => r.type === 'refund')), 'Key Vĩnh viễn đã hoàn tiền');
    key.status = 'active';
  } else if (op === 'transfer') {
    need(!key.movedTo && key.status !== 'locked', 'Key đã khoá hoặc đã chuyển');
    need(/^[A-Z0-9_-]{6,40}$/.test(req.newId || '') && !(await tx.get('v3_keys', req.newId)), 'Mã key mới không hợp lệ');
    need(/^[A-Z0-9_-]{8,64}$/.test(req.cpu || '') && req.cpu !== key.cpu, 'Mã CPU mới không hợp lệ');
    const hours = key.balanceMin / 60;
    // key mới kế thừa số đã trả và chuỗi lịch sử
    extra.push([req.newId, { ...key, cpu: req.cpu, status: 'new', chain: [...key.chain, req.newId] }]);
    row('transfer', { hours: -hours });
    row('transfer', { key: req.newId, hours });
    key = { ...key, status: 'locked', movedTo: req.newId, balanceMin: 0, freeMin: 0, paid: 0, lifetime: false };
  } else if (op === 'remove') {
    need(key.status === 'new' && (await tx.rows(key.chain)).length === 0, 'Chỉ xoá key chưa kích hoạt, chưa có khoản thu');
    key.status = 'deleted';
  }

  const result = { id, amount: rows.reduce((t, r) => t + r.amount, 0), lifetime: key.lifetime, balanceMin: key.balanceMin };
  tx.set('v3_keys', id, key);
  extra.forEach(([k, d]) => tx.set('v3_keys', k, d));
  rows.forEach((r, i) => tx.set('v3_ledger', `${requestId}-${i}`, r));
  tx.set('v3_audit', requestId, { by: actor.uid, op, key: id, reason, at: now });
  tx.set('v3_ops', requestId, { result });
  return result;
}
const DEMO = new URLSearchParams(location.search).has('demo');
const DB_ID = 'ai-studio-remixlogochinh-16427f78-3d2a-4787-a41d-e51a50de8249';
const CFG = { projectId: 'gen-lang-client-0253106927', appId: '1:640422812802:web:ef3f2442e2fa8ab828a89b', apiKey: 'AIzaSyDEGp_z0Yja_TDtl90imXUFrvJyKvkMUfo', authDomain: 'gen-lang-client-0253106927.firebaseapp.com' };
const SUPERS = ['chinhmanh29@gmail.com', 'baebechinh@gmail.com'];
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n) => n.toLocaleString('vi-VN') + ' ₫';
const left = (k) => k.lifetime ? 'Vĩnh viễn' : `Còn ${Math.floor(k.balanceMin / 60)} giờ ${Math.round(k.balanceMin % 60)} phút`;
let api, me, S = { keys: [], ledger: [], cfg: { ...DEFAULTS }, q: '' }, dlg;

async function connect() {
  if (DEMO) {
    const db = new Map();
    const all = (p) => [...db].filter(([k]) => k.startsWith(p)).map(([k, v]) => ({ ...v, id: k.slice(p.length) }));
    const tx = { get: async (c, id) => structuredClone(db.get(`${c}/${id}`) || null), rows: async (ks) => all('v3_ledger/').filter((r) => ks.includes(r.key)), set: (c, id, o) => db.set(`${c}/${id}`, structuredClone(o)) };
    me = { uid: 'demo', super: true, email: 'demo' };
    return { send: (req) => apply(tx, me, req, Date.now()), load: async () => ({ keys: all('v3_keys/'), ledger: all('v3_ledger/') }), start: (cb) => cb(), signIn: () => {}, out: () => location.reload() };
  }
  const base = 'https://www.gstatic.com/firebasejs/11.6.1/firebase-';
  const [A, U, F, Fn] = await Promise.all(['app', 'auth', 'firestore', 'functions'].map((n) => import(base + n + '.js')));
  const app = A.initializeApp(CFG), auth = U.getAuth(app), db = F.getFirestore(app, DB_ID), call = Fn.httpsCallable(Fn.getFunctions(app), 'v3');
  const list = async (q) => (await F.getDocs(q)).docs.map((d) => ({ ...d.data(), id: d.id }));
  return {
    send: async (req) => (await call(req)).data,
    load: async () => {
      const led = F.collection(db, 'v3_ledger'), cfg = await F.getDoc(F.doc(db, 'v3_config', 'main'));
      return { cfg: { ...DEFAULTS, ...cfg.data() }, keys: await list(F.collection(db, 'v3_keys')), ledger: await list(me.super ? led : F.query(led, F.where('credit', '==', me.uid))) };
    },
    start: (cb) => U.onAuthStateChanged(auth, async (u) => {
      me = null;
      if (u) {
        const a = (await F.getDoc(F.doc(db, 'admins', u.uid)).catch(() => null))?.data();
        const sup = u.emailVerified && (SUPERS.includes(u.email) || a?.role === 'superadmin');
        if (!a?.disabled && (sup || a)) me = { uid: u.uid, email: u.email, super: sup, perms: a?.v3perms || {} };
      }
      cb(u && !me ? 'Tài khoản chưa được cấp quyền' : '');
    }),
    signIn: () => U.signInWithPopup(auth, new U.GoogleAuthProvider()),
    out: () => U.signOut(auth),
  };
}

const can = (p) => me.super || me.perms?.[p] === true;
const btn = (act, id, text, cls = '') => `<button type="button" class="btn ${cls}" data-act="${act}" data-id="${esc(id)}">${text}</button>`;
const table = (head, rows) => `<div class="card tw"><table><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${head.length}">Chưa có dữ liệu</td></tr>`}</table></div>`;

function render(err = '') {
  if (!me) { $('#app').innerHTML = `<div class="login card"><h1>Anti AI Photo · Admin</h1><p>${esc(err)}</p>${btn('login', '', 'Đăng nhập với Google', 'pri')}${btn('out', '', 'Thoát')}</div>`; return; }
  const q = S.q.toLowerCase();
  const keys = S.keys.filter((k) => k.status !== 'deleted' && `${k.id} ${k.customer} ${k.cpu}`.toLowerCase().includes(q));
  const by = {};
  S.ledger.forEach((r) => { const b = (by[r.credit] ||= [0, 0]); b[r.amount < 0 ? 1 : 0] += r.amount; });
  $('#app').innerHTML = `${DEMO ? '<div class="banner">BẢN DEMO · tải lại trang là mất dữ liệu</div>' : ''}<main>
  <div class="row"><h1>License Key</h1><span class="sp"></span>${can('sell') ? btn('create', '', '+ Tạo key', 'pri') : ''}${btn('refresh', '', 'Làm mới')}${btn('out', '', 'Thoát')}</div>
  <div class="row"><input class="search" id="q" value="${esc(S.q)}" placeholder="Tìm key, khách, mã CPU"></div>
  ${table(['Key / CPU', 'Khách', 'Giờ còn', 'Trạng thái', 'Thao tác'], keys.map((k) => {
    const on = k.status !== 'locked', acts = [];
    if (can('sell') && on && !k.lifetime) acts.push(btn('sell', k.id, '+ Giờ', 'pri'), btn('upgrade', k.id, 'Vĩnh viễn'));
    if (can('lock') && !k.movedTo) acts.push(btn(on ? 'lock' : 'unlock', k.id, on ? 'Khoá' : 'Mở khoá'));
    if (me.super && !k.movedTo) acts.push(btn('gift', k.id, 'Tặng'), btn('refund', k.id, 'Hoàn tiền', 'bad'));
    if (me.super && on) acts.push(btn('transfer', k.id, 'Chuyển máy'));
    return `<tr><td><b>${esc(k.id)}</b><div class="mut">${esc(k.cpu)}</div></td><td>${esc(k.customer)}</td><td>${left(k)}</td><td>${k.movedTo ? 'Đã chuyển máy' : on ? (k.status === 'new' ? 'Chưa kích hoạt' : 'Hoạt động') : 'Đã khoá'}</td><td><div class="row">${acts.join('')}</div></td></tr>`;
  }))}
  <h2>${me.super ? 'Doanh số' : 'Doanh số của tôi'}</h2>
  ${table(['Người bán', 'Doanh số', 'Hoàn tiền', 'Thực thu'], Object.entries(by).map(([u, [a, b]]) => `<tr><td>${esc(u === me.uid ? me.email : u)}</td><td>${money(a)}</td><td style="color:var(--bad)">${money(b)}</td><td><b>${money(a + b)}</b></td></tr>`))}
  </main>`;
}

const F = {
  cpu: '<label>Mã CPU<input name="cpu" required></label>',
  customer: '<label>Khách (không bắt buộc)<input name="customer"></label>',
  hours: '<label>Số giờ<input name="hours" type="number" min="1" required></label>',
  method: '<label>Cách trả<select name="method"><option value="cash">Tiền mặt</option><option value="bank">Chuyển khoản</option></select></label>',
  reason: '<label>Lý do<input name="reason" required></label>',
  newId: '<label>Mã key mới<input name="newId" required></label>',
  money: '<label>Số tiền hoàn (₫)<input name="money" type="number" min="1" required></label>',
};
const newKey = () => 'AAP-' + [...crypto.getRandomValues(new Uint8Array(12))].map((b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const TITLE = { create: 'Tạo key', sell: 'Cộng giờ', upgrade: 'Nâng Vĩnh viễn', lock: 'Khoá key', unlock: 'Mở khoá', gift: 'Tặng giờ', refund: 'Hoàn tiền', transfer: 'Chuyển máy hỏng' };

function open(op, id) {
  const k = S.keys.find((x) => x.id === id);
  const fields = { create: ['cpu', 'customer', 'hours', 'method'], sell: ['hours', 'method'], upgrade: ['method'], lock: ['reason'], unlock: [], gift: ['hours'], refund: [k?.lifetime ? 'money' : 'hours', 'method', 'reason'], transfer: ['newId', 'cpu', 'reason'] }[op];
  dlg = { op, id: id || newKey(), requestId: crypto.randomUUID() };
  const note = op === 'upgrade' ? `<p><b>Thu thêm ${money(Math.max(0, S.cfg.lifetimePrice - k.paid))}</b></p>` : '<p class="mut" id="sum"></p>';
  $('#modal').innerHTML = `<div class="ov"><form class="dlg"><h2>${TITLE[op]}</h2><div class="mut">${esc(dlg.id)}</div>${fields.map((f) => F[f]).join('')}${note}<div class="row">${btn('close', '', 'Huỷ')}<span class="sp"></span><button class="btn pri">Xác nhận</button></div></form></div>`;
}
const close = () => { $('#modal').innerHTML = ''; dlg = null; };
const toast = (m) => { $('#toast').innerHTML = `<div class="toast">${esc(m)}</div>`; setTimeout(() => ($('#toast').innerHTML = ''), 4000); };
async function refresh(err) { if (me) Object.assign(S, await api.load()); render(err); }

document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const { act, id } = t.dataset;
  if (act === 'login') api.signIn(); else if (act === 'out') api.out(); else if (act === 'close') close();
  else if (act === 'refresh') refresh(); else open(act, id);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.q = e.target.value; render(); const q = $('#q'); q.focus(); q.setSelectionRange(S.q.length, S.q.length); }
  if (e.target.name === 'hours' && ['create', 'sell'].includes(dlg?.op)) {
    const paid = S.keys.find((k) => k.id === dlg.id)?.paid || 0;
    $('#sum').textContent = 'Thu: ' + money(Math.min((+e.target.value || 0) * S.cfg.hourPrice, S.cfg.lifetimePrice - paid));
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('.pri');
  for (const n of ['hours', 'money']) if (v[n]) v[n] = Number(v[n]);
  for (const n of ['cpu', 'newId']) if (v[n]) v[n] = v[n].trim().toUpperCase();
  b.disabled = true;
  try { await api.send({ ...dlg, ...v }); close(); await refresh(); toast('Đã lưu'); }
  catch (err) { b.disabled = false; toast(err.message); }
});
api = await connect();
api.start(refresh);
