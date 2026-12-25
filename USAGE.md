# Key theo giờ sử dụng trên web Admin

## Phạm vi
Áp dụng cho KEY mới có tiền tố `AAP-HR-V3-`. Các key đã phát hành vẫn hạn lịch hoặc vĩnh viễn. Kiểm tra không có mã cũ trùng tiền tố này trước khi dùng. Không đổi EXE. Đóng, thu nhỏ hoặc để máy ngủ không tự dừng tính giờ. Nhân viên phải bấm **Tạm dừng** trên web. Cần kết nối mạng để EXE nhận thay đổi, bản EXE đang ngoại tuyến có thể tiếp tục theo hạn đã lưu.

## Cấu hình
1. Trong [Firebase Authentication](https://console.firebase.google.com/project/gen-lang-client-0253106927/authentication/settings), nếu dùng Google hãy cho phép đúng hostname của web do bạn quản lý tại Settings → Authorized domains. Không thêm tên miền gốc dùng chung. Bản xem trước riêng dùng `anti-ai-admin-v3-test-25dec.sunsetapron512.chatgpt.site`.
2. Trong Firestore, chọn DB `ai-studio-remixlogochinh-16427f78-3d2a-4787-a41d-e51a50de8249`. Sao lưu và xem lại rules đang dùng. Cần các hàm v2Admin, v2Can và các quyền của v2/firestore-additions.rules. Chèn khối v2/usage.rules vào trong match /databases/{database}/documents, không ghi đè toàn bộ bộ luật. Kiểm thử quyền đọc/ghi của từng vai trò và tài khoản không đăng nhập trước khi Publish. Web không tự triển khai rules.
3. Kiểm tra người bán có quyền tạo KEY. Mục Bảng giá cần gói 1 giờ có giá dương. Bán lẻ dùng đơn giá này nhân số giờ kể cả khi nhập 24. Bấm gói ngày thì dùng giá và thời hạn gói. Không gia hạn chéo hai loại. Tạo KEY riêng nếu cần chuyển loại.
4. Chạy `node --test test/*.mjs` trong thư mục chứa app.js với Node 22. Các kiểm tra dùng bộ nhớ, không ghi Firebase.

## Kiểm thử trên EXE
1. Chọn **Thử 1 giờ · 0 đ**, nhập CPU và xác nhận. Đây là key thật, 1 máy, không tạo khoản thu. Kiểm tra **Tạm dừng** và 01:00:00. Nếu không đọc được licenseUsage, dừng và kiểm tra quyền.
2. Bấm **Bắt đầu** khi khách sẵn sàng, sau đó kích hoạt trên EXE. Thời gian tính từ lúc xác nhận Bắt đầu. Sau 20 phút bấm **Tạm dừng** và kiểm tra số dư xấp xỉ 00:40:00. Mở lại web và kiểm tra số dư. Chọn Bắt đầu để tiếp tục. Xác nhận EXE đã kết nối và không còn quyền xuất từ key này khi dừng. Kiểm tra độc lập quyền dùng thử sẵn có của máy.
3. Nạp thêm, khóa, mở khóa, kiểm tra hết giờ và đối soát thanh toán. Phí chỉ ghi khi bán hoặc nạp. Tránh thao tác trên KEY tính giờ qua trang cũ vì trang cũ chỉ quản lý expiresAt. Khi dữ liệu lệch, web báo chưa đồng bộ, không tự ghi đè.

## Dữ liệu
Một giao dịch Firestore ghi licenses, licenseUsage và khoản payments nếu có. KEY chờ có expiresAt bằng mốc 0, KEY đang chạy có expiresAt bằng lúc bắt đầu cộng số dư. licenseUsage lưu số dư tính bằng mili giây tại đầu phiên, mốc bắt đầu, mốc dừng tối đa và số phiên bản. Khi tạm dừng, web lấy readTime của Firestore để chốt số đã dùng. Không có tác vụ nền ghi mỗi giây. Chỉ số hiển thị được cập nhật trong trình duyệt. Phiên bản cũ bị từ chối khi có thao tác đồng thời.
