const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");

const db = require("./models");
const errorMiddleware = require("./middleware/error.middleware");
const authService = require("./services/auth.service");
const seedService = require("./services/seed.service");

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:8080")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(null, false);
    }
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ success: true, message: "API cửa hàng đồ công nghệ đang chạy" });
});

app.get("/api/health", (req, res) => {
    res.json({ success: true, status: "ok" });
});

app.use("/api/auth", require("./routes/auth.router"));
app.use("/api/categories", require("./routes/category.router"));
app.use("/api/products", require("./routes/product.router"));
app.use("/api/product-files", require("./routes/product.file.router"));
app.use("/api/cart", require("./routes/cart.router"));
app.use("/api/orders", require("./routes/order.router"));
app.use("/api/ai", require("./routes/ai.router"));
app.use("/api/contacts", require("./routes/contact.router"));
app.use("/api/coupons", require("./routes/coupon.router"));

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Không tìm thấy API" });
});

app.use(errorMiddleware);

async function connectDatabase() {
    const retries = 10;

    for (let attempt = 1; attempt <= retries; attempt += 1) {
        try {
            await db.sequelize.authenticate();
            await db.sequelize.sync();
            await authService.ensureAdmin();
            await seedService.seedCatalog();
            console.log("Kết nối PostgreSQL thành công");
            return;
        } catch (error) {
            console.log(`Lỗi kết nối database (${attempt}/${retries}): ${error.message}`);
            if (attempt === retries) {
                process.exit(1);
            }
            await new Promise((resolve) => setTimeout(resolve, 3000));
        }
    }
}

const PORT = Number(process.env.PORT) || 3000;

if (!process.env.DB_PASSWORD || !process.env.JWT_SECRET) {
    console.log("Thiếu DB_PASSWORD hoặc JWT_SECRET trong file .env");
    process.exit(1);
}

app.listen(PORT, () => {
    console.log(`Server chạy tại http://localhost:${PORT}`);
    connectDatabase();
});
