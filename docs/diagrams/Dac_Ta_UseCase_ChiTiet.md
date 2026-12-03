# ĐẶC TẢ USE CASE CHI TIẾT — HỆ THỐNG TECHSTORE

> Tài liệu đặc tả chuẩn UML đi kèm 12 biểu đồ Draw.io trong thư mục `docs/diagrams/`.

## UC01. Đăng ký, Đăng nhập & Xác thực Phiên

- **Tác nhân (Actors):** Khách vãng lai, Khách hàng, Quản trị viên (Admin)
- **Mô tả:** Cho phép người dùng tạo tài khoản mới, đăng nhập vào hệ thống bằng email/mật khẩu, nhận JWT gắn SERVER_BOOT_ID lưu ở Session Cookie và tự động đăng xuất khi đóng trình duyệt hoặc server khởi động lại.
- **Tiền điều kiện (Pre-condition):** Người dùng truy cập trang đăng ký/đăng nhập (pages/register.html hoặc pages/login.html).
- **Hậu điều kiện (Post-condition):** Tài khoản được lưu vào bảng users (mật khẩu băm bcrypt) hoặc phiên làm việc hợp lệ được cấp qua Session Cookie.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Người dùng nhập Email, Mật khẩu (và Họ tên, SĐT, Địa chỉ nếu đăng ký).
  - 2. Frontend gửi yêu cầu POST /api/auth/register hoặc POST /api/auth/login.
  - 3. Auth Service kiểm tra định dạng email, độ dài mật khẩu (>= 6 ký tự) và đối chiếu bcrypt hash trong bảng users.
  - 4. Hệ thống sinh JWT chứa {user_id, role, bootId: SERVER_BOOT_ID} có hạn 8 giờ.
  - 5. Frontend lưu token và thông tin user vào Session Cookie (techstore_token, techstore_user) và điều hướng về Trang chủ (Customer) hoặc Admin Dashboard (Admin).
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 3a. Email đã tồn tại khi đăng ký -> trả HTTP 400 'Email đã được đăng ký'.
  - 3b. Sai email hoặc mật khẩu -> trả HTTP 401 'Email hoặc mật khẩu không đúng'.
  - 5a. Server khởi động lại (bootId thay đổi) -> middleware requireAuth trả 401 và frontend tự xóa Session Cookie.

## UC02. Xem & Tìm kiếm Sản phẩm Thông minh

- **Tác nhân (Actors):** Khách vãng lai, Khách hàng, Hệ thống Tìm kiếm (SmartSearch)
- **Mô tả:** Cho phép duyệt 36 sản phẩm theo 10 danh mục, lọc theo khoảng giá, sắp xếp, tìm kiếm không dấu chịu lỗi chính tả (Levenshtein), gợi ý tức thì (Suggest), tìm bằng giọng nói (STT) và quét chữ từ ảnh (OCR).
- **Tiền điều kiện (Pre-condition):** Cơ sở dữ liệu có sẵn danh mục và sản phẩm; ảnh sản phẩm lưu cục bộ tại /assets/products/SPxxx.jpg.
- **Hậu điều kiện (Post-condition):** Hiển thị danh sách sản phẩm khớp tiêu chí cùng phân trang, giá, tồn kho và hình ảnh offline.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Người dùng nhập từ khóa tại thanh tìm kiếm trang chủ hoặc trang Sản phẩm, chọn danh mục/khoảng giá/sắp xếp.
  - 2. Khi gõ, Frontend gọi GET /api/products/suggest?q=... để hiện danh sách gợi ý nhanh kèm ảnh.
  - 3. Khi tìm kiếm, Frontend gọi GET /api/products kèm tham số keyword, categoryId, minPrice, maxPrice, sort, page.
  - 4. Product Service gọi scoreProduct() chuẩn hóa tiếng Việt không dấu, tách từ, chấm điểm khớp nguyên từ và khớp mờ Levenshtein <= 1.
  - 5. Hệ thống trả về danh sách sản phẩm đã xếp hạng theo độ liên quan cùng tổng số trang.
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 1a. Người dùng bấm nút Giọng nói -> trình duyệt dùng Web Speech API (vi-VN) chuyển giọng nói thành từ khóa.
  - 1b. Người dùng tải ảnh sản phẩm lên tính năng OCR -> hệ thống trích xuất văn bản trên ảnh để điền vào ô tìm kiếm.
  - 5a. Không có sản phẩm khớp -> hiển thị thông báo trống thân thiện.

## UC03. Tương tác Trợ lý AI Tư vấn (Chatbot AI)

- **Tác nhân (Actors):** Khách vãng lai, Khách hàng, Hệ thống AI (NLP / External LLM)
- **Mô tả:** Hỗ trợ khách hàng hỏi đáp bằng ngôn ngữ tự nhiên tiếng Việt về nhu cầu mua sắm, ngân sách (VD: 'chuột dưới 3tr'), so sánh sản phẩm, hỏi chính sách bảo hành/giao hàng/trả góp và tra cứu mã giảm giá đang hoạt động.
- **Tiền điều kiện (Pre-condition):** Widget Chatbot (chatbot.js) hiển thị ở góc dưới phải mọi trang cửa hàng.
- **Hậu điều kiện (Post-condition):** Khách hàng nhận câu trả lời tư vấn tự nhiên kèm thẻ sản phẩm bấm được và tùy chọn nghe đọc giọng nói (TTS).
- **Luồng sự kiện chính (Main Flow):**
  - 1. Khách hàng mở khung Trợ lý AI, bấm chip gợi ý nhanh, gõ câu hỏi hoặc bấm nút 'Nói' (STT).
  - 2. Frontend gửi POST /api/ai/chat {message} và hiển thị hiệu ứng đang phân tích.
  - 3. AI Service tải danh sách sản phẩm và mã giảm giá công khai từ PostgreSQL, sau đó gọi parseNaturalQuery() để trích xuất ngân sách (minPrice/maxPrice) và ý định (so sánh, rẻ nhất, chính sách, mã giảm giá).
  - 4. Nếu hỏi chính sách/mã giảm giá thuần túy, hệ thống trả lời chính xác từ dữ liệu cửa hàng; nếu hỏi sản phẩm, hệ thống lọc giá, loại bỏ cụm giá khỏi truy vấn và chấm điểm từ khóa + từ điển đồng nghĩa.
  - 5. Nếu có cấu hình AI_API_KEY, hệ thống gửi ngữ cảnh sang LLM API (timeout 12s, có fallback tự động về bộ sinh câu trả lời nội bộ).
  - 6. Frontend hiển thị nội dung tư vấn, tối đa 4 thẻ sản phẩm có ảnh và đọc thành tiếng (TTS) nếu người dùng bật.
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 2a. Tin nhắn trống hoặc > 1000 ký tự -> trả HTTP 400 báo lỗi hợp lệ.
  - 5a. External LLM API lỗi hoặc quá thời gian -> tự động chuyển về buildSmartReply() không gián đoạn trải nghiệm.

## UC04. Quản lý Giỏ hàng, Áp Mã giảm giá & Đặt hàng Thanh toán

- **Tác nhân (Actors):** Khách hàng
- **Mô tả:** Cho phép khách hàng đã đăng nhập thêm/cập nhật/xóa sản phẩm trong giỏ, xem gợi ý mua kèm (Cross-sell), kiểm tra & áp mã giảm giá (Coupon) và đặt hàng an toàn bằng Transaction có khóa dòng tồn kho.
- **Tiền điều kiện (Pre-condition):** Khách hàng đã đăng nhập (có JWT hợp lệ) và sản phẩm còn tồn kho.
- **Hậu điều kiện (Post-condition):** Đơn hàng mới được tạo ở trạng thái 'pending', tồn kho sản phẩm được trừ chính xác, lượt dùng mã giảm giá tăng 1 và giỏ hàng được làm trống.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Khách hàng bấm '+ Giỏ hàng' trên thẻ sản phẩm hoặc trang chi tiết -> POST /api/cart/items.
  - 2. Tại trang Giỏ hàng, khách xem danh sách, tăng/giảm số lượng (PUT /api/cart/items/:itemId), xóa món hoặc thêm sản phẩm gợi ý mua kèm (GET /api/cart/cross-sell).
  - 3. Chuyển sang trang Thanh toán, khách nhập mã khuyến mãi (VD: TECH50K, SINHVIEN10, SETUP200K) -> POST /api/coupons/apply để xem số tiền được giảm.
  - 4. Khách điền tên người nhận, SĐT, địa chỉ, ghi chú và bấm 'Xác nhận đặt hàng' -> POST /api/orders.
  - 5. Cart Service mở PostgreSQL Transaction, khóa dòng (FOR UPDATE) các sản phẩm liên quan, kiểm tra tồn kho, trừ Quantity, xác thực & tăng used_count của coupon, chèn bản ghi vào orders & order_items, xóa cart_items rồi COMMIT.
  - 6. Trả về đơn hàng vừa tạo và chuyển hướng sang trang theo dõi Đơn hàng.
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 1a. Chưa đăng nhập -> chuyển hướng tới trang Đăng nhập.
  - 3a. Mã giảm giá hết hạn, tạm ngưng, hết lượt hoặc chưa đạt giá trị đơn tối thiểu -> trả lỗi chi tiết.
  - 5a. Một sản phẩm không đủ tồn kho -> ROLLBACK toàn bộ Transaction và thông báo sản phẩm thiếu hàng.

## UC05. Theo dõi Đơn hàng, Xem Hóa đơn & Đánh giá Sản phẩm

- **Tác nhân (Actors):** Khách hàng
- **Mô tả:** Cho phép khách hàng xem lịch sử đơn hàng cá nhân, trạng thái giao nhận, xem/in hóa đơn chi tiết và gửi đánh giá 1–5 sao kèm nhận xét cho sản phẩm.
- **Tiền điều kiện (Pre-condition):** Khách hàng đã đăng nhập.
- **Hậu điều kiện (Post-condition):** Hiển thị danh sách đơn hàng/hóa đơn hoặc lưu đánh giá mới vào bảng reviews và cập nhật điểm sao trung bình.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Khách hàng truy cập trang Đơn hàng (pages/orders.html) -> GET /api/orders/me.
  - 2. Hệ thống hiển thị danh sách đơn hàng kèm trạng thái (Chờ xác nhận, Đã xác nhận, Đang giao, Hoàn thành, Đã hủy) và nút Xem/In hóa đơn.
  - 3. Tại trang chi tiết sản phẩm (pages/product.html), khách chọn số sao (1–5) và nhập nhận xét (>= 4 ký tự).
  - 4. Frontend gửi POST /api/products/:id/reviews; Review Service lưu vào bảng reviews và tính lại avgRating.
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 3a. Nhận xét dưới 4 ký tự hoặc số sao ngoài khoảng 1–5 -> trả HTTP 400.

## UC06. Gửi Tin nhắn Liên hệ / Hỗ trợ

- **Tác nhân (Actors):** Khách vãng lai, Khách hàng
- **Mô tả:** Cho phép người dùng gửi câu hỏi, góp ý hoặc yêu cầu bảo hành trực tiếp tới bộ phận quản trị cửa hàng.
- **Tiền điều kiện (Pre-condition):** Người dùng truy cập trang Liên hệ (pages/contact.html).
- **Hậu điều kiện (Post-condition):** Tin nhắn mới được lưu vào bảng contacts với trạng thái 'new' và hiển thị trên bảng quản trị Admin.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Người dùng nhập Họ tên, Email, SĐT (tùy chọn), Tiêu đề và Nội dung tin nhắn.
  - 2. Frontend gửi POST /api/contacts.
  - 3. Contact Service kiểm tra hợp lệ và lưu vào PostgreSQL với status = 'new'.
  - 4. Hiển thị thông báo gửi thành công.
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 2a. Email sai định dạng hoặc nội dung < 5 ký tự -> trả HTTP 400.

## UC07. Quản trị Danh mục & Sản phẩm (11 chức năng + Import/Export)

- **Tác nhân (Actors):** Quản trị viên (Admin)
- **Mô tả:** Cung cấp đầy đủ nghiệp vụ quản lý kho hàng: tìm kiếm, lọc, xem chi tiết, thêm mới, chỉnh sửa, xóa đơn, xóa nhiều, sao chép đơn, sao chép nhiều, nhập hàng loạt từ Excel/JSON/XML và xuất dữ liệu ra Excel/JSON/XML.
- **Tiền điều kiện (Pre-condition):** Quản trị viên đã đăng nhập với quyền role = 'admin'.
- **Hậu điều kiện (Post-condition):** Dữ liệu danh mục và sản phẩm trong PostgreSQL được cập nhật nhất quán.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Admin truy cập admin/products.html hoặc admin/categories.html từ thanh Sidebar trái.
  - 2. Thực hiện thêm/sửa sản phẩm (POST/PUT /api/products), chọn nhiều dòng để xóa (POST /api/products/delete-multiple) hoặc nhân bản (POST /api/products/copy-multiple).
  - 3. Chọn file .xlsx/.json/.xml và tải lên qua POST /api/product-files/import để thêm/cập nhật hàng loạt.
  - 4. Bấm Xuất Excel / JSON / XML (GET /api/product-files/export-*) để tải file báo cáo tồn kho về máy.
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 1a. Tài khoản không phải Admin -> trả HTTP 403 Forbidden.
  - 3a. File sai định dạng hoặc thiếu cột bắt buộc -> báo lỗi từng dòng cụ thể.

## UC08. Quản lý Đơn hàng, Mã giảm giá & Khách hàng

- **Tác nhân (Actors):** Quản trị viên (Admin)
- **Mô tả:** Cho phép Admin duyệt và cập nhật trạng thái đơn hàng (tự động hoàn tồn kho khi hủy đơn), tạo/bật-tắt/xóa mã giảm giá và theo dõi danh sách khách hàng kèm thống kê chi tiêu.
- **Tiền điều kiện (Pre-condition):** Quản trị viên đã đăng nhập với quyền Admin.
- **Hậu điều kiện (Post-condition):** Trạng thái đơn hàng, tồn kho sản phẩm và danh sách mã giảm giá được cập nhật chính xác.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Tại admin/orders.html, Admin xem toàn bộ đơn hàng (GET /api/orders) và chọn trạng thái mới qua dropdown.
  - 2. Frontend gửi PATCH /api/orders/:id/status {status}.
  - 3. Order Service mở Transaction: nếu chuyển sang 'cancelled' thì tự động cộng hoàn Quantity về bảng Products; nếu khôi phục từ 'cancelled' thì kiểm tra và trừ lại kho.
  - 4. Tại admin/coupons.html, Admin tạo mã khuyến mãi mới (fixed/percent), bật/tắt trạng thái hoặc xóa mã.
  - 5. Tại admin/users.html, Admin xem danh sách tài khoản kèm tổng số đơn và tổng chi tiêu (GET /api/auth/users).
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 3a. Khôi phục đơn đã hủy nhưng tồn kho không còn đủ -> ROLLBACK và báo lỗi không đủ tồn kho.

## UC09. Xem Dashboard Thống kê & Xử lý Tin nhắn Phản hồi

- **Tác nhân (Actors):** Quản trị viên (Admin)
- **Mô tả:** Cung cấp cái nhìn tổng quan thời gian thực về doanh thu, số đơn hàng, sản phẩm, biểu đồ đường doanh thu theo ngày/tháng, cảnh báo tồn kho thấp, Top bán chạy và quản lý phản hồi khách hàng.
- **Tiền điều kiện (Pre-condition):** Quản trị viên đã đăng nhập với quyền Admin.
- **Hậu điều kiện (Post-condition):** Hiển thị đầy đủ số liệu phân tích trực quan và cập nhật trạng thái xử lý tin nhắn liên hệ.
- **Luồng sự kiện chính (Main Flow):**
  - 1. Admin mở trang tổng quan admin/index.html.
  - 2. Frontend gọi song song các API: /api/products?limit=100, /api/categories, /api/orders, /api/orders/stats và /api/contacts.
  - 3. Hệ thống tính toán 4 thẻ KPI (Sản phẩm, Đơn hàng, Doanh thu, Phản hồi mới) và vẽ 2 biểu đồ Line/Area SVG tương tác (Doanh thu & Số đơn 14 ngày gần nhất; Doanh thu theo tháng).
  - 4. Hiển thị danh sách sản phẩm sắp hết hàng (Quantity <= 15) và Top 5 sản phẩm bán chạy nhất.
  - 5. Tại admin/contacts.html (hoặc ngay trên Dashboard), Admin bấm đánh dấu 'Đã phản hồi' / 'Chưa xử lý' (PATCH /api/contacts/:id/status).
- **Luồng rẽ nhánh / Ngoại lệ (Alternative / Exception Flow):**
  - 2a. Phiên đăng nhập hết hạn hoặc không có quyền -> tự động chuyển về trang Đăng nhập.
