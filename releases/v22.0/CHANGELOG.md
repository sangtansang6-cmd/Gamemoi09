# V21.9

- Central accounting, bounded journal and 90 accounting periods, budget enforcement, six-business reports, outdoor management annex and 5 NPCs, CityOS and achievements.
- Regression 164/164; browser/device and cloud live checks pending.

# V21.6 — Restaurant & Café Ownership

- Add two food businesses, 30 recipes, NPC workflows, 5 tiers, 8 awards, delivery and real shift dashboard.
- Preserve old cafe ledger and V21.5.1 data via schema 3.
- 123 Node tests passed; local build passed. Browser, cloud sync and production release remain unverified. See QA-V21.6.md.

# V21.5.1 — Supermarket Realistic & Stability

- 5 nhóm nội thất theo cấp, trang trí nằm trong footprint cũ, không thêm vật cản tĩnh vào lối đi.
- Tìm đường lưới, tránh NPC/người chơi cục bộ, hoạt ảnh tay chân/giỏ; giới hạn mật độ và tái sử dụng đối tượng.
- Xe tải theo tuyến đường có kiểm tra va chạm, tín hiệu và lưu trạng thái; thông báo CityOS khi đặt/đến/nhận hàng.
- Sổ thu chi có doanh thu, giá vốn, phí, khách và lợi nhuận tối đa 7 ca. Không dựng lịch sử giả từ dữ liệu cũ.
- Cập nhật cache PWA; 112 kiểm thử release và 8 phiên HTTP backend. Chromium bị chính sách môi trường chặn; Safari thật và Google OAuth chưa xác minh.

# V21.5 — Supermarket Ownership

- Mua/chuyển nhượng, 24 hàng hóa, giao hàng, kho/kệ, 5 cấp, 7 thành tựu, định giá, thu ngân và kế toán.
- 4 NPC tại nội thất cũ; pool khách hàng và UI cảm ứng; CityOS chỉ đọc; cache PWA mới.
- Giữ schema 3 và các module cũ.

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

# Changelog

## V20.5 — Thợ sửa xe

- Ba phiếu sửa tại Gara Đông Thành. Người chơi chọn bộ phận theo triệu chứng, chọn thao tác sửa và nhận lương ở quầy. Ca bảo dưỡng từ bản V20.4 tiếp tục theo mức công cũ.

## V20.4 — Bus Career & CityOS Garage Call

- Four fictional bus routes with four GPS stops, passenger boarding/alighting state and one-time wages.
- Original procedural city bus with windows, four wheels, door framing and visible passenger silhouettes.
- Purchased or NPC-granted vehicles stay in the personal garage list; CityOS can call an owned vehicle near the player at any time after the first NPC transaction.
- Existing taxi, delivery and truck careers remain compatible; old saves migrate without changing the save key or schema.

## V20.3 — Truck Career Edition

- Four freight contracts, dedicated work truck, three controlled stops and fictional payout.
- Original procedural 3D truck, wheels, lights and visible load; heavier arcade handling when loaded.
- Saved route, stage and truck ownership; compatible with taxi and delivery careers.
- Updated PWA version and retained logo.

## V20.2 — Delivery Career Edition

- Five delivery orders with dedicated recipients, parcel labels, three handoffs and pay of 300–420 fictional ₫.
- GPS, contextual action labels, CityOS NPC status notifications, completed-order counter and save migration.
- Original Tuyên Quang City logo, 192px and 512px app icons, branded intro and new offline cache.
- Previous taxi routes and careers remain available. No schema or storage-key reset.
- 21/21 Node logic tests; full JavaScript syntax checks. Browser executable unavailable, so WebGL/Safari device validation remains pending.

## V21.7 — Showroom & Workshop Ownership
- Three motor businesses, ownership and transfer, commercial stock, supplier delivery timer, NPC budgets, sale and workshop service order state machine, five levels, eight achievements.
- Existing rooms enhanced with five accent themes and pooled staff/customer visuals; commercial stock shown in two slots. CityOS read-only dashboards and supplier notifications.
- Schema 3 retained; separate `profile.life.motorBusiness`. Existing personal vehicle paths preserved.
- 138/138 Node regression tests, 8-session local HTTP test and static build passed. Browser, real cloud sync and production preview not verified; see QA-V21.7.md.

## V21.8 — NPC Employee Management
- Shared staffing contracts, payroll, training, schedules and six business automation adapters.
- Unified active-second customer clock, separate delivery timing, read-only CityOS staffing summary.
- Bounded nearby employee pool and 12 regression tests. See QA-V21.8.md for verified results and limitations.

## V22.0 — Business Empire (candidate)
Xem QA-V22.0.md: lịch tự động, cấp bậc, chuyển nhượng cà phê, đối soát, chẩn đoán và bảo vệ revision.
