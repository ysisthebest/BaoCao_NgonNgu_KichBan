const db = require("../models");
const AppError = require("../utils/AppError");

const STATUSES = ["new", "replied"];

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function create(body) {
    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!fullName || fullName.length < 2) throw new AppError("Họ tên phải có ít nhất 2 ký tự");
    if (!validateEmail(email)) throw new AppError("Email không hợp lệ");
    if (!subject) throw new AppError("Vui lòng nhập tiêu đề liên hệ");
    if (!message || message.length < 5) throw new AppError("Nội dung liên hệ tối thiểu 5 ký tự");

    return db.contact.create({
        full_name: fullName,
        email,
        phone: phone || null,
        subject,
        message,
        status: "new",
        created_at: new Date()
    });
}

async function findAll() {
    return db.contact.findAll({
        order: [["created_at", "DESC"]]
    });
}

async function updateStatus(id, status) {
    if (!STATUSES.includes(status)) {
        throw new AppError("Trạng thái liên hệ không hợp lệ");
    }
    const contact = await db.contact.findByPk(id);
    if (!contact) throw new AppError("Không tìm thấy tin nhắn liên hệ", 404);
    await contact.update({ status });
    return contact;
}

module.exports = {
    create,
    findAll,
    updateStatus,
    STATUSES
};
