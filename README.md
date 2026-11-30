# Tuyên Quang City — V20.0.2

Repository chuẩn bị nhập bộ mã nguồn game AB 160 Reference Edition (106 tệp, ZIP 26.389.228 byte).

## Nhập nguồn

Tải hai phần `game-source.part01` và `game-source.part02` từ cuộc trò chuyện ChatGPT, tải cả hai lên thư mục gốc của nhánh `main`. Hai phần ghép thành ZIP gốc với SHA-256 `4c502f13037ec47221d6d463aaeadc679457b29c6520d56cee993bedb64ce2e2`.

Sau khi giải nén đầy đủ, `index.html` là điểm vào của game; `tests/regression.mjs` là bộ kiểm thử và `MASTER-ROADMAP.txt` là lộ trình. Không đăng công khai các tài nguyên 3D bên thứ ba khi chưa xác nhận quyền phân phối; xem `assets/PREMIUM-LICENSES.txt` trong bộ nguồn.

Trạng thái: đã giải nén 106 tệp nguồn V20.0.2 từ ZIP có SHA-256 đã xác minh.

## Online beta V19.1

- Yêu cầu Node.js 20 trở lên. Chạy `npm start` trong thư mục repo; web mặc định cổng 8080 hoặc biến môi trường PORT.
- Triển khai repo trên **một** web service Node có HTTPS, không dùng GitHub Pages để chạy API. Build không cần cài thư viện, Start Command: `npm start`, health check: `/api/online/health`.
- Người chơi mở cùng URL HTTPS, Menu > Online > Tạo phòng, chia sẻ mã 8 ký tự với người quen. Tối đa 8 người/phòng, không chat công cộng, đồng bộ vị trí xe/nhân vật, không đồng bộ tiền, nhà, kho đồ hay thành tích. Người chơi trong phòng đua chỉ thấy người cùng khu đường đua; chưa có xuất phát đồng bộ hoặc trọng tài đua.
- Server giữ phòng tạm thời trong RAM, hết hạn sau 45 giây không kết nối. Không lưu tên thật hoặc tài khoản. Nếu server khởi động lại thì tạo phòng mới. Chưa hỗ trợ nhiều instance.
- `npm run test:online` chạy kiểm thử logic và hai client mô phỏng; kiểm tra hai iPhone thật sau khi có URL HTTPS.

## Snapshot phát hành V20.2

- [V20.2 Delivery Career — toàn bộ mã nguồn web và test](releases/v20.2/)
- V20.2 phát triển trực tiếp từ V20.1; thư mục phiên bản riêng giữ nguyên bản online cũ ở gốc repository. Logo và 5 đơn giao hàng nằm trong snapshot.
- Các lần phát hành tiếp theo phải có test, mã nguồn cập nhật, phiên bản và changelog; không commit bí mật hay tài nguyên chưa rõ quyền phân phối.

## Snapshot phát hành V20.3

- [V20.3 Truck Career — mã nguồn, logo và test](releases/v20.3/)
- Bốn hợp đồng vận tải, xe tải 3D nguyên bản, kiện hàng và tính năng lưu tiến trình. Giữ nguyên các snapshot và bản online cũ.

## Snapshot phát hành V20.4

- [V20.4 Bus Career & CityOS Garage Call — mã nguồn, logo và test](releases/v20.4/)
- Bốn tuyến xe buýt 3D nguyên bản, trạng thái hành khách và lương theo ca. Sau khi mua/nhận xe từ NPC, CityOS có thể gọi xe cá nhân ở mọi nơi; giữ nguyên các snapshot và bản online cũ.

## V20.5 — Thợ sửa xe

[Mã nguồn và kiểm thử V20.5](releases/v20.5/) · Ba phiếu sửa xe tại Gara Đông Thành.
