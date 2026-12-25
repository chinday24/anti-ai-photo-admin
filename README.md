# Anti AI Photo — Gói Triển Khai Admin Bảo Mật Cao (GitHub Private + Cloudflare Pages / Vercel)

Thư mục này đã được cấu hình sẵn **mọi lớp bảo mật phía giao diện & HTTP header** để bạn đưa lên web quản trị riêng chỉ trong khoảng 5 phút, **không cần cài Node.js hay build lại code**.

> **Nhắc nhanh về dữ liệu:**
> - **GitHub (Private repo)**: lưu mã nguồn trang Admin + có thể cất thêm các file **Sao lưu JSON** bạn tải từ nút **`Sao lưu JSON`** trong trang Admin.
> - **Firebase Firestore** (`ai-studio-remixlogochinh-16427f78-3d2a-4787-a41d-e51a50de8249`): là **database trực tuyến duy nhất** vì máy khách không được phép đọc/ghi GitHub và Firestore Rules bảo vệ quyền Admin ở phía máy chủ.

---

## Các file có sẵn trong thư mục `admin-github/`

| File | Công dụng |
|---|---|
| `index.html` + `app.js` | Trang Admin chính (bản demo3): License Key, Khách hàng, Dùng thử, Doanh thu, Bảng giá, Phân quyền nhân viên (thêm / khoá / đặt lại mật khẩu / thu hồi), Mẫu tin nhắn, Lịch sử, **Sao lưu JSON**, **tự đăng xuất sau 30 phút không thao tác**. Trang cũ xem lại trong lịch sử git. `/demo3/` tự chuyển về trang chính. Cần dán `v2/firestore-additions.rules` vào Firestore Rules. |
| `_headers` | Header bảo mật cao cho **Cloudflare Pages / Netlify** (`X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`, `CSP`) |
| `vercel.json` | Header bảo mật tương tự nếu bạn chọn **Vercel** |
| `robots.txt` | Chặn Google/Bing lập chỉ mục trang Admin |
| `.nojekyll` | Đảm bảo hoạt động sạch nếu dùng GitHub Pages |

---

## Làm theo đúng 4 bước sau (mất ~5 phút)

### Bước 1: Tạo GitHub repo **Private** và tải thư mục này lên
1. Mở [github.com/new](https://github.com/new).
2. Đặt tên ví dụ: **`anti-ai-photo-admin`**.
3. Chọn chế độ **`Private`** (bắt buộc để giữ kín mã nguồn).
4. Bấm **Create repository**.
5. Bấm **uploading an existing file**, kéo **toàn bộ các file bên trong `admin-github/`** (`index.html`, `_headers`, `vercel.json`, `robots.txt`, `.nojekyll`, `README.md`) vào rồi bấm **Commit changes**.

### Bước 2: Đưa lên web (chọn 1 trong 2 — đều miễn phí & hỗ trợ repo Private)

#### Cách A — Khuyên dùng: **Cloudflare Pages** (dễ khoá Zero Trust miễn phí)
1. Vào [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Chọn GitHub repo **`anti-ai-photo-admin`** (Private).
3. Cấu hình build:
   - **Framework preset**: `None`
   - **Build command**: *(để trống)*
   - **Build output directory**: `/` *(hoặc để trống)*
4. Bấm **Save and Deploy**. Sau ~30 giây bạn nhận được link HTTPS dạng:
   `https://anti-ai-photo-admin.pages.dev`

#### Cách B — **Vercel**
1. Vào [vercel.com/new](https://vercel.com/new) → chọn repo **`anti-ai-photo-admin`**.
2. Framework Preset: **Other** → bấm **Deploy**.
3. Bạn nhận link dạng: `https://anti-ai-photo-admin.vercel.app`

### Bước 3: Thêm tên miền web Admin vào Firebase (BẮT BUỘC để đăng nhập Google)
1. Mở [Firebase Console](https://console.firebase.google.com/project/gen-lang-client-0253106927/authentication/settings).
2. Vào **Authentication → Settings → Authorized domains** → bấm **Add domain**.
3. Dán **chỉ phần tên miền** (không có `https://` và không có `/`), ví dụ:
   - `anti-ai-photo-admin.pages.dev` *(hoặc `anti-ai-photo-admin.vercel.app`)*
4. Bấm **Add**. *(Nếu quên bước này, Google Sign-In sẽ báo `auth/unauthorized-domain`.)*

### Bước 4: Siết bảo mật tối đa (rất nên làm)
1. **Bật 2FA (xác thực 2 lớp)** cho:
   - Tài khoản Google Admin: `chinhmanh29@gmail.com` và `baebechinh@gmail.com`
   - Tài khoản GitHub của bạn
   - Tài khoản Cloudflare / Vercel của bạn
2. **Nếu dùng Cloudflare Pages — khoá nguyên link bằng Cloudflare Access (miễn phí)**:
   - Vào **Zero Trust → Access → Applications → Add an application → Self-hosted**.
   - Nhập đúng domain `anti-ai-photo-admin.pages.dev`.
   - Policy: chọn **Allow** → Include **Emails** → điền `chinhmanh29@gmail.com` và `baebechinh@gmail.com`.
   - Từ lúc này, người lạ biết đường link cũng **không mở nổi trang đăng nhập** (phải nhận mã OTP gửi về đúng email của bạn).
3. **Sao lưu dữ liệu về GitHub Private**:
   - Thỉnh thoảng đăng nhập trang Admin, bấm nút **`Sao lưu JSON`** ở góc trên phải để tải file backup toàn bộ License Key & máy dùng thử về máy tính hoặc cất vào một repo GitHub Private riêng (nên mã hoá hoặc giữ tuyệt đối Private).
4. **Rà soát định kỳ `firestore.rules` và cân nhắc bật Firebase App Check** trong Firebase Console để hạn chế truy cập tự động từ bên ngoài.

---

## Admin v2 (thư mục `v2/`)

Bản giao diện mới theo Figma. `index.html` cũ **không bị sửa**.

- Dùng thử với dữ liệu mẫu: mở `/v2/?demo` (không kết nối Firebase).
- Dùng thật: mở `/v2/`. Trước đó, thêm các khối trong `v2/firestore-additions.rules` vào Firestore Rules.
