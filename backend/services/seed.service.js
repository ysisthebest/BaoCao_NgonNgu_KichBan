const db = require("../models");

const DEFAULT_PASS_HASH = "$2a$10$TOwskxzstEsGjw7FU0Vj8OzUt8yohp6r4IEkPtzk8arpYfSyPSDb."; // 123456

const categorySamples = [
    { name: "Âm thanh & Tai nghe", description: "Tai nghe bluetooth chống ồn, loa di động, micro thu âm chính hãng" },
    { name: "Bàn phím & Chuột", description: "Bàn phím cơ công thái học, chuột gaming, switch và lót chuột" },
    { name: "Lưu trữ dữ liệu", description: "Ổ cứng SSD di động, thẻ nhớ micro SD, USB tốc độ cao" },
    { name: "Phụ kiện & Cáp sạc", description: "Củ sạc nhanh GaN, cáp sạc bọc dù, hub mở rộng đa cổng, pin dự phòng" },
    { name: "Điện thoại & Tablet", description: "Smartphone, máy tính bảng phục vụ công việc và giải trí" },
    { name: "Laptop & Màn hình", description: "Máy tính xách tay văn phòng, laptop gaming, màn hình chuyên nghiệp" },
    { name: "Đồng hồ thông minh", description: "Smartwatch đo nhịp tim, oxy trong máu và hỗ trợ tập luyện thể thao" },
    { name: "Webcam & Streaming", description: "Webcam 4K, micro podcast, đèn livestream cho họp trực tuyến và sáng tạo nội dung" },
    { name: "Thiết bị mạng Wi-Fi", description: "Router Wi-Fi 6/6E, hệ thống Mesh Wi-Fi phủ sóng toàn diện, bộ thu sóng USB" },
    { name: "Balo & Giá đỡ Ergonomic", description: "Giá đỡ laptop nhôm, tay nâng màn hình chuẩn VESA, balo chống sốc kháng nước" }
];

const productSamples = [
    {
        ProductID: "SP001",
        ProductName: "Tai nghe Sony WH-1000XM5 Chống Ồn",
        PathImage: "/assets/products/SP001.jpg",
        ProductType: "Âm thanh & Tai nghe",
        Quantity: 35,
        Unit: "Chiếc",
        Price: 7990000,
        Description: "Tai nghe không dây over-ear đỉnh cao, công nghệ chống ồn kép ANC, pin 30 giờ, micro đàm thoại rõ nét.",
        categoryName: "Âm thanh & Tai nghe"
    },
    {
        ProductID: "SP002",
        ProductName: "Bàn phím cơ Keychron K2 Pro QMK Không Dây",
        PathImage: "/assets/products/SP002.jpg",
        ProductType: "Bàn phím & Chuột",
        Quantity: 45,
        Unit: "Chiếc",
        Price: 2150000,
        Description: "Bàn phím layout 75%, hot-swap switch Red/Brown, kết nối Bluetooth 5.1 và Type-C, khung nhôm đầm tay.",
        categoryName: "Bàn phím & Chuột"
    },
    {
        ProductID: "SP003",
        ProductName: "Chuột Logitech MX Master 3S Ergonomic",
        PathImage: "/assets/products/SP003.jpg",
        ProductType: "Bàn phím & Chuột",
        Quantity: 50,
        Unit: "Chiếc",
        Price: 2490000,
        Description: "Chuột công thái học cao cấp cho dân lập trình và đồ họa, cuộn từ tính MagSpeed, cảm biến 8000 DPI trên mọi bề mặt.",
        categoryName: "Bàn phím & Chuột"
    },
    {
        ProductID: "SP004",
        ProductName: "Ổ cứng di động SSD Samsung T7 Shield 1TB",
        PathImage: "/assets/products/SP004.jpg",
        ProductType: "Lưu trữ dữ liệu",
        Quantity: 30,
        Unit: "Chiếc",
        Price: 2850000,
        Description: "Tốc độ đọc/ghi lên tới 1050MB/s qua cổng USB 3.2 Gen 2, vỏ cao su kháng nước bụi chuẩn IP65, chống sốc rơi 3m.",
        categoryName: "Lưu trữ dữ liệu"
    },
    {
        ProductID: "SP005",
        ProductName: "Củ sạc nhanh Anker 735 GaNPrime 65W 3 Cổng",
        PathImage: "/assets/products/SP005.jpg",
        ProductType: "Phụ kiện & Cáp sạc",
        Quantity: 80,
        Unit: "Cái",
        Price: 1150000,
        Description: "Công nghệ GaNPrime độc quyền, 2 cổng USB-C và 1 cổng USB-A, hỗ trợ sạc nhanh đồng thời Laptop, iPhone và iPad.",
        categoryName: "Phụ kiện & Cáp sạc"
    },
    {
        ProductID: "SP006",
        ProductName: "Tai nghe Apple AirPods Pro 2 Type-C",
        PathImage: "/assets/products/SP006.jpg",
        ProductType: "Âm thanh & Tai nghe",
        Quantity: 25,
        Unit: "Chiếc",
        Price: 5690000,
        Description: "Chip Apple H2, chống ồn chủ động gấp 2 lần, hộp sạc MagSafe chuẩn USB-C kháng nước mồ hôi IP54.",
        categoryName: "Âm thanh & Tai nghe"
    },
    {
        ProductID: "SP007",
        ProductName: "Apple MacBook Air M2 13.6 inch 16GB 256GB",
        PathImage: "/assets/products/SP007.jpg",
        ProductType: "Laptop & Màn hình",
        Quantity: 11,
        Unit: "Máy",
        Price: 26490000,
        Description: "Thiết kế siêu mỏng nhẹ thời thượng, chip Apple M2 8-core CPU 8-core GPU, màn hình Liquid Retina sắc nét, pin 18 giờ.",
        categoryName: "Laptop & Màn hình"
    },
    {
        ProductID: "SP008",
        ProductName: "Màn hình chuyên nghiệp Dell UltraSharp U2723QE 4K",
        PathImage: "/assets/products/SP008.jpg",
        ProductType: "Laptop & Màn hình",
        Quantity: 8,
        Unit: "Chiếc",
        Price: 13900000,
        Description: "Kích thước 27 inch 4K IPS Black, độ tương phản 2000:1, chuẩn màu 98% DCI-P3, cổng USB-C Hub sạc 90W PD.",
        categoryName: "Laptop & Màn hình"
    },
    {
        ProductID: "SP009",
        ProductName: "Hub Baseus Metal Gleam 8 in 1 Type-C Multifunctional",
        PathImage: "/assets/products/SP009.jpg",
        ProductType: "Phụ kiện & Cáp sạc",
        Quantity: 60,
        Unit: "Chiếc",
        Price: 690000,
        Description: "Mở rộng cổng HDMI 4K@60Hz, 3x USB 3.0, khe thẻ SD/TF, cổng mạng LAN RJ45 Gigabit và sạc Type-C 100W PD.",
        categoryName: "Phụ kiện & Cáp sạc"
    },
    {
        ProductID: "SP010",
        ProductName: "Điện thoại iPhone 15 Pro 128GB Titan Tự Nhiên",
        PathImage: "/assets/products/SP010.jpg",
        ProductType: "Điện thoại & Tablet",
        Quantity: 18,
        Unit: "Máy",
        Price: 24990000,
        Description: "Khung vỏ titan hàng không vũ trụ, chip A17 Pro mạnh mẽ bậc nhất, hệ thống 3 camera 48MP và nút Action Button.",
        categoryName: "Điện thoại & Tablet"
    },
    {
        ProductID: "SP011",
        ProductName: "Điện thoại Samsung Galaxy S24 Ultra 256GB",
        PathImage: "/assets/products/SP011.jpg",
        ProductType: "Điện thoại & Tablet",
        Quantity: 9,
        Unit: "Máy",
        Price: 26990000,
        Description: "Tích hợp bút S-Pen, vi xử lý Snapdragon 8 Gen 3 for Galaxy, màn hình Dynamic AMOLED 2X 120Hz và Galaxy AI thông minh.",
        categoryName: "Điện thoại & Tablet"
    },
    {
        ProductID: "SP012",
        ProductName: "Loa Bluetooth Marshall Emberton II Chống Nước",
        PathImage: "/assets/products/SP012.jpg",
        ProductType: "Âm thanh & Tai nghe",
        Quantity: 28,
        Unit: "Chiếc",
        Price: 3890000,
        Description: "Âm thanh đa hướng 360 độ True Stereophonic đặc trưng Marshall, chuẩn kháng nước bụi IP67, chơi nhạc hơn 30 giờ.",
        categoryName: "Âm thanh & Tai nghe"
    },
    {
        ProductID: "SP013",
        ProductName: "Bàn phím công thái học Logitech Wave Keys",
        PathImage: "/assets/products/SP013.jpg",
        ProductType: "Bàn phím & Chuột",
        Quantity: 32,
        Unit: "Chiếc",
        Price: 1650000,
        Description: "Thiết kế lượn sóng uốn cong tự nhiên kèm đệm kê cổ tay 3 lớp êm ái, gõ phím cả ngày không mỏi tay.",
        categoryName: "Bàn phím & Chuột"
    },
    {
        ProductID: "SP014",
        ProductName: "Thẻ nhớ SanDisk Extreme Pro 128GB MicroSDXC 200MB/s",
        PathImage: "/assets/products/SP014.jpg",
        ProductType: "Lưu trữ dữ liệu",
        Quantity: 90,
        Unit: "Cái",
        Price: 450000,
        Description: "Chuẩn tốc độ A2, V30, U3 tối ưu quay video 4K UHD mượt mà cho Flycam, GoPro, Nintendo Switch và smartphone.",
        categoryName: "Lưu trữ dữ liệu"
    },
    {
        ProductID: "SP015",
        ProductName: "Cáp sạc C to C 100W Ugreen Bọc Dù Siêu Bền 1.5m",
        PathImage: "/assets/products/SP015.jpg",
        ProductType: "Phụ kiện & Cáp sạc",
        Quantity: 120,
        Unit: "Sợi",
        Price: 160000,
        Description: "Chip E-Marker thông minh kiểm soát dòng sạc, công suất tối đa 100W (20V/5A), bọc dù bện nylon chắc chắn.",
        categoryName: "Phụ kiện & Cáp sạc"
    },
    {
        ProductID: "SP016",
        ProductName: "Đồng hồ thể thao Garmin Forerunner 265 GPS AMOLED",
        PathImage: "/assets/products/SP016.jpg",
        ProductType: "Đồng hồ thông minh",
        Quantity: 6,
        Unit: "Chiếc",
        Price: 11200000,
        Description: "Màn hình cảm ứng AMOLED rực rỡ, chỉ số huấn luyện chuyên sâu, GPS đa băng tần chính xác và đo nhịp tim thế hệ mới.",
        categoryName: "Đồng hồ thông minh"
    },
    {
        ProductID: "SP017",
        ProductName: "Ổ cứng SSD M.2 PCIe Gen 4 Kingston KC3000 1TB",
        PathImage: "/assets/products/SP017.jpg",
        ProductType: "Lưu trữ dữ liệu",
        Quantity: 40,
        Unit: "Chiếc",
        Price: 2290000,
        Description: "Tốc độ đọc ghi cực đỉnh 7000MB/s, tản nhiệt nhôm graphene mỏng nhẹ, tối ưu cho PC gaming cao cấp và máy trạm đồ họa.",
        categoryName: "Lưu trữ dữ liệu"
    },
    {
        ProductID: "SP018",
        ProductName: "Đồng hồ thông minh Apple Watch Series 9 GPS 41mm",
        PathImage: "/assets/products/SP018.jpg",
        ProductType: "Đồng hồ thông minh",
        Quantity: 22,
        Unit: "Chiếc",
        Price: 9490000,
        Description: "Chip S9 SiP tiên tiến, thao tác Chạm hai lần (Double tap) độc đáo, màn hình sáng 2000 nits xem rõ dưới trời nắng gắt.",
        categoryName: "Đồng hồ thông minh"
    },
    // === 18 SẢN PHẨM MỚI ĐA DẠNG HƠN ===
    {
        ProductID: "SP019",
        ProductName: "Laptop ASUS ROG Zephyrus G14 OLED Ryzen 9 RTX 4060",
        PathImage: "/assets/products/SP019.jpg",
        ProductType: "Laptop & Màn hình",
        Quantity: 5,
        Unit: "Máy",
        Price: 41990000,
        Description: "Laptop gaming kiêm đồ họa 14 inch 3K 120Hz Nebula OLED, vỏ nhôm CNC nguyên khối siêu nhẹ 1.5kg, RAM 32GB, SSD 1TB.",
        categoryName: "Laptop & Màn hình"
    },
    {
        ProductID: "SP020",
        ProductName: "Máy tính bảng iPad Air M2 11 inch Wi-Fi 128GB",
        PathImage: "/assets/products/SP020.jpg",
        ProductType: "Điện thoại & Tablet",
        Quantity: 19,
        Unit: "Máy",
        Price: 16490000,
        Description: "Chip Apple M2 hiệu năng vượt trội cho ghi chú học tập, vẽ thiết kế với Apple Pencil Pro và làm việc đa nhiệm Stage Manager.",
        categoryName: "Điện thoại & Tablet"
    },
    {
        ProductID: "SP021",
        ProductName: "Chuột Gaming không dây Logitech G Pro X Superlight 2",
        PathImage: "/assets/products/SP021.jpg",
        ProductType: "Bàn phím & Chuột",
        Quantity: 27,
        Unit: "Chiếc",
        Price: 3390000,
        Description: "Trọng lượng siêu nhẹ 60g, cảm biến HERO 2 32.000 DPI, switch quang cơ Lightforce và tần số phản hồi 2000Hz chuẩn eSports.",
        categoryName: "Bàn phím & Chuột"
    },
    {
        ProductID: "SP022",
        ProductName: "Bàn phím cơ không dây Akko 3098B Multi-modes RGB",
        PathImage: "/assets/products/SP022.jpg",
        ProductType: "Bàn phím & Chuột",
        Quantity: 38,
        Unit: "Chiếc",
        Price: 1890000,
        Description: "Layout 98 phím có cụm phím số tiện nhập liệu, keycap PBT Double-Shot, lót tiêu âm Foam êm ái, 3 chế độ kết nối.",
        categoryName: "Bàn phím & Chuột"
    },
    {
        ProductID: "SP023",
        ProductName: "Pin sạc dự phòng Anker Prime 20.000mAh 200W Kèm Đế",
        PathImage: "/assets/products/SP023.jpg",
        ProductType: "Phụ kiện & Cáp sạc",
        Quantity: 21,
        Unit: "Bộ",
        Price: 2790000,
        Description: "Sạc nhanh cho 2 chiếc MacBook cùng lúc tổng công suất 200W, màn hình LCD thông minh hiển thị thời gian và dòng điện thực.",
        categoryName: "Phụ kiện & Cáp sạc"
    },
    {
        ProductID: "SP024",
        ProductName: "Webcam Logitech Brio 4K Ultra HD HDR Chuyên Nghiệp",
        PathImage: "/assets/products/SP024.jpg",
        ProductType: "Webcam & Streaming",
        Quantity: 14,
        Unit: "Chiếc",
        Price: 4190000,
        Description: "Độ phân giải 4K Ultra HD sắc nét, công nghệ RightLight 3 tự cân bằng sáng ngược, hỗ trợ mở khóa khuôn mặt Windows Hello.",
        categoryName: "Webcam & Streaming"
    },
    {
        ProductID: "SP025",
        ProductName: "Micro thu âm Podcast Shure MV7+ USB-C & XLR",
        PathImage: "/assets/products/SP025.jpg",
        ProductType: "Webcam & Streaming",
        Quantity: 7,
        Unit: "Chiếc",
        Price: 6990000,
        Description: "Micro dynamic chuẩn phòng thu podcast và streamer, khử tiếng ồn phòng tự động Denoiser, dải cảm ứng LED chạm tắt tiếng.",
        categoryName: "Webcam & Streaming"
    },
    {
        ProductID: "SP026",
        ProductName: "Router Gaming ASUS TUF-AX4200 Chuẩn Wi-Fi 6",
        PathImage: "/assets/products/SP026.jpg",
        ProductType: "Thiết bị mạng Wi-Fi",
        Quantity: 24,
        Unit: "Bộ",
        Price: 2950000,
        Description: "Băng thông kép 4200Mbps, cổng WAN 2.5G siêu tốc, hỗ trợ AiMesh phủ sóng xuyên tường cho căn hộ nhiều tầng và văn phòng.",
        categoryName: "Thiết bị mạng Wi-Fi"
    },
    {
        ProductID: "SP027",
        ProductName: "Hệ thống Wi-Fi Mesh TP-Link Deco X50 AX3000 (Pack 2)",
        PathImage: "/assets/products/SP027.jpg",
        ProductType: "Thiết bị mạng Wi-Fi",
        Quantity: 17,
        Unit: "Bộ",
        Price: 3490000,
        Description: "Phủ sóng mượt mà lên đến 420m2, tự động chuyển vùng liền mạch 1 tên Wi-Fi duy nhất, chịu tải cùng lúc hơn 150 thiết bị.",
        categoryName: "Thiết bị mạng Wi-Fi"
    },
    {
        ProductID: "SP028",
        ProductName: "Tay nâng màn hình Ergonomic North Bayou NB-F80",
        PathImage: "/assets/products/SP028.jpg",
        ProductType: "Balo & Giá đỡ Ergonomic",
        Quantity: 65,
        Unit: "Chiếc",
        Price: 550000,
        Description: "Piston khí nén nâng hạ nhẹ nhàng cho màn hình 17–30 inch tải trọng 9kg, xoay 360 độ chống mỏi vai gáy cho dân văn phòng.",
        categoryName: "Balo & Giá đỡ Ergonomic"
    },
    {
        ProductID: "SP029",
        ProductName: "Giá đỡ Laptop Nhôm Nguyên Khối HyperWork L01",
        PathImage: "/assets/products/SP029.jpg",
        ProductType: "Balo & Giá đỡ Ergonomic",
        Quantity: 48,
        Unit: "Chiếc",
        Price: 490000,
        Description: "Hợp kim nhôm dày 4mm thoáng khí tản nhiệt tối đa, gấp gọn bỏ túi xách, chịu tải tới 10kg cho MacBook và Laptop Gaming.",
        categoryName: "Balo & Giá đỡ Ergonomic"
    },
    {
        ProductID: "SP030",
        ProductName: "Balo Laptop Chống Nước Tomtoc TechPack 16 inch",
        PathImage: "/assets/products/SP030.jpg",
        ProductType: "Balo & Giá đỡ Ergonomic",
        Quantity: 19,
        Unit: "Chiếc",
        Price: 1990000,
        Description: "Vải Cordura siêu bền kháng nước, đệm góc Armor bảo vệ laptop đạt chuẩn quân đội, khóa kéo YKK Nhật Bản chống thấm.",
        categoryName: "Balo & Giá đỡ Ergonomic"
    },
    {
        ProductID: "SP031",
        ProductName: "Tai nghe Gaming Không Dây HyperX Cloud III Wireless",
        PathImage: "/assets/products/SP031.jpg",
        ProductType: "Âm thanh & Tai nghe",
        Quantity: 13,
        Unit: "Chiếc",
        Price: 3690000,
        Description: "Thời lượng pin kỷ lục 120 giờ liên tục, màng loa 53mm tinh chỉnh góc nghiêng, đệm tai Memory Foam siêu êm đeo cả ngày.",
        categoryName: "Âm thanh & Tai nghe"
    },
    {
        ProductID: "SP032",
        ProductName: "Màn hình LG UltraGear 27GP850-B 27 inch 2K Nano IPS 180Hz",
        PathImage: "/assets/products/SP032.jpg",
        ProductType: "Laptop & Màn hình",
        Quantity: 4,
        Unit: "Chiếc",
        Price: 7890000,
        Description: "Tấm nền Nano IPS 1ms GTG siêu mượt, tần số quét 180Hz, tương thích NVIDIA G-SYNC và AMD FreeSync Premium.",
        categoryName: "Laptop & Màn hình"
    },
    {
        ProductID: "SP033",
        ProductName: "Laptop Lenovo ThinkPad X1 Carbon Gen 11 Core i7 16GB",
        PathImage: "/assets/products/SP033.jpg",
        ProductType: "Laptop & Màn hình",
        Quantity: 0,
        Unit: "Máy",
        Price: 36900000,
        Description: "Biểu tượng laptop doanh nhân sợi carbon siêu nhẹ 1.12kg, bàn phím trứ danh ThinkPad, đạt độ bền chuẩn quân đội MIL-STD-810H.",
        categoryName: "Laptop & Màn hình"
    },
    {
        ProductID: "SP034",
        ProductName: "Ổ cứng di động SanDisk Extreme Portable SSD 2TB",
        PathImage: "/assets/products/SP034.jpg",
        ProductType: "Lưu trữ dữ liệu",
        Quantity: 23,
        Unit: "Chiếc",
        Price: 4390000,
        Description: "Dung lượng lớn 2TB lưu trữ footage 4K RAW, tốc độ NVMe 1050MB/s, móc treo balo tiện lợi cho nhiếp ảnh gia và editor.",
        categoryName: "Lưu trữ dữ liệu"
    },
    {
        ProductID: "SP035",
        ProductName: "Đèn kẹp màn hình bảo vệ mắt Xiaomi Mi Computer Light Bar",
        PathImage: "/assets/products/SP035.jpg",
        ProductType: "Webcam & Streaming",
        Quantity: 42,
        Unit: "Bộ",
        Price: 890000,
        Description: "Ánh sáng bất đối xứng không gây chói màn hình, chỉ số hoàn màu Ra95, đi kèm núm xoay không dây chỉnh độ sáng và nhiệt màu.",
        categoryName: "Webcam & Streaming"
    },
    {
        ProductID: "SP036",
        ProductName: "Đồng hồ thông minh Huawei Watch GT 4 46mm Dây Da",
        PathImage: "/assets/products/SP036.jpg",
        ProductType: "Đồng hồ thông minh",
        Quantity: 29,
        Unit: "Chiếc",
        Price: 4990000,
        Description: "Thiết kế mặt bát giác cổ điển sang trọng, thời lượng pin lên đến 14 ngày, theo dõi giấc ngủ TruSleep và hơn 100 chế độ tập.",
        categoryName: "Đồng hồ thông minh"
    }
];

const userSamples = [
    {
        full_name: "Nguyễn Văn An",
        email: "khachhang1@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0912345678",
        address: "Số 12 Ngõ 45 Cầu Giấy, Phường Quan Hoa, Cầu Giấy, Hà Nội"
    },
    {
        full_name: "Trần Thị Bình",
        email: "khachhang2@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0987654321",
        address: "456 Đường Lê Duẩn, Phường Chính Gián, Quận Thanh Khê, Đà Nẵng"
    },
    {
        full_name: "Lê Văn Quang",
        email: "lequang@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0933112233",
        address: "789 Đường Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh"
    },
    {
        full_name: "Phạm Minh Đức",
        email: "minhduc.dev@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0904556677",
        address: "Tòa Keangnam Landmark, Phạm Hùng, Nam Từ Liêm, Hà Nội"
    },
    {
        full_name: "Hoàng Thu Hà",
        email: "thuha.design@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0978123987",
        address: "Số 88 Nguyễn Văn Linh, Quận Hải Châu, Đà Nẵng"
    },
    {
        full_name: "Vũ Quốc Bảo",
        email: "quocbao.it@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0945667788",
        address: "Khu đô thị Sala, Phường An Lợi Đông, TP. Thủ Đức, TP. Hồ Chí Minh"
    },
    {
        full_name: "Đặng Ngọc Mai",
        email: "ngocmai99@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0962334455",
        address: "Số 24 Lạch Tray, Quận Ngô Quyền, Hải Phòng"
    },
    {
        full_name: "Bùi Thanh Tùng",
        email: "thanhtung.ct@gmail.com",
        password_hash: DEFAULT_PASS_HASH,
        role: "customer",
        phone: "0919887766",
        address: "Số 102 Đường 30/4, Quận Ninh Kiều, Cần Thơ"
    }
];

const couponSamples = [
    {
        code: "TECH50K",
        description: "Giảm ngay 50.000đ cho đơn phụ kiện từ 500.000đ",
        discount_type: "fixed",
        discount_value: 50000,
        min_order_amount: 500000,
        max_discount: null,
        usage_limit: 100,
        used_count: 14,
        is_active: true,
        expires_at: new Date(Date.now() + 90 * 86400000)
    },
    {
        code: "SINHVIEN10",
        description: "Ưu đãi học tập giảm 10% (tối đa 300.000đ) cho đơn từ 1.500.000đ",
        discount_type: "percent",
        discount_value: 10,
        min_order_amount: 1500000,
        max_discount: 300000,
        usage_limit: 80,
        used_count: 23,
        is_active: true,
        expires_at: new Date(Date.now() + 60 * 86400000)
    },
    {
        code: "SETUP200K",
        description: "Giảm 200.000đ khi nâng cấp góc làm việc đơn từ 3.000.000đ",
        discount_type: "fixed",
        discount_value: 200000,
        min_order_amount: 3000000,
        max_discount: null,
        usage_limit: 50,
        used_count: 9,
        is_active: true,
        expires_at: new Date(Date.now() + 45 * 86400000)
    },
    {
        code: "VIP500K",
        description: "Đặc quyền giảm 500.000đ cho đơn Laptop/Điện thoại từ 15.000.000đ",
        discount_type: "fixed",
        discount_value: 500000,
        min_order_amount: 15000000,
        max_discount: null,
        usage_limit: 30,
        used_count: 6,
        is_active: true,
        expires_at: new Date(Date.now() + 60 * 86400000)
    },
    {
        code: "FLASH15",
        description: "Flash Sale giảm 15% (tối đa 400.000đ) cho đơn từ 2.000.000đ",
        discount_type: "percent",
        discount_value: 15,
        min_order_amount: 2000000,
        max_discount: 400000,
        usage_limit: 40,
        used_count: 18,
        is_active: true,
        expires_at: new Date(Date.now() + 30 * 86400000)
    }
];

const contactSamples = [
    {
        full_name: "Nguyễn Văn An",
        email: "khachhang1@gmail.com",
        phone: "0912345678",
        subject: "Hỏi về bảo hành tai nghe Sony WH-1000XM5",
        message: "Shop cho mình hỏi tai nghe Sony WH-1000XM5 được bảo hành chính hãng Sony Việt Nam bao lâu và có hỗ trợ 1 đổi 1 trong tháng đầu không?",
        status: "replied",
        daysAgo: 5
    },
    {
        full_name: "Phạm Minh Đức",
        email: "minhduc.dev@gmail.com",
        phone: "0904556677",
        subject: "Tư vấn combo bàn phím cơ + chuột công thái học cho lập trình viên",
        message: "Mình ngồi code 8-10 tiếng/ngày, ngân sách tầm 4.5 triệu thì nên lấy Keychron K2 Pro đi kèm MX Master 3S hay Logitech Wave Keys ạ?",
        status: "new",
        daysAgo: 0.2
    },
    {
        full_name: "Hoàng Thu Hà",
        email: "thuha.design@gmail.com",
        phone: "0978123987",
        subject: "Xuất hóa đơn VAT cho màn hình Dell UltraSharp U2723QE",
        message: "Công ty mình muốn đặt 3 màn hình Dell U2723QE về Đà Nẵng, bên shop có xuất hóa đơn đỏ VAT đầy đủ trong ngày nhận hàng không?",
        status: "new",
        daysAgo: 0.6
    },
    {
        full_name: "Vũ Quốc Bảo",
        email: "quocbao.it@gmail.com",
        phone: "0945667788",
        subject: "Kiểm tra tương thích SSD Kingston KC3000 cho Laptop Gaming",
        message: "Mình đang dùng ASUS ROG Zephyrus muốn nâng thêm 1 khe SSD M.2 Gen 4 Kingston KC3000 1TB thì bên shop có hướng dẫn lắp không ạ?",
        status: "replied",
        daysAgo: 3
    },
    {
        full_name: "Đặng Ngọc Mai",
        email: "ngocmai99@gmail.com",
        phone: "0962334455",
        subject: "Khi nào ThinkPad X1 Carbon Gen 11 về thêm hàng?",
        message: "Mình thấy mã SP033 ThinkPad X1 Carbon đang tạm hết hàng, shop dự kiến tuần tới có đợt hàng mới về không để mình đặt cọc trước?",
        status: "new",
        daysAgo: 1.1
    },
    {
        full_name: "Bùi Thanh Tùng",
        email: "thanhtung.ct@gmail.com",
        phone: "0919887766",
        subject: "Hỗ trợ cài đặt Mesh Wi-Fi TP-Link Deco X50",
        message: "Mình nhận được bộ Deco X50 hôm qua, đóng gói rất kỹ. Cho mình xin video hướng dẫn nối Mesh không dây giữa 2 cục với nhé!",
        status: "replied",
        daysAgo: 2
    }
];

const reviewSamples = [
    { ProductID: "SP001", reviewer_name: "Nguyễn Văn An", rating: 5, comment: "Chống ồn thực sự đỉnh cao, đeo ngồi quán cà phê bật ANC là tách biệt hoàn toàn. Pin trâu cả tuần mới phải sạc.", daysAgo: 4 },
    { ProductID: "SP001", reviewer_name: "Hoàng Thu Hà", rating: 5, comment: "Âm bass ấm, đeo nhẹ đầu hơn đời XM4 rất nhiều, gọi họp Google Meet tiếng cực trong.", daysAgo: 9 },
    { ProductID: "SP002", reviewer_name: "Phạm Minh Đức", rating: 5, comment: "Gõ đầm tay, kết nối chuyển đổi nhanh giữa MacBook và PC Windows bằng tổ hợp phím siêu tiện.", daysAgo: 6 },
    { ProductID: "SP002", reviewer_name: "Vũ Quốc Bảo", rating: 4, comment: "Build chắc chắn, keycap PBT nhám mịn không bám vân tay, hỗ trợ QMK/VIA map phím rất sướng.", daysAgo: 11 },
    { ProductID: "SP003", reviewer_name: "Phạm Minh Đức", rating: 5, comment: "Con lăn vô cực MagSpeed cuộn ngàn dòng code êm ru, click silent yên tĩnh tuyệt đối khi làm đêm.", daysAgo: 5 },
    { ProductID: "SP003", reviewer_name: "Lê Văn Quang", rating: 5, comment: "Chuột công thái học đáng tiền nhất từng mua, cầm hết hẳn đau cổ tay.", daysAgo: 12 },
    { ProductID: "SP004", reviewer_name: "Hoàng Thu Hà", rating: 5, comment: "Chép file thiết kế Photoshop & Premiere 50GB chỉ mất chưa đầy 1 phút, vỏ cao su cầm cực yên tâm.", daysAgo: 7 },
    { ProductID: "SP005", reviewer_name: "Trần Thị Bình", rating: 5, comment: "Nhỏ gọn bằng nửa củ sạc zin laptop mà cân cả MacBook Air lẫn điện thoại cùng lúc không bị nóng.", daysAgo: 3 },
    { ProductID: "SP006", reviewer_name: "Đặng Ngọc Mai", rating: 5, comment: "Bản cổng Type-C quá tiện, xuyên âm tự nhiên như không đeo tai nghe.", daysAgo: 8 },
    { ProductID: "SP007", reviewer_name: "Lê Văn Quang", rating: 5, comment: "Bản RAM 16GB chạy đa nhiệm cực mượt, mang đi làm cả ngày không cần đem theo cục sạc.", daysAgo: 2 },
    { ProductID: "SP008", reviewer_name: "Hoàng Thu Hà", rating: 5, comment: "Màn 4K IPS Black màu chuẩn xuất sắc cho dân đồ họa, cắm 1 sợi Type-C duy nhất vừa xuất hình vừa sạc 90W.", daysAgo: 6 },
    { ProductID: "SP010", reviewer_name: "Vũ Quốc Bảo", rating: 5, comment: "Màu Titan tự nhiên ngoài đời rất sang, máy nhẹ hơn bản 14 Pro rõ rệt, giao hàng siêu nhanh.", daysAgo: 5 },
    { ProductID: "SP011", reviewer_name: "Bùi Thanh Tùng", rating: 5, comment: "Màn hình chống chói của S24 Ultra quá ấn tượng, bút S-Pen ghi chú họp nhanh gọn.", daysAgo: 4 },
    { ProductID: "SP012", reviewer_name: "Nguyễn Văn An", rating: 4, comment: "Thiết kế retro để trên bàn làm việc cực đẹp, âm thanh dày và vang hơn kích thước rất nhiều.", daysAgo: 10 },
    { ProductID: "SP019", reviewer_name: "Vũ Quốc Bảo", rating: 5, comment: "Màn OLED 120Hz đẹp mê hồn, vừa chiến game mượt vừa mang đi họp lịch sự.", daysAgo: 3 },
    { ProductID: "SP020", reviewer_name: "Đặng Ngọc Mai", rating: 5, comment: "Mua về học đại học và ghi chú PDF mượt không độ trễ, shop đóng gói chống sốc rất kỹ.", daysAgo: 2 },
    { ProductID: "SP021", reviewer_name: "Phạm Minh Đức", rating: 5, comment: "Nhẹ như không cầm gì, bắn FPS vẩy tâm chuẩn xác từng milimet.", daysAgo: 6 },
    { ProductID: "SP024", reviewer_name: "Hoàng Thu Hà", rating: 4, comment: "Họp với khách nước ngoài nét căng dù phòng hơi ngược sáng.", daysAgo: 8 },
    { ProductID: "SP028", reviewer_name: "Lê Văn Quang", rating: 5, comment: "Giá quá hời để giải phóng mặt bàn, xoay dọc màn hình đọc tài liệu cực thích.", daysAgo: 5 },
    { ProductID: "SP035", reviewer_name: "Trần Thị Bình", rating: 5, comment: "Núm xoay không dây chỉnh sáng tiện lắm, làm việc tối đỡ mỏi mắt hẳn.", daysAgo: 3 }
];

const extraOrderSamples = [
    {
        email: "minhduc.dev@gmail.com",
        note: "[Mã KM: SETUP200K -Giảm 200.000 đ] [Thanh toán: BANK] Giao giờ hành chính tại sảnh tòa nhà",
        status: "completed",
        daysAgo: 8,
        discount: 200000,
        items: [
            { ProductID: "SP002", qty: 1 },
            { ProductID: "SP003", qty: 1 },
            { ProductID: "SP028", qty: 1 }
        ]
    },
    {
        email: "thuha.design@gmail.com",
        note: "[Mã KM: VIP500K -Giảm 500.000 đ] [Thanh toán: BANK] Nhờ xuất hóa đơn công ty",
        status: "completed",
        daysAgo: 6,
        discount: 500000,
        items: [
            { ProductID: "SP008", qty: 1 },
            { ProductID: "SP004", qty: 1 },
            { ProductID: "SP029", qty: 1 }
        ]
    },
    {
        email: "quocbao.it@gmail.com",
        note: "[Thanh toán: COD] Kiểm tra nguyên seal trước khi thanh toán",
        status: "completed",
        daysAgo: 4,
        discount: 0,
        items: [
            { ProductID: "SP019", qty: 1 },
            { ProductID: "SP021", qty: 1 }
        ]
    },
    {
        email: "ngocmai99@gmail.com",
        note: "[Mã KM: SINHVIEN10 -Giảm 300.000 đ] [Thanh toán: BANK] Gọi trước khi giao 20 phút",
        status: "completed",
        daysAgo: 3,
        discount: 300000,
        items: [
            { ProductID: "SP020", qty: 1 },
            { ProductID: "SP005", qty: 1 },
            { ProductID: "SP015", qty: 2 }
        ]
    },
    {
        email: "thanhtung.ct@gmail.com",
        note: "[Thanh toán: COD] Giao buổi chiều sau 14h",
        status: "completed",
        daysAgo: 2,
        discount: 0,
        items: [
            { ProductID: "SP027", qty: 1 },
            { ProductID: "SP015", qty: 3 }
        ]
    },
    {
        email: "minhduc.dev@gmail.com",
        note: "[Mã KM: TECH50K -Giảm 50.000 đ] [Thanh toán: CARD] Giao thêm cho góc làm việc ở nhà",
        status: "shipping",
        daysAgo: 1.2,
        discount: 50000,
        items: [
            { ProductID: "SP035", qty: 2 },
            { ProductID: "SP009", qty: 1 }
        ]
    },
    {
        email: "quocbao.it@gmail.com",
        note: "[Thanh toán: BANK] Đóng gói chống sốc kỹ giúp mình",
        status: "confirmed",
        daysAgo: 0.7,
        discount: 0,
        items: [
            { ProductID: "SP032", qty: 1 },
            { ProductID: "SP017", qty: 1 }
        ]
    },
    {
        email: "thuha.design@gmail.com",
        note: "[Thanh toán: COD] Mua tặng đồng nghiệp",
        status: "pending",
        daysAgo: 0.15,
        discount: 0,
        items: [
            { ProductID: "SP012", qty: 1 },
            { ProductID: "SP030", qty: 1 }
        ]
    },
    {
        email: "ngocmai99@gmail.com",
        note: "[Thanh toán: COD] Giao tận phòng làm việc tầng 5",
        status: "pending",
        daysAgo: 0.05,
        discount: 0,
        items: [
            { ProductID: "SP024", qty: 1 },
            { ProductID: "SP031", qty: 1 }
        ]
    }
];

async function seedCatalog() {
    const now = new Date();

    // 1. Bổ sung đầy đủ 10 Danh mục (không ghi đè danh mục đã có)
    const categoryMap = new Map();
    for (const cat of categorySamples) {
        const [record] = await db.category.findOrCreate({
            where: { name: cat.name },
            defaults: {
                description: cat.description,
                created_at: now,
                updated_at: now
            }
        });
        categoryMap.set(cat.name, record.category_id);
    }

    // 2. Bổ sung đầy đủ 36 Sản phẩm & tự động chuyển link ảnh Unsplash cũ sang ảnh local offline
    let addedProducts = 0;
    let migratedImages = 0;
    for (let idx = 0; idx < productSamples.length; idx += 1) {
        const item = productSamples[idx];
        const existed = await db.product.findByPk(item.ProductID);
        if (!existed) {
            const catId = categoryMap.get(item.categoryName) || null;
            const createdTime = new Date(Date.now() - (productSamples.length - idx) * 3600000 * 6);
            await db.product.create({
                ProductID: item.ProductID,
                ProductName: item.ProductName,
                PathImage: item.PathImage,
                ProductType: item.ProductType,
                Quantity: item.Quantity,
                Unit: item.Unit,
                Price: item.Price,
                Description: item.Description,
                CreateDate: createdTime,
                UpdateDate: createdTime,
                category_id: catId
            });
            addedProducts += 1;
        } else if (existed.PathImage && existed.PathImage.startsWith("https://images.unsplash.com/")) {
            await existed.update({ PathImage: item.PathImage });
            migratedImages += 1;
        }
    }
    if (addedProducts > 0) {
        console.log(`Đã bổ sung ${addedProducts} sản phẩm mẫu vào database`);
    }
    if (migratedImages > 0) {
        console.log(`Đã chuyển ${migratedImages} ảnh sản phẩm sang đường dẫn offline (/assets/products/...)`);
    }

    // 3. Bổ sung 8 Khách hàng mẫu & Giỏ hàng
    const userByEmail = new Map();
    for (const u of userSamples) {
        let user = await db.user.findOne({ where: { email: u.email } });
        if (!user) {
            user = await db.user.create({
                full_name: u.full_name,
                email: u.email,
                password_hash: u.password_hash,
                role: u.role,
                phone: u.phone,
                address: u.address,
                created_at: now
            });
        }
        userByEmail.set(u.email, user);

        let cart = await db.cart.findOne({ where: { user_id: user.user_id } });
        if (!cart) {
            cart = await db.cart.create({ user_id: user.user_id, updated_at: now });
            if (u.email === "khachhang1@gmail.com") {
                await db.cartItem.bulkCreate([
                    { cart_id: cart.cart_id, ProductID: "SP002", quantity: 1 },
                    { cart_id: cart.cart_id, ProductID: "SP005", quantity: 2 }
                ]);
            } else if (u.email === "minhduc.dev@gmail.com") {
                await db.cartItem.bulkCreate([
                    { cart_id: cart.cart_id, ProductID: "SP007", quantity: 1 },
                    { cart_id: cart.cart_id, ProductID: "SP009", quantity: 1 }
                ]);
            }
        }
    }

    // 4. Bổ sung các Mã giảm giá (Coupons)
    for (const cp of couponSamples) {
        await db.coupon.findOrCreate({
            where: { code: cp.code },
            defaults: cp
        });
    }

    // 5. Bổ sung Đơn hàng phong phú (nếu database mới chỉ có <= 5 đơn mẫu cũ)
    const orderCount = await db.order.count();
    if (orderCount < 8) {
        const allProds = await db.product.findAll();
        const prodMap = new Map(allProds.map((p) => [p.ProductID, p]));

        // Nếu hoàn toàn trống (0 đơn), tạo trước 5 đơn gốc
        if (orderCount === 0) {
            const baseOrders = [
                { email: "khachhang1@gmail.com", note: "Giao hàng giờ hành chính giúp mình", status: "completed", daysAgo: 10, discount: 0, items: [{ ProductID: "SP001", qty: 1 }, { ProductID: "SP003", qty: 1 }] },
                { email: "khachhang1@gmail.com", note: "Gọi điện trước 15 phút khi đến", status: "shipping", daysAgo: 1, discount: 0, items: [{ ProductID: "SP002", qty: 1 }, { ProductID: "SP005", qty: 1 }] },
                { email: "khachhang2@gmail.com", note: "Đóng gói bọc xốp chống sốc cẩn thận", status: "confirmed", daysAgo: 0.4, discount: 0, items: [{ ProductID: "SP004", qty: 1 }] },
                { email: "khachhang2@gmail.com", note: "Đổi ý sang màu khác nên xin hủy đơn", status: "cancelled", daysAgo: 7, discount: 0, items: [{ ProductID: "SP006", qty: 1 }] },
                { email: "lequang@gmail.com", note: "Giao hỏa tốc trong ngày", status: "pending", daysAgo: 0.08, discount: 0, items: [{ ProductID: "SP007", qty: 1 }] }
            ];
            extraOrderSamples.unshift(...baseOrders);
        }

        for (const sample of extraOrderSamples) {
            const u = userByEmail.get(sample.email);
            if (!u) continue;
            const orderDate = new Date(Date.now() - sample.daysAgo * 86400000);
            let subtotal = 0;
            const lineRows = [];

            sample.items.forEach((it) => {
                const p = prodMap.get(it.ProductID);
                if (!p) return;
                const price = Number(p.Price);
                const lineTotal = price * it.qty;
                subtotal += lineTotal;
                lineRows.push({
                    ProductID: p.ProductID,
                    product_name: p.ProductName,
                    unit_price: price,
                    quantity: it.qty,
                    line_total: lineTotal
                });
            });

            if (!lineRows.length) continue;
            const totalAmount = Math.max(0, subtotal - Number(sample.discount || 0));

            const createdOrder = await db.order.create({
                user_id: u.user_id,
                customer_name: u.full_name,
                phone: u.phone,
                address: u.address,
                note: sample.note,
                total_amount: totalAmount,
                status: sample.status,
                created_at: orderDate,
                updated_at: orderDate
            });

            await db.orderItem.bulkCreate(
                lineRows.map((row) => ({ ...row, order_id: createdOrder.order_id }))
            );
        }
        console.log("Đã bổ sung dữ liệu đơn hàng phong phú vào database");
    }

    // 6. Bổ sung Tin nhắn liên hệ (Contacts)
    const contactCount = await db.contact.count();
    if (contactCount < 4) {
        for (const c of contactSamples) {
            const existed = await db.contact.findOne({ where: { email: c.email, subject: c.subject } });
            if (!existed) {
                await db.contact.create({
                    full_name: c.full_name,
                    email: c.email,
                    phone: c.phone,
                    subject: c.subject,
                    message: c.message,
                    status: c.status,
                    created_at: new Date(Date.now() - c.daysAgo * 86400000)
                });
            }
        }
    }

    // 7. Bổ sung Đánh giá sản phẩm (Reviews)
    const reviewCount = await db.review.count();
    if (reviewCount === 0) {
        for (const r of reviewSamples) {
            const prodExists = await db.product.findByPk(r.ProductID);
            if (!prodExists) continue;
            await db.review.create({
                ProductID: r.ProductID,
                user_id: null,
                reviewer_name: r.reviewer_name,
                rating: r.rating,
                comment: r.comment,
                created_at: new Date(Date.now() - r.daysAgo * 86400000)
            });
        }
        console.log(`Đã nạp ${reviewSamples.length} đánh giá sản phẩm mẫu`);
    }
}

module.exports = { seedCatalog };
