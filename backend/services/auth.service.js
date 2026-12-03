const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../models");
const AppError = require("../utils/AppError");
const { SERVER_BOOT_ID } = require("../utils/bootId");

const User = db.user;

function publicUser(user) {
    return {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
    };
}

function signToken(user) {
    return jwt.sign(
        { user_id: user.user_id, role: user.role, bootId: SERVER_BOOT_ID },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
    );
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function register(body) {
    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();

    if (!fullName) throw new AppError("Họ tên là bắt buộc");
    if (!validateEmail(email)) throw new AppError("Email không hợp lệ");
    if (password.length < 6) throw new AppError("Mật khẩu tối thiểu 6 ký tự");

    const existed = await User.findOne({ where: { email } });
    if (existed) throw new AppError("Email đã được đăng ký");

    const user = await User.create({
        full_name: fullName,
        email,
        password_hash: await bcrypt.hash(password, 10),
        role: "customer",
        phone: phone || null,
        address: address || null
    });

    return {
        token: signToken(user),
        user: publicUser(user)
    };
}

async function login(body) {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = await User.findOne({ where: { email } });

    if (!user) throw new AppError("Email hoặc mật khẩu không đúng", 401);

    const matched = await bcrypt.compare(password, user.password_hash);
    if (!matched) throw new AppError("Email hoặc mật khẩu không đúng", 401);

    return {
        token: signToken(user),
        user: publicUser(user)
    };
}

async function ensureAdmin() {
    const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

    if (!email || !password) return;

    const existed = await User.findOne({ where: { email } });
    if (existed) return;

    await User.create({
        full_name: "Quản trị viên",
        email,
        password_hash: await bcrypt.hash(password, 10),
        role: "admin"
    });
}

async function listUsersWithStats() {
    const [users, orders] = await Promise.all([
        User.findAll({
            attributes: ["user_id", "full_name", "email", "role", "phone", "address", "created_at"],
            order: [["user_id", "ASC"]]
        }),
        db.order.findAll({
            attributes: ["user_id", "total_amount", "status"]
        })
    ]);

    const statsMap = new Map();
    orders.forEach((o) => {
        if (!o.user_id) return;
        const cur = statsMap.get(o.user_id) || { order_count: 0, total_spent: 0 };
        cur.order_count += 1;
        if (o.status !== "cancelled") {
            cur.total_spent += Number(o.total_amount || 0);
        }
        statsMap.set(o.user_id, cur);
    });

    return users.map((u) => {
        const plain = u.toJSON();
        const st = statsMap.get(u.user_id) || { order_count: 0, total_spent: 0 };
        return {
            ...plain,
            order_count: st.order_count,
            total_spent: st.total_spent
        };
    });
}

module.exports = {
    register,
    login,
    ensureAdmin,
    publicUser,
    listUsersWithStats
};
