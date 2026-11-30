# Tuyên Quang City V22.0 — Business Empire (bản thử nghiệm)

## DEV
Nền: snapshot V21.9 từ ZIP, schema 3. Không thêm npm. Module mới `empire-system.js` và `runtime-diagnostics.js`; tích hợp vào game, city-life, business-center-ui, employee-automation, business-ledger, food-business, food-business-ui, cloud-save, business-office và PWA.

- Sáu cấp bậc doanh nhân (cấp 0 là chưa khởi nghiệp), dựa trên tài sản, sở hữu và nhân sự; không tự sinh tiền.
- Tự động hóa theo lịch ca của NPC quản lý, mặc định tắt. Đặt hàng tự động cần bật riêng và có hạn mức nhập hàng hữu hạn; sử dụng hàm nghiệp vụ hiện hữu, không ghi doanh thu ngoài giao dịch. Quản lý có thể tiếp nhận hàng đã đến. Chỉ xử lý trong tick chơi chủ động; không bù thời gian offline. Điều phối nhập hàng dùng cơ chế từng cơ sở hiện hữu, xe siêu thị/ẩm thực chạy tuyến cố định, xe thương mại chưa có mô hình vận chuyển AI mới. Tự nhập nguyên liệu ưu tiên công thức đầu tiên, chưa tối ưu toàn thực đơn.
- Mở chuyển nhượng hệ thống cà phê mới; giữ thống kê và bản lưu legacy, chặn bán hai lần và tự cấp lại quyền sở hữu. Nếu còn sở hữu cà phê legacy, giá cơ sở dùng 800 trước hệ số thanh lý 60% để tránh định giá cao quá mức (kể cả khi người chơi từng mua lại cà phê mới; đây là giới hạn bảo thủ). Reset lựa chọn tự động hóa khi chuyển nhượng cơ sở. Chưa hoàn thành tính lãi/lỗ thanh lý riêng, kế toán legacy đầy đủ hay sổ cái máy chủ.
- Đối soát số liệu tích lũy nguồn với số dư đầu kỳ và journal, gồm doanh thu, giá vốn/phí, lương và đào tạo; chỉ báo sai lệch, không tự sửa số dư.
- Business Empire UI có cấp bậc, tùy chọn lịch và nhập hàng, báo cáo đối soát, chẩn đoán. CityOS chỉ đọc. Số liệu FPS/frame time/draw calls/triangles/geometry/texture từ renderer, chưa phải đo trên iPhone. Quầy quản trị thêm mái, trụ và đèn dùng part() hiện có, chưa phải trụ sở Premium đóng kín có va chạm. Chưa nâng cấp tất cả nội thất, GLB, skeletal animation, hoặc loại bỏ mọi cấp phát trong vòng lặp cũ.
- Cloud: chặn khôi phục revision thấp hơn liên kết đã biết, revision sai/overflow, và giữ yêu cầu mới hơn nếu đồng bộ thất bại. Giữ cơ chế backup và compare-and-swap cũ. Không đổi schema, không thêm khóa quản trị, không đổi OAuth production. Kiểm tra trực tiếp metadata Supabase: RLS bật; SELECT/INSERT/UPDATE có chính sách authenticated với auth.uid() = user_id; INSERT revision=1. Chưa thử bằng hai tài khoản hoặc hai thiết bị; không thay đổi chính sách. Preview vẫn chưa được cấp origin/redirect URL riêng. Không coi Cloud Save 2.0 hoàn thiện.

## QA thực hiện
- Baseline V21.9: 164/164.
- V22.0: 176/176 (12 mới). Kiểm tra migration, cấp bậc, quyền automation, lịch, ngân sách, nhận hàng, chuyển nhượng cà phê, đối soát, chẩn đoán và revision.
- Node syntax: PASS; build: PASS, V22.0, PWA icon 192x192, loại Bugatti khỏi build theo cơ chế giấy phép cũ.
- Máy chủ Node HTTP: 8 phiên riêng, phiên thứ 9 bị từ chối, 7 peer poses, không lộ cash/token, leave/rejoin: PASS.
- Chromium: ERR_BLOCKED_BY_ADMINISTRATOR. Không xác minh boot/UI, Safari thật, cài PWA, RAM/GPU/FPS, Google OAuth hoặc cloud đa thiết bị. Release gate P0 chưa đạt.

## GitHub / Vercel
Connector xác nhận quyền ghi repo sangtansang6-cmd/Gamemoi09, main mới nhất chứa v21.4; project gamemo97882 tồn tại. Git CLI lỗi Could not resolve host: github.com. Connector không có đường chuyển ZIP/binary từ container trực tiếp; không tạo nhánh rỗng hoặc deploy snapshot cũ. Chưa push, chưa Preview, main không thay đổi.

Để triển khai từ máy đã xác thực Git: clone repo, tạo nhánh feat/v22-0-business-empire, giải nén Source ZIP, sao chép releases/v22.0 vào repo giữ các snapshot cũ. Có thể bổ sung các snapshot V21.5–V21.9 từ ZIP đã phát hành riêng. So sánh scripts/build-vercel.mjs, package.json, vercel.json và server trước khi thay đổi, tránh ghi đè cấu hình production riêng. Chạy lệnh dưới, commit và push nhánh mới; Vercel Git integration tạo Preview nếu cấu hình cho phép. Kiểm tra version.json và trạng thái deployment; thêm đúng redirect URL Preview vào Supabase nếu đã duyệt, không dùng wildcard toàn bộ. Không merge main trước QA P0.

```
node releases/v22.0/tests/regression.mjs
npm run build:vercel
node tests/online-motor-217.mjs
```

Log trong qa/. Bản này là candidate thử nghiệm, không phải release ổn định.
