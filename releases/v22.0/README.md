# V21.9 — Business Management

Đến Trung tâm hành chính Thành Tuyên → Business Center. Kế toán 6 doanh nghiệp, ngân sách theo kỳ 300 giây, journal, tồn kho, tài sản, nhân sự, CityOS chỉ đọc. Báo cáo lấy dữ liệu thật của game; nguồn cũ tách riêng. Xem QA-V21.9.md.

# V21.6 — Restaurant & Café Ownership

Visit Nhà hàng Thành Tuyên or Cà phê Bình Minh, interact with manager, order ingredients, receive them from Anh Dũng, open a shift and prepare, serve and charge for orders at the appropriate NPC. Resume play for game timers. Existing cafe owners can access their original business at the outdoor NPC. CityOS is read-only for food business. See QA-V21.6.md for test status, known limitations and deployment instructions.

# V21.5.1 — Supermarket Realistic & Stability

Trực tiếp từ V21.5. Năm nhóm trang trí theo cấp sử dụng mặt bằng cũ, cache đường đi NPC tối đa 64 tuyến, nhóm khách tái sử dụng, hoạt ảnh thủ tục, xe tải chạy theo tuyến đường phía đông. Đơn giao hàng tiến triển trong thời gian chơi, kể cả bên ngoài siêu thị, có nhường đường và kiểm tra vật cản. Ca bán hàng vẫn chỉ tiến triển trong siêu thị. Đơn hàng, giao đến và nhận hàng báo trong CityOS. Gặp chị Hương → Sổ thu chi & lịch sử để xem doanh thu và lợi nhuận 7 ca gần nhất. Báo cáo của ca di trú cũ được đánh dấu một phần.

Giữ schema 3, dữ liệu Google Cloud Save và cơ chế tài sản cá nhân. Không thêm npm. Bản nâng cấp dùng mô hình thủ tục, không phải asset quét ảnh; không mở rộng mặt bằng. Kiểm thử Safari thật và OAuth production vẫn còn thiếu. Chạy `node releases/v21.5.1/tests/regression.mjs` tại gốc repository.

# V21.5 — Supermarket Ownership

Tân Thành Mart: gặp NPC quản lý (bên phải phía sau), thủ kho (bên trái phía sau), giao hàng (bên phải gần cửa) và thu ngân (quầy giữa). Mua bằng tiền ảo, đặt hàng, quay lại game 30 giây để xe đến, nhận hàng rồi đưa lên kệ; mở ca 5 phút với thu ngân tự động hoặc tự quét mã. Mọi giao dịch tại NPC. CityOS chỉ xem/GPS. Ca và giao hàng chỉ chạy khi đang chơi trong siêu thị; không có thu nhập offline.

Lưu: giữ schema 3, bổ sung life.supermarket. Quầy mua đồ cá nhân và nghề nhân viên siêu thị V21.4 được giữ riêng. Hệ thống sở hữu cá nhân, không phải nền kinh tế multiplayer có thẩm quyền máy chủ. Không có thư viện mới. Kiểm thử: `node tests/regression.mjs`.

# V21.4 — Real Estate Market

Existing five purchasable homes and one 3-day room rental preserved. Fixed three-game-day NPC tenancy for owned homes; simulated rent is 2% of purchase price/day, paid on completion, collected at broker. No offline accrual, no early termination, no owner access or sale during lease. Stored car blocks letting. Portfolio and last 30 events, existing 70% resale retained. Google saves unchanged; no real financial services or actual tenant interactions. Existing ownership schema stays compatible. Browser testing pending.

# V21.3 — Used Vehicle Market

New broker NPC and physical booth next to Tân Thành showroom. Buy eligible paid vehicles with seeded used condition; sell non-active paid vehicles back to NPC. Buy price 65–90% of new list price, resale 30–60% by condition (integer game currency); no real money, multiplayer trading, or real vehicle pricing. One unit/model, quotes revalidated before mutation, last 30 contracts. Sold vehicle's cosmetic unlocks removed explicitly; race records remain. Protect free vehicles, job vehicles, equipped/stored vehicles and active work/taxi contracts. Google saves and prior content retained. Browser/gameplay validation pending.

# V21.2 — Bank & ATM

Three physical ATM kiosks at bank, supermarket and Bình Minh; GPS via CityOS, no remote transactions. Deposits and withdrawals at an ATM capped at 1,000 fictional currency per transaction; teller has no ATM cap. No fees, confirmation and revalidation before debit, statement filters and pagination (last 20 history entries). Existing account balance, career pay and Google cloud save retained. No real payments, lending, or investment. Device gameplay validation pending.

# V21.1.3 — Google Cloud Save

Google OAuth using existing Supabase project; personal cloud save rows restricted to the authenticated owner. First link explicit; restores automatically when local storage is new or linked clean, asks before replacing independent local progress. Auto upload while linked with revision-based conflict detection, no automatic overwrite of stale cloud. Local JSON backup retained; GLB custom assets not synced. Requires configured Google provider and canonical callback; actual OAuth login and iPhone standalone not yet verified. No authoritative multiplayer economy.

# V21.1.2 — Safari / Home Screen save transfer

Explicit local transfer via JSON file, share sheet or copy/paste. Reuses existing validated import and backup. Shows storage mode and warns on new standalone profiles. No account, cloud sync or automatic cross-container access; custom GLB remains per-device/per-container. Never clears localStorage or IndexedDB. Safari device testing required.

# V21.1.1 — Bike Model Update

AB160 V18 GLB bundled from the existing GitHub blob (exact SHA256 matched the supplied file). Vision Red Blue Lite can be imported locally into bike-vision at model-studio.html?slot=bike-vision; no public copy of that binary was available. Original texture color preserved for default paint. 360-degree preview uses the imported model when available. Existing vehicle indexes, speed and ownership unchanged. Imported-model accessories and special effects may differ from procedural model. Browser GLB/gameplay tests still required.

# V21.1 — Living Economy / Cung cầu

5 cửa hàng, 9 loại hàng tiêu dùng. Tồn kho riêng từng cửa hàng; giá 90–125% giá cơ bản tùy số lượng còn lại. Khởi tạo 24, tối đa 36; mỗi 120 phút mô phỏng bổ sung 6 hàng mỗi loại, nghỉ 8 giờ cũng tính; không có tiến trình khi đóng game. Giá và tồn kho hiển thị ở NPC, thanh toán theo báo giá, trừ kho sau giao dịch hợp lệ; hóa đơn giữ đơn giá lúc mua. Giữ giảm giá danh tiếng, túi đồ, lưu cũ, lương và quyền sở hữu. Chưa áp dụng giá động cho nhà, xe hoặc doanh nghiệp; ngân hàng/ATM thuộc V21.2.

# V21.0 — Career Life Edition

Tại NPC Trung tâm việc làm: Sổ nghề nghiệp, thu nhập từng nghề, 24 phiếu lương / ca hủy gần nhất (6 mỗi trang). Hiển thị lương ca hiện hành và tiến độ; xác nhận hủy ca kiểm tra lại NPC và phiên panel. Hoàn thành hợp lệ ghi phiếu lương đúng một lần; hủy không có lương/XP. 12 nghề, XP, hệ số lương V20.9, tuyến GPS, xe và bản đồ giữ nguyên. Thu nhập ghi nhận từ V21.0; không ước tính lương trước đó. Bản lưu bổ sung careerLedger, giữ khóa/schema hiện có. Không thay đổi giá vật phẩm hay lương cơ bản. PWA cache cập nhật.

# V20.9 — Career Progression

Mỗi nghề trong 12 nghề tích lũy 100 XP mỗi ca hoàn thành, tính từ số ca đã lưu. Gặp NPC tại Trung tâm việc làm → Hồ sơ nghề nghiệp để xem XP, cấp bậc và số ca còn thiếu. Các mốc 0/5/15/30/50 ca có hệ số 100/110/125/140/160%; tự thăng cấp khi hoàn tất ca, lương mới áp dụng ca tiếp theo. Lương tuyến/đơn thực tế được tính theo cấp hiện tại, làm tròn xuống đơn vị tiền game. Hủy ca hoặc chưa hoàn tất không nhận XP. Không đổi khóa hoặc schema lưu. PWA cache V20.9 cập nhật. Không có tài nguyên mới.

# Tuyên Quang City V20.8 — Nông nghiệp An Bình

Nhận ca tại Trung tâm việc làm. Gặp bác Tư lấy giống, gieo và tưới tại ruộng hợp tác xã. Chờ cây chín trong lúc chơi, thu hoạch và giao cho cô Hoa tại Chợ quê An Bình để nhận 540 ₫. Ba vụ luân phiên là lúa, rau cải và ngô. Ruộng hợp đồng tách khỏi ba luống cá nhân.

# Tuyên Quang City V20.7 — Đầu bếp & phục vụ

Gặp anh Hùng tại Trung tâm việc làm, nhận ca và vào Nhà hàng Thành Tuyên. Nhận phiếu, chọn đúng khay món và đồ uống, phục vụ đúng bàn rồi về quầy nhận 520 ₫ trong game. Ba phiếu luân phiên theo số ca hoàn tất.

# Tuyên Quang City V20.6 — Tư vấn viên showroom

Nhận ca tại Trung tâm việc làm. Đến Showroom ô tô Tân Thành, tư vấn cho khách theo ngân sách hoặc mẫu xe mong muốn, đến đúng bục trưng bày rồi gặp anh Phúc để nhận 550 ₫. Hai yêu cầu luân phiên sau mỗi ca hoàn tất.

# Tuyên Quang City — V20.5 Thợ sửa xe

Gặp NPC ở Trung tâm việc làm, chọn phiếu sửa rồi đến Gara Đông Thành. Kiểm tra triệu chứng, chọn bộ phận, sửa xe và quay lại quầy nhận lương.

## V20.4 Bus Career

Open-world 3D city roleplay game for web browsers. Static web version extended from V20.3.

V20.4 adds four fictional bus-driver routes with passenger boarding states and a dedicated
procedural bus. Vehicles purchased or granted by an NPC are now persistent garage ownership:
open CityOS → Gara to call any owned vehicle near the player without returning to the NPC.

## Run locally

Run `python3 -m http.server 8080` in this directory, then open http://localhost:8080/. For PWA/offline deployment, use HTTPS.

## Play

Visit the NPC at Trung tâm việc làm → Giao hàng chuyên nghiệp. Choose an order, follow the GPS, stop and exit your vehicle at each location, hand over the parcel and return to validate the order. Payment is fictional in-game currency.

Existing taxi careers and saved progress remain compatible. The original quick courier activity is still available.

For trucking, talk to the jobs NPC and choose one of four contracts. A free fictional work truck is assigned at a clear parking location nearby. Stop beside each GPS destination, load cargo, deliver it, and return to sign off. Cargo is visible in the model and changes arcade acceleration. The truck is not sold at the showroom.

## Test

`node --test tests/*.test.mjs` with Node 22 or later.

## Assets

The V20.2 logo and app icons are in assets/branding. Read assets/PREMIUM-LICENSES.txt for third-party model terms. On public GitHub, the Bugatti GLB is omitted from this release snapshot until its license is verified; the game uses a fallback if an optional model cannot be loaded.

## V21.7 — Motor Business
Visit the existing car showroom, motorcycle shop or workshop. Talk to the manager at the original desk and choose business management. Staff in the aisle handle stock, customer contracts, handover and accounting. At the workshop, manager is at reception, technician and supplier near the middle, accountant at the far end. Play time advances supplier and service timers; close the panel to resume. CityOS provides read-only dashboards and GPS. Commercial stock is separate from personal vehicles. See QA-V21.7.md for known limitations and deployment instructions.

## V21.8: Nhân sự
Gặp NPC tại Trung tâm việc làm → Nhân sự · Tuyển dụng. Thuê ứng viên phù hợp với cơ sở đã sở hữu, đặt lịch ca, chuẩn bị hàng và mở cửa kinh doanh. Lương tính theo thời gian chơi chủ động từ ví; nhân viên thực hiện giao dịch có sẵn khi cơ sở mở và đủ hàng. CityOS chỉ hiển thị thông tin/GPS. Đóng game hoặc mở menu thì ca tạm dừng. Chi phí nhân sự theo dõi riêng trong Employee Center. Xem QA-V21.8.md cho hướng dẫn build và giới hạn kiểm thử.

## V22.0 candidate
Tại trung tâm hành chính chọn Business Center để mở Empire. Tự động hóa mặc định tắt; cần quản lý và hạn mức hữu hạn khi bật tự nhập. Xem QA-V22.0.md trước khi phát hành.
