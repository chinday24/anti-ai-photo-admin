// Logic Cloudflare Worker (entry: index.js): phục vụ trang tĩnh + API đổi mật khẩu nhân viên.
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

export async function staffPassword(req, env, fetcher = fetch) {
  if (!env.FIREBASE_SERVICE_ACCOUNT) throw new HttpError(501, 'Máy chủ chưa được cấu hình đổi mật khẩu (thiếu secret FIREBASE_SERVICE_ACCOUNT trên Cloudflare)');
  const claims = await verifyIdToken((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), fetcher);
  if (claims.email_verified !== true || !SUPERS.includes(String(claims.email || '').toLowerCase())) throw new HttpError(403, 'Chỉ Super Admin được đổi mật khẩu nhân viên');
  let body; try { body = await req.json(); } catch { throw new HttpError(400, 'Dữ liệu không hợp lệ'); }
  const uid = String(body?.uid || ''), password = String(body?.password || '');
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid)) throw new HttpError(400, 'Mã nhân viên không hợp lệ');
  if (password.length < 8 || password.length > 128) throw new HttpError(400, 'Mật khẩu phải từ 8 đến 128 ký tự');

  let sa; try { sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT); } catch { throw new HttpError(500, 'Secret FIREBASE_SERVICE_ACCOUNT không phải JSON hợp lệ'); }
  if (sa.project_id && sa.project_id !== PROJECT) throw new HttpError(500, 'Khoá dịch vụ không thuộc project Firebase này');
  const token = await accessToken(sa, fetcher);
  const auth = { authorization: `Bearer ${token}` };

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
    if (url.pathname === '/api/staff-password') {
      if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });
      if (req.headers.get('origin') && req.headers.get('origin') !== url.origin) return json(403, { error: 'Sai nguồn gửi' });
      try { return json(200, await staffPassword(req, env)); } catch (e) { return json(e.status || 500, { error: e.status ? e.message : 'Lỗi máy chủ' }); }
    }
    return env.ASSETS.fetch(req);
  },
};
