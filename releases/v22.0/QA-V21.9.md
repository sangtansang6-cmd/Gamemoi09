# Tuyên Quang City V21.9 — DEV & QA

## Phạm vi
Nâng cấp từ ZIP V21.8; snapshot đầy đủ `releases/v21.9`. Giữ schema 3, local save, mã nguồn multiplayer và Cloud Save hiện có. Không thêm npm. 4 module: `business-ledger.js`, `business-management.js`, `business-center-ui.js`, `business-office.js`.

- Tại Trung tâm hành chính Thành Tuyên, gặp NPC và chọn Business Center. Có 5 NPC quầy ngoài trời, các chức năng kế toán, ngân sách, nhân sự, tồn kho, tài sản/thành tựu. NPC dùng geometry/material chung thông qua `part()`.
- Kế toán đọc số liệu tích lũy từ 6 nguồn; legacy cà phê/chợ riêng. Khi mở bản lưu cũ, lưu số dư đầu kỳ thực, không dựng lịch sử cũ. Journal chỉ ghi các giao dịch mới được bọc hook, từ hàm nghiệp vụ thành công. Không cộng tiền từ journal. 500 giao dịch, 90 kỳ, tổng tích lũy riêng, kỳ 300 giây chơi chủ động; 7 kỳ có biểu đồ thực.
- Lợi nhuận hoạt động = doanh thu - giá vốn tiêu thụ - phí - lương/thưởng - đào tạo. Chi phí showroom tích lũy cũ gộp giá vốn và phí; giao dịch showroom mới phân tách phí trong ledger. Nguyên liệu được tính chi phí lúc chế biến, kể cả món bỏ phí. Mua hàng chưa tiêu thụ và mua/nâng cấp cơ sở là dòng tiền, không trừ vào lợi nhuận hoạt động. Rút quỹ là chuyển tiền nội bộ, dòng tiền hợp nhất bằng 0. Thanh lý là dòng tiền riêng, chưa tính lãi/lỗ thanh lý vào lợi nhuận hoạt động. Giá trị cơ sở là giá đầu tư tham chiếu theo cấp, không phải định giá thị trường hoặc giá mua thực tế lịch sử; ví/ngân hàng hiển thị riêng.
- Ngân sách theo cơ sở và theo kỳ: nhập hàng, nhân sự, phí vận hành, đầu tư. Mặc định không giới hạn, 0 chặn chi mới. Kiểm tra trước khi trừ tiền. Cảnh báo tồn kho/đạt hạn mức/lỗ kỳ trước cập nhật khi kết kỳ; CityOS chỉ đọc và GPS. 8 thành tựu một lần, không vào doanh thu. Journal chưa bao gồm mọi hoạt động đời cũ hoặc phần thưởng chung; tổng hợp riêng từ nguồn gốc, không giả lập lịch sử. Không tự động quản trị chi tiền từ điện thoại.

## Kiểm thử thực hiện
- Baseline V21.8: 150/150 Node tests.
- V21.9: 164/164 Node tests (14 mới). Điều chỉnh 2 bài cũ: phiên bản PWA, bài bảo toàn dữ liệu loại trừ module kế toán mới nhưng tiếp tục kiểm tra các trường khác.
- Test: migration, ngân sách trước debit, giá vốn/chi phí, chuyển quỹ, phí xe, payroll, kỳ/reload, giới hạn sổ, báo cáo legacy, thành tựu, proximity/CityOS, 5 NPC ổn định 2000 cập nhật, save mẫu với 500 journal và 90 kỳ dưới 512 KiB.
- `node --check` các module sửa/thêm: PASS.
- `npm run build:vercel`: PASS; version.json V21.9, icon 192x192 và precache paths. Bugatti không được đưa vào web build do giấy phép chưa xác minh (cơ chế cũ).
- `node tests/online-motor-217.mjs`: PASS máy chủ HTTP 8 phiên khác nhau, phiên thứ 9 bị từ chối, 7 peer poses, không lộ cash/token, leave/rejoin.
- Chromium Playwright (route tài nguyên cục bộ): BLOCKED `ERR_BLOCKED_BY_ADMINISTRATOR`, chưa xác minh boot/UI bằng trình duyệt. Safari/PWA cài đặt thật, FPS/RAM/GPU, OAuth và cloud nhiều thiết bị: chưa kiểm thử. Cloud Save giữ origin production cũ `gamemo97882.vercel.app`; Preview không đăng nhập được theo cấu hình hiện hữu. Kiểm tra kích thước save mẫu không bảo đảm mọi save tùy biến đều dưới 512 KiB.
- Không tuyên bố không rò bộ nhớ GPU; kiểm thử chỉ xác nhận số lượng node ổn định. Khu quản trị là quầy ngoài trời trên mặt bằng hành chính hiện có, không phải văn phòng nội thất Premium. NPC mô hình thủ tục đứng tại chỗ, UI dùng panel responsive và biểu đồ CSS, không phải toàn bộ mockup.
- Kinh tế cá nhân lưu trên client; chưa phải sổ cái máy chủ có thẩm quyền hay kế toán thực tế. Mọi số tiền là tiền game.

## GitHub / Vercel
GitHub connector xác nhận quyền ghi `sangtansang6-cmd/Gamemoi09`; main có release cao nhất V21.4. Vercel project `gamemo97882` tìm thấy. Git CLI: `Could not resolve host: github.com`. Chưa tạo nhánh/chưa push/chưa deploy; không thay đổi main. Không triển khai Preview từ main cũ.

Cách triển khai bằng môi trường Git đã đăng nhập: giải nén ZIP Source, clone repo, tạo nhánh `feat/v21-9-business-management` từ main, copy thư mục `releases/v21.9` đầy đủ vào repo (giữ các snapshot cũ), copy `scripts/build-vercel.mjs` nếu repo còn bản cũ, so sánh cấu hình `vercel.json` và package trước khi cập nhật; không ghi đè server đang chạy nếu có thay đổi riêng. Chạy regression từ snapshot và build, commit snapshot, push nhánh mới. Vercel có Git integration sẽ có thể sinh Preview; xác minh trạng thái build và version.json. Không merge vào main trước kiểm thử thiết bị và sao lưu dữ liệu.

## Lệnh QA
```
node releases/v21.9/tests/regression.mjs
npm run build:vercel
node tests/online-motor-217.mjs
```
Log gốc trong `qa/`.
