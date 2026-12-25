# v3: lõi máy chủ (chưa có giao diện, chưa trừ giờ)
Kiểm tra: `node --test test/*.test.js`
Triển khai: `cd functions && npm i && cd .. && firebase deploy --only functions --project gen-lang-client-0253106927` (cần gói Blaze).
Rules: thêm `firestore-v3.rules` vào rules đang chạy, thử trong Rules Playground rồi Publish.
Gọi hàm `v3`: `{ op, id, requestId, cpu, hours | money, method, reason, newId }`.
Quyền nhân viên: `admins/{uid}.v3perms = { sell: true, lock: true }`; khoá tài khoản: `disabled: true`.
