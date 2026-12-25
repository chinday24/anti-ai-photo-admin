// Logic Cloudflare Worker (entry: index.js): phục vụ trang tĩnh + API đổi mật khẩu / tạo tài khoản tên đăng nhập cho nhân viên.
// Cần secret FIREBASE_SERVICE_ACCOUNT (nội dung file JSON khoá dịch vụ Firebase) — đặt trong Cloudflare, KHÔNG commit.
export const PROJECT = 'gen-lang-client-0253106927';
export const DB_ID = 'ai-studio-remixlogochinh-16427f78-3d2a-4787-a41d-e51a50de8249';
export const SUPERS = ['chinhmanh29@gmail.com', 'baebechinh@gmail.com'];

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

const b64url = {
  enc: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  encStr: (s) => b64url.enc(new TextEncoder().encode(s)),
  dec: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0)),
};
const decodeJson = (s) => JSON.parse(new TextDecoder().decode(b64url.dec(s)));

// ---- verify the caller's Firebase ID token (RS256, Google securetoken keys)
let jwks = { at: 0, keys: [] };
async function googleKeys(fetcher) {
  if (Date.now() - jwks.at < 3600e3 && jwks.keys.length) return jwks.keys;
  const r = await fetcher('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  if (!r.ok) throw new HttpError(503, 'Không lấy được khoá xác thực của Google');
  jwks = { at: Date.now(), keys: (await r.json()).keys };
  return jwks.keys;
}
export async function verifyIdToken(token, fetcher, now = Date.now() / 1000) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new HttpError(401, 'Thiếu phiên đăng nhập');
  let head, claims;
  try { head = decodeJson(parts[0]); claims = decodeJson(parts[1]); } catch { throw new HttpError(401, 'Phiên đăng nhập không hợp lệ'); }
  if (head.alg !== 'RS256') throw new HttpError(401, 'Phiên đăng nhập không hợp lệ');
  const jwk = (await googleKeys(fetcher)).find((k) => k.kid === head.kid);
  if (!jwk) throw new HttpError(401, 'Phiên đăng nhập không hợp lệ');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const good = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url.dec(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!good) throw new HttpError(401, 'Phiên đăng nhập không hợp lệ');
  if (claims.aud !== PROJECT || claims.iss !== `https://securetoken.google.com/${PROJECT}` || !claims.sub
    || !(claims.exp > now) || !(claims.iat <= now + 300)) throw new HttpError(401, 'Phiên đăng nhập hết hạn, hãy tải lại trang');
  return claims;
}

// ---- service account → Google OAuth access token
async function accessToken(sa, fetcher) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url.encStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64url.encStr(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', b64url.dec(pem.replace(/\+/g, '-').replace(/\//g, '_')), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64url.enc(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + body)));
  const r = await fetcher('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }) });
  if (!r.ok) throw new HttpError(500, 'Khoá dịch vụ Firebase không dùng được (kiểm tra secret FIREBASE_SERVICE_ACCOUNT)');
  return (await r.json()).access_token;
}

// Tài khoản "tên đăng nhập" (không có email thật) dùng email nội bộ <tên>@USER_DOMAIN.
// .invalid là tên miền dành riêng (RFC 2606), không bao giờ là email thật của ai.
export const USER_DOMAIN = 'nv.anti-ai-photo.invalid';
export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;

// Kiểm tra secret + người gọi là Super Admin, đọc body JSON, lấy access token của khoá dịch vụ.
async function asSuper(req, env, fetcher, what) {
  if (!env.FIREBASE_SERVICE_ACCOUNT) throw new HttpError(501, `Máy chủ chưa được cấu hình ${what} (thiếu secret FIREBASE_SERVICE_ACCOUNT trên Cloudflare)`);
  const claims = await verifyIdToken((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), fetcher);
  if (claims.email_verified !== true || !SUPERS.includes(String(claims.email || '').toLowerCase())) throw new HttpError(403, `Chỉ Super Admin được ${what}`);
  let body; try { body = await req.json(); } catch { throw new HttpError(400, 'Dữ liệu không hợp lệ'); }
  let sa; try { sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT); } catch { throw new HttpError(500, 'Secret FIREBASE_SERVICE_ACCOUNT không phải JSON hợp lệ'); }
  if (sa.project_id && sa.project_id !== PROJECT) throw new HttpError(500, 'Khoá dịch vụ không thuộc project Firebase này');
  return { claims, body: body || {}, sa };
}
const checkPassword = (p) => { if (p.length < 8 || p.length > 128) throw new HttpError(400, 'Mật khẩu phải từ 8 đến 128 ký tự'); };

export async function staffCreate(req, env, fetcher = fetch) {
  const { claims, body, sa } = await asSuper(req, env, fetcher, 'tạo tài khoản nhân viên');
  const username = String(body.username || '').trim().toLowerCase(), password = String(body.password || '');
  if (!USERNAME_RE.test(username)) throw new HttpError(400, 'Tên đăng nhập 3–32 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm, gạch dưới, gạch ngang và bắt đầu bằng chữ/số');
  checkPassword(password);
  const email = `${username}@${USER_DOMAIN}`;
  const auth = { authorization: `Bearer ${await accessToken(sa, fetcher)}` };
  const idt = `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`;

  // emailVerified: true vì Firestore Rules yêu cầu email_verified (email nội bộ không nhận thư được)
  const r = await fetcher(idt, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ email, password, emailVerified: true, displayName: username }) });
  if (!r.ok) {
    const msg = (await r.json().catch(() => null))?.error?.message || '';
    if (/EMAIL_EXISTS|DUPLICATE_EMAIL/.test(msg)) throw new HttpError(409, `Tên đăng nhập "${username}" đã tồn tại`);
    if (/WEAK_PASSWORD/.test(msg)) throw new HttpError(400, 'Mật khẩu quá yếu');
    throw new HttpError(500, 'Firebase từ chối tạo tài khoản' + (msg ? ` (${msg})` : ''));
  }
  const uid = (await r.json()).localId;
  if (!uid) throw new HttpError(500, 'Firebase không trả về mã tài khoản');

  const doc = await fetcher(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/${DB_ID}/documents/admins?documentId=${encodeURIComponent(uid)}`, {
    method: 'POST', headers: { ...auth, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { email: { stringValue: email }, role: { stringValue: 'admin' }, addedBy: { stringValue: claims.sub }, createdAt: { timestampValue: new Date().toISOString() } } }),
  });
  if (!doc.ok) {
    // không để lại tài khoản đăng nhập mồ côi
    await fetcher(`${idt}:delete`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ localId: uid }) }).catch(() => {});
    throw new HttpError(500, 'Không ghi được danh sách nhân viên, đã huỷ tạo tài khoản');
  }
  return { ok: true, uid, username };
}

export async function staffPassword(req, env, fetcher = fetch) {
  const { body, sa } = await asSuper(req, env, fetcher, 'đổi mật khẩu nhân viên');
  const uid = String(body.uid || ''), password = String(body.password || '');
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid)) throw new HttpError(400, 'Mã nhân viên không hợp lệ');
  checkPassword(password);
  const auth = { authorization: `Bearer ${await accessToken(sa, fetcher)}` };

  // chỉ đổi được tài khoản đang nằm trong danh sách nhân viên, không đụng Super Admin
  const doc = await fetcher(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/${DB_ID}/documents/admins/${uid}`, { headers: auth });
  if (doc.status === 404) throw new HttpError(404, 'Tài khoản này không có trong danh sách nhân viên');
  if (!doc.ok) throw new HttpError(500, 'Không đọc được danh sách nhân viên');
  const f = (await doc.json()).fields || {};
  const email = String(f.email?.stringValue || '').toLowerCase();
  if (SUPERS.includes(email) || f.role?.stringValue === 'superadmin') throw new HttpError(403, 'Không đổi mật khẩu Super Admin ở đây — Super Admin tự đổi bằng nút "Đổi mật khẩu"');

  const r = await fetcher(`https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, {
    method: 'POST', headers: { ...auth, 'content-type': 'application/json' },
    // validSince: đăng xuất nhân viên khỏi mọi thiết bị đang đăng nhập
    body: JSON.stringify({ localId: uid, password, validSince: String(Math.floor(Date.now() / 1000)) }),
  });
  if (!r.ok) {
    const msg = (await r.json().catch(() => null))?.error?.message || '';
    if (/WEAK_PASSWORD/.test(msg)) throw new HttpError(400, 'Mật khẩu quá yếu');
    if (/USER_NOT_FOUND/.test(msg)) throw new HttpError(404, 'Không tìm thấy tài khoản đăng nhập của nhân viên');
    throw new HttpError(500, 'Firebase từ chối đổi mật khẩu' + (msg ? ` (${msg})` : ''));
  }
  return { ok: true, email };
}

export const handler = {
  async fetch(req, env) {
    const url = new URL(req.url);
    const api = { '/api/staff-password': staffPassword, '/api/staff-create': staffCreate }[url.pathname];
    if (api) {
      if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });
      if (req.headers.get('origin') && req.headers.get('origin') !== url.origin) return json(403, { error: 'Sai nguồn gửi' });
      try { return json(200, await api(req, env)); } catch (e) { return json(e.status || 500, { error: e.status ? e.message : 'Lỗi máy chủ' }); }
    }
    return env.ASSETS.fetch(req);
  },
};
