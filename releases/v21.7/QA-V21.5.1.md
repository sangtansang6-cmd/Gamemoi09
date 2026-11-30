# Tuyên Quang City V21.5.1 — DEV & QA

## Phạm vi thực hiện
- Nền: snapshot V21.5 đã cung cấp. Không đổi schema save 3, các khóa lưu, OAuth, tài sản cá nhân hoặc thư viện npm.
- 5 module mới: supermarket-interior.js, supermarket-navigation.js, supermarket-animation.js, supermarket-delivery.js, supermarket-dashboard.js. Móc nối game.js, supermarket-npc.js, supermarket-business.js, supermarket-ui.js, phone.js, style.css và cache PWA.
- Năm nhóm trang trí theo cấp tái sử dụng mặt bằng 12×12, kệ, quầy, collider cũ. Nâng cấp hiển thị ngay sau khi đóng menu. Không có mô hình ảnh chụp, mở rộng mặt bằng hay skeletal animation mới; đồ họa tạo bằng primitive Three.js.
- Khách sử dụng đường đi lưới qua kệ, tránh người chơi và khách khác theo khoảng cách cục bộ, pool 16 actor, giới hạn chất lượng 3/5/10/16 (còn phụ thuộc cấp). Hoạt ảnh tay chân và giỏ thủ tục. Không cam kết tránh kẹt mọi tình huống; khách tự động được tính toán theo tuổi hàng đợi, không khóa giao dịch theo vị trí mesh. Có thể biến mất khi vượt giới hạn chất lượng.
- Xe tải 3D di chuyển trên tuyến cố định phía đông, nhường vật cản và kiểm tra giao lộ đã có trong game. Khoảng 30 giây hoạt động nếu đường thông; vật cản có thể kéo dài thời gian. Xe ẩn khi người chơi ở nội thất/xa tuyến, tiến độ giao vẫn chạy khi chơi. Không điều hướng động toàn thành phố, không mô phỏng bốc từng thùng, xe biến mất sau khi nhận hàng.
- CityOS thêm liên hệ và thông báo đặt hàng, đến nơi, nhận hàng; giao dịch vẫn cần gặp NPC. Báo cáo 7 ca mới gồm doanh thu, giá vốn, phí, khách và lãi (có thể âm); dữ liệu ca đang mở từ V21.5 được đánh dấu một phần, không tạo lịch sử giả.

## Kết quả QA thực tế
| Hạng mục | Kết quả |
|---|---|
| Regression release V21.5.1 | 112/112 PASS (101 cũ, 11 mới) |
| Đường đi fixture | PASS: lối đi liên tục, không xuyên kệ; tránh vật cản cục bộ |
| 5 cấp nội thất | PASS: một nhóm hiện tại; 100 lần chuyển không tăng số object |
| NPC pool | PASS: 2.000 lần cập nhật không tăng số object |
| Xe giao hàng | PASS: tuyến liên tục, collider expansion tĩnh, nhường vật cản, signal, giải phóng tài nguyên khi dispose |
| Save round-trip | PASS: đơn giao còn lại, thông báo đến một lần, báo cáo, dữ liệu cũ |
| Multiplayer test cũ | PASS: giới hạn phòng và 2 client mô phỏng |
| Multiplayer HTTP thật (Node.js local) | PASS: 8 phiên, từ chối phiên 9, đồng bộ 7 peer, rời/vào lại, không phát token/tiền |
| Build Vercel local | PASS: dist/version.json V21.5.1, PWA core, icon iOS 192px |
| Chromium | BLOCKED: ERR_BLOCKED_BY_ADMINISTRATOR khi truy cập localhost; không xác minh gameplay |
| Safari iPhone, PWA cài thực tế | Chưa kiểm thử |
| Google OAuth/Supabase giữa Safari và PWA | Chưa kiểm thử trực tiếp; chỉ kiểm định save local; không đổi cấu hình |
| FPS/RAM/GPU iOS | Chưa đo. Test pool/object/dispose không chứng minh không rò rỉ GPU trên thiết bị |
| Multiplayer production | Chưa kiểm thử; backend giữ nguyên, kinh tế siêu thị là dữ liệu cá nhân |

## Triển khai
GitHub connector xác nhận quyền push; main hiện có release cao nhất v21.4. Git CLI từ môi trường build báo Could not resolve host: github.com, chưa chuyển snapshot cục bộ sang GitHub. Vercel project liên kết `gamemo97882` được tìm thấy. Chưa tạo deployment vì không có commit V21.5.1 đã đồng bộ và còn thiếu QA trình duyệt. Không deploy lại source cũ hoặc báo URL mới giả. Build bỏ asset premium-bugatti vì giấy phép chưa xác minh, giữ quy tắc cũ.

## Chạy thử / đưa mã vào repo
Giải nén Source.zip vào thư mục gốc repo Gamemoi09; snapshot `releases/v21.5.1` mới và `tests/online-mart-251.mjs` không ghi đè snapshot V21.4 hoặc V21.5. Sau khi backup save:

```sh
node releases/v21.5.1/tests/regression.mjs
node tests/online-mart-251.mjs
npm run build:vercel
```

Bản Web-Build.zip là thư mục dist tĩnh (không phải Node backend); mở qua HTTPS hoặc HTTP localhost, không dùng file://. Để triển khai preview trước:

```sh
git switch -c release/v21.5.1
git add releases/v21.5.1 tests/online-mart-251.mjs
git commit -m "Release V21.5.1 supermarket stability"
git push -u origin release/v21.5.1
```

Dùng Preview Deployment trong Vercel project đã liên kết, kiểm tra `/version.json` = V21.5.1. Google OAuth có thể cần origin đã được phép. Chỉ merge main sau QA Safari/Cloud Save và kiểm tra không có phiên bản cao hơn trong repo. Không thay đổi cấu hình Supabase, không đưa bí mật vào source.
