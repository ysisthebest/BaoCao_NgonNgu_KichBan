-- =====================================================
-- BẢNG DỮ LIỆU TECHSTORE - POSTGRESQL SCHEMA & SEED DATA
-- Thiết lập mã hóa UTF-8 để hiển thị tiếng Việt chuẩn 100%
-- =====================================================
SET client_encoding = 'UTF8';

-- Xóa dữ liệu cũ nếu có để tránh trùng lặp và làm sạch lỗi font cũ
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS coupons CASCADE;
DROP TABLE IF EXISTS contacts CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS carts CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Bảng categories: Lưu danh mục sản phẩm
CREATE TABLE categories (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 2. Bảng products: Lưu thông tin sản phẩm (Đầy đủ 10 trường theo đặc tả)
CREATE TABLE products (
    "ProductID" VARCHAR(50) PRIMARY KEY,
    "ProductName" VARCHAR(255) NOT NULL,
    "PathImage" TEXT,
    "ProductType" VARCHAR(100),
    "Quantity" INTEGER NOT NULL DEFAULT 0,
    "Unit" VARCHAR(50),
    "Price" NUMERIC(15, 2) NOT NULL DEFAULT 0,
    "Description" TEXT,
    "CreateDate" TIMESTAMP NOT NULL DEFAULT NOW(),
    "UpdateDate" TIMESTAMP NOT NULL DEFAULT NOW(),
    category_id INTEGER REFERENCES categories (category_id) ON DELETE SET NULL
);

-- 3. Bảng users: Lưu tài khoản người dùng
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 4. Bảng carts: Lưu giỏ hàng của từng người dùng
CREATE TABLE carts (
    cart_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users (user_id) ON DELETE CASCADE,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 5. Bảng cart_items: Chi tiết các món hàng trong giỏ
CREATE TABLE cart_items (
    cart_item_id SERIAL PRIMARY KEY,
    cart_id INTEGER NOT NULL REFERENCES carts (cart_id) ON DELETE CASCADE,
    "ProductID" VARCHAR(50) NOT NULL REFERENCES products ("ProductID") ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    UNIQUE (cart_id, "ProductID")
);

-- 6. Bảng orders: Lưu đơn hàng
CREATE TABLE orders (
    order_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users (user_id) ON DELETE SET NULL,
    customer_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    note TEXT,
    total_amount NUMERIC(15, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipping', 'completed', 'cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 7. Bảng order_items: Chi tiết các sản phẩm trong đơn hàng
CREATE TABLE order_items (
    order_item_id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders (order_id) ON DELETE CASCADE,
    "ProductID" VARCHAR(50) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    unit_price NUMERIC(15, 2) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    line_total NUMERIC(15, 2) NOT NULL
);

-- 8. Bảng contacts: Lưu tin nhắn liên hệ từ khách hàng
CREATE TABLE contacts (
    contact_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 9. Bảng coupons: Lưu mã giảm giá / khuyến mãi
CREATE TABLE coupons (
    coupon_id SERIAL PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(255),
    discount_type VARCHAR(20) NOT NULL DEFAULT 'fixed' CHECK (discount_type IN ('fixed', 'percent')),
    discount_value NUMERIC(15, 2) NOT NULL DEFAULT 0,
    min_order_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    max_discount NUMERIC(15, 2),
    usage_limit INTEGER NOT NULL DEFAULT 100,
    used_count INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 10. Bảng reviews: Lưu đánh giá & bình luận sản phẩm (1-5 sao)
CREATE TABLE reviews (
    review_id SERIAL PRIMARY KEY,
    "ProductID" VARCHAR(50) NOT NULL REFERENCES products ("ProductID") ON DELETE CASCADE,
    user_id INTEGER REFERENCES users (user_id) ON DELETE SET NULL,
    reviewer_name VARCHAR(255) NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =====================================================
-- DỮ LIỆU MẪU (SEED DATA - TIẾNG VIỆT CHUẨN UTF-8)
-- =====================================================

-- 1. Thêm danh mục (Categories)
INSERT INTO categories (category_id, name, description) VALUES
(1, 'Âm thanh & Tai nghe', 'Tai nghe bluetooth chống ồn, loa di động, micro thu âm chính hãng'),
(2, 'Bàn phím & Chuột', 'Bàn phím cơ công thái học, chuột gaming, switch và lót chuột'),
(3, 'Lưu trữ dữ liệu', 'Ổ cứng SSD di động, thẻ nhớ micro SD, USB tốc độ cao'),
(4, 'Phụ kiện & Cáp sạc', 'Củ sạc nhanh GaN, cáp sạc bọc dù, hub mở rộng đa cổng'),
(5, 'Điện thoại & Tablet', 'Smartphone, máy tính bảng phục vụ công việc và giải trí'),
(6, 'Laptop & Màn hình', 'Máy tính xách tay văn phòng, laptop gaming, màn hình chuyên nghiệp'),
(7, 'Đồng hồ thông minh', 'Smartwatch đo nhịp tim, oxy trong máu và hỗ trợ tập luyện thể thao');

SELECT setval('categories_category_id_seq', (SELECT MAX(category_id) FROM categories));

-- 2. Thêm sản phẩm (Products - 18 sản phẩm công nghệ)
INSERT INTO products ("ProductID", "ProductName", "PathImage", "ProductType", "Quantity", "Unit", "Price", "Description", "CreateDate", "UpdateDate", category_id) VALUES
('SP001', 'Tai nghe Sony WH-1000XM5 Chống Ồn', '/assets/products/SP001.jpg', 'Âm thanh & Tai nghe', 35, 'Chiếc', 7990000.00, 'Tai nghe không dây over-ear đỉnh cao, công nghệ chống ồn kép ANC, pin 30 giờ, micro đàm thoại rõ nét.', NOW(), NOW(), 1),
('SP002', 'Bàn phím cơ Keychron K2 Pro QMK Không Dây', '/assets/products/SP002.jpg', 'Bàn phím & Chuột', 45, 'Chiếc', 2150000.00, 'Bàn phím layout 75%, hot-swap switch Red/Brown, kết nối Bluetooth 5.1 và Type-C, khung nhôm đầm tay.', NOW(), NOW(), 2),
('SP003', 'Chuột Logitech MX Master 3S Ergonomic', '/assets/products/SP003.jpg', 'Bàn phím & Chuột', 50, 'Chiếc', 2490000.00, 'Chuột công thái học cao cấp cho dân lập trình và đồ họa, cuộn từ tính MagSpeed, cảm biến 8000 DPI trên mọi bề mặt.', NOW(), NOW(), 2),
('SP004', 'Ổ cứng di động SSD Samsung T7 Shield 1TB', '/assets/products/SP004.jpg', 'Lưu trữ dữ liệu', 30, 'Chiếc', 2850000.00, 'Tốc độ đọc/ghi lên tới 1050MB/s qua cổng USB 3.2 Gen 2, vỏ cao su kháng nước bụi chuẩn IP65, chống sốc rơi 3m.', NOW(), NOW(), 3),
('SP005', 'Củ sạc nhanh Anker 735 GaNPrime 65W 3 Cổng', '/assets/products/SP005.jpg', 'Phụ kiện & Cáp sạc', 80, 'Cái', 1150000.00, 'Công nghệ GaNPrime độc quyền, 2 cổng USB-C và 1 cổng USB-A, hỗ trợ sạc nhanh đồng thời Laptop, iPhone và iPad.', NOW(), NOW(), 4),
('SP006', 'Tai nghe Apple AirPods Pro 2 Type-C', '/assets/products/SP006.jpg', 'Âm thanh & Tai nghe', 25, 'Chiếc', 5690000.00, 'Chip Apple H2, chống ồn chủ động gấp 2 lần, hộp sạc MagSafe chuẩn USB-C kháng nước mồ hôi IP54.', NOW(), NOW(), 1),
('SP007', 'Apple MacBook Air M2 13.6 inch 16GB 256GB', '/assets/products/SP007.jpg', 'Laptop & Màn hình', 15, 'Máy', 26490000.00, 'Thiết kế siêu mỏng nhẹ thời thượng, chip Apple M2 8-core CPU 8-core GPU, màn hình Liquid Retina sắc nét, pin 18 giờ.', NOW(), NOW(), 6),
('SP008', 'Màn hình chuyên nghiệp Dell UltraSharp U2723QE 4K', '/assets/products/SP008.jpg', 'Laptop & Màn hình', 12, 'Chiếc', 13900000.00, 'Kích thước 27 inch 4K IPS Black, độ tương phản 2000:1, chuẩn màu 98% DCI-P3, cổng USB-C Hub sạc 90W PD.', NOW(), NOW(), 6),
('SP009', 'Hub Baseus Metal Gleam 8 in 1 Type-C Multifunctional', '/assets/products/SP009.jpg', 'Phụ kiện & Cáp sạc', 60, 'Chiếc', 690000.00, 'Mở rộng cổng HDMI 4K@60Hz, 3x USB 3.0, khe thẻ SD/TF, cổng mạng LAN RJ45 Gigabit và sạc Type-C 100W PD.', NOW(), NOW(), 4),
('SP010', 'Điện thoại iPhone 15 Pro 128GB Titan Tự Nhiên', '/assets/products/SP010.jpg', 'Điện thoại & Tablet', 18, 'Máy', 24990000.00, 'Khung vỏ titan hàng không vũ trụ, chip A17 Pro mạnh mẽ bậc nhất, hệ thống 3 camera 48MP và nút Action Button.', NOW(), NOW(), 5),
('SP011', 'Điện thoại Samsung Galaxy S24 Ultra 256GB', '/assets/products/SP011.jpg', 'Điện thoại & Tablet', 14, 'Máy', 26990000.00, 'Tích hợp bút S-Pen, vi xử lý Snapdragon 8 Gen 3 for Galaxy, màn hình Dynamic AMOLED 2X 120Hz và Galaxy AI thông minh.', NOW(), NOW(), 5),
('SP012', 'Loa Bluetooth Marshall Emberton II Chống Nước', '/assets/products/SP012.jpg', 'Âm thanh & Tai nghe', 28, 'Chiếc', 3890000.00, 'Âm thanh đa hướng 360 độ True Stereophonic đặc trưng Marshall, chuẩn kháng nước bụi IP67, chơi nhạc hơn 30 giờ.', NOW(), NOW(), 1),
('SP013', 'Bàn phím công thái học Logitech Wave Keys', '/assets/products/SP013.jpg', 'Bàn phím & Chuột', 32, 'Chiếc', 1650000.00, 'Thiết kế lượn sóng uốn cong tự nhiên kèm đệm kê cổ tay 3 lớp êm ái, gõ phím cả ngày không mỏi tay.', NOW(), NOW(), 2),
('SP014', 'Thẻ nhớ SanDisk Extreme Pro 128GB MicroSDXC 200MB/s', '/assets/products/SP014.jpg', 'Lưu trữ dữ liệu', 90, 'Cái', 450000.00, 'Chuẩn tốc độ A2, V30, U3 tối ưu quay video 4K UHD mượt mà cho Flycam, GoPro, Nintendo Switch và smartphone.', NOW(), NOW(), 3),
('SP015', 'Cáp sạc C to C 100W Ugreen Bọc Dù Siêu Bền 1.5m', '/assets/products/SP015.jpg', 'Phụ kiện & Cáp sạc', 120, 'Sợi', 160000.00, 'Chip E-Marker thông minh kiểm soát dòng sạc, công suất tối đa 100W (20V/5A), bọc dù bện nylon chắc chắn.', NOW(), NOW(), 4),
('SP016', 'Đồng hồ thể thao Garmin Forerunner 265 GPS AMOLED', '/assets/products/SP016.jpg', 'Đồng hồ thông minh', 16, 'Chiếc', 11200000.00, 'Màn hình cảm ứng AMOLED rực rỡ, chỉ số huấn luyện chuyên sâu, GPS đa băng tần chính xác và đo nhịp tim thế hệ mới.', NOW(), NOW(), 7),
('SP017', 'Ổ cứng SSD M.2 PCIe Gen 4 Kingston KC3000 1TB', '/assets/products/SP017.jpg', 'Lưu trữ dữ liệu', 40, 'Chiếc', 2290000.00, 'Tốc độ đọc ghi cực đỉnh 7000MB/s, tản nhiệt nhôm graphene mỏng nhẹ, tối ưu cho PC gaming cao cấp và máy trạm đồ họa.', NOW(), NOW(), 3),
('SP018', 'Đồng hồ thông minh Apple Watch Series 9 GPS 41mm', '/assets/products/SP018.jpg', 'Đồng hồ thông minh', 22, 'Chiếc', 9490000.00, 'Chip S9 SiP tiên tiến, thao tác Chạm hai lần (Double tap) độc đáo, màn hình sáng 2000 nits xem rõ dưới trời nắng gắt.', NOW(), NOW(), 7);

-- 3. Thêm tài khoản người dùng (Users)
-- Mật khẩu:
-- admin@techstore.local / admin123
-- khachhang1@gmail.com / 123456
-- khachhang2@gmail.com / 123456
-- lequang@gmail.com / 123456
INSERT INTO users (user_id, full_name, email, password_hash, role, phone, address) VALUES
(1, 'Quản Trị Viên TechStore', 'admin@techstore.local', '$2a$10$J7aIlgHZz6fuI1.9hFM8e.xE4ja9US0/yuzeCzPptP7LcactdceMy', 'admin', '0901234567', 'Tòa nhà TechStore, Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội'),
(2, 'Nguyễn Văn An', 'khachhang1@gmail.com', '$2a$10$TOwskxzstEsGjw7FU0Vj8OzUt8yohp6r4IEkPtzk8arpYfSyPSDb.', 'customer', '0912345678', 'Số 12 Ngõ 45 Cầu Giấy, Phường Quan Hoa, Cầu Giấy, Hà Nội'),
(3, 'Trần Thị Bình', 'khachhang2@gmail.com', '$2a$10$TOwskxzstEsGjw7FU0Vj8OzUt8yohp6r4IEkPtzk8arpYfSyPSDb.', 'customer', '0987654321', '456 Đường Lê Duẩn, Phường Chính Gián, Quận Thanh Khê, Đà Nẵng'),
(4, 'Lê Văn Quang', 'lequang@gmail.com', '$2a$10$TOwskxzstEsGjw7FU0Vj8OzUt8yohp6r4IEkPtzk8arpYfSyPSDb.', 'customer', '0933112233', '789 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh');

SELECT setval('users_user_id_seq', (SELECT MAX(user_id) FROM users));

-- 4. Thêm giỏ hàng (Carts)
INSERT INTO carts (cart_id, user_id, updated_at) VALUES
(1, 2, NOW()),
(2, 3, NOW()),
(3, 4, NOW());

SELECT setval('carts_cart_id_seq', (SELECT MAX(cart_id) FROM carts));

-- 5. Thêm chi tiết giỏ hàng (Cart Items)
INSERT INTO cart_items (cart_item_id, cart_id, "ProductID", quantity) VALUES
(1, 1, 'SP002', 1),
(2, 1, 'SP005', 2),
(3, 2, 'SP003', 1),
(4, 2, 'SP009', 1),
(5, 3, 'SP001', 1);

SELECT setval('cart_items_cart_item_id_seq', (SELECT MAX(cart_item_id) FROM cart_items));

-- 6. Thêm đơn hàng mẫu (Orders)
INSERT INTO orders (order_id, user_id, customer_name, phone, address, note, total_amount, status, created_at, updated_at) VALUES
(1, 2, 'Nguyễn Văn An', '0912345678', 'Số 12 Ngõ 45 Cầu Giấy, Cầu Giấy, Hà Nội', 'Giao hàng giờ hành chính giúp mình', 10480000.00, 'completed', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days'),
(2, 2, 'Nguyễn Văn An', '0912345678', 'Số 12 Ngõ 45 Cầu Giấy, Cầu Giấy, Hà Nội', 'Gọi điện trước 15 phút khi đến', 3300000.00, 'shipping', NOW() - INTERVAL '1 day', NOW()),
(3, 3, 'Trần Thị Bình', '0987654321', '456 Lê Duẩn, Thanh Khê, Đà Nẵng', 'Đóng gói bọc xốp chống sốc cẩn thận', 2850000.00, 'confirmed', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '2 hours'),
(4, 4, 'Lê Văn Quang', '0933112233', '789 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 'Giao hỏa tốc trong ngày', 26490000.00, 'pending', NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '30 minutes'),
(5, 3, 'Trần Thị Bình', '0987654321', '456 Lê Duẩn, Thanh Khê, Đà Nẵng', 'Đổi ý sang màu khác nên xin hủy đơn', 5690000.00, 'cancelled', NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days');

SELECT setval('orders_order_id_seq', (SELECT MAX(order_id) FROM orders));

-- 7. Thêm chi tiết đơn hàng (Order Items)
INSERT INTO order_items (order_item_id, order_id, "ProductID", product_name, unit_price, quantity, line_total) VALUES
(1, 1, 'SP001', 'Tai nghe Sony WH-1000XM5 Chống Ồn', 7990000.00, 1, 7990000.00),
(2, 1, 'SP003', 'Chuột Logitech MX Master 3S Ergonomic', 2490000.00, 1, 2490000.00),
(3, 2, 'SP002', 'Bàn phím cơ Keychron K2 Pro QMK Không Dây', 2150000.00, 1, 2150000.00),
(4, 2, 'SP005', 'Củ sạc nhanh Anker 735 GaNPrime 65W 3 Cổng', 1150000.00, 1, 1150000.00),
(5, 3, 'SP004', 'Ổ cứng di động SSD Samsung T7 Shield 1TB', 2850000.00, 1, 2850000.00),
(6, 4, 'SP007', 'Apple MacBook Air M2 13.6 inch 16GB 256GB', 26490000.00, 1, 26490000.00),
(7, 5, 'SP006', 'Tai nghe Apple AirPods Pro 2 Type-C', 5690000.00, 1, 5690000.00);

SELECT setval('order_items_order_item_id_seq', (SELECT MAX(order_item_id) FROM order_items));

-- 8. Thêm tin nhắn liên hệ mẫu (Contacts)
INSERT INTO contacts (contact_id, full_name, email, phone, subject, message, status, created_at) VALUES
(1, 'Nguyễn Văn An', 'khachhang1@gmail.com', '0912345678', 'Hỏi về bảo hành tai nghe Sony WH-1000XM5', 'Shop cho mình hỏi tai nghe Sony WH-1000XM5 được bảo hành chính hãng bao lâu và có hỗ trợ 1 đổi 1 không?', 'replied', NOW() - INTERVAL '2 days'),
(2, 'Phạm Minh Tuấn', 'tuanpm@gmail.com', '0977665544', 'Tư vấn combo bàn phím + chuột lập trình', 'Mình đang cần tìm combo bàn phím cơ và chuột công thái học ngân sách khoảng 4-5 triệu, shop tư vấn giúp nhé.', 'new', NOW() - INTERVAL '3 hours');

SELECT setval('contacts_contact_id_seq', (SELECT MAX(contact_id) FROM contacts));
