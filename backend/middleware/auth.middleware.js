const jwt = require("jsonwebtoken");
const db = require("../models");
const { SERVER_BOOT_ID } = require("../utils/bootId");

async function requireAuth(req, res, next) {
    try {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";

        if (!token) {
            return res.status(401).json({ message: "Bạn cần đăng nhập" });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (!payload.bootId || payload.bootId !== SERVER_BOOT_ID) {
            return res.status(401).json({ message: "Máy chủ vừa khởi động lại, vui lòng đăng nhập lại" });
        }

        const user = await db.user.findByPk(payload.user_id);

        if (!user) {
            return res.status(401).json({ message: "Tài khoản không tồn tại" });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Phiên đăng nhập không hợp lệ" });
    }
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Bạn không có quyền quản trị" });
    }

    next();
}

module.exports = {
    requireAuth,
    requireAdmin
};
