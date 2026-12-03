const db = require("../models");
const AppError = require("../utils/AppError");

const { Op } = db.Sequelize;

function normalizeCode(code) {
    return String(code || "").trim().toUpperCase();
}

function calculateDiscount(coupon, orderTotal) {
    const subtotal = Number(orderTotal || 0);
    const minOrder = Number(coupon.min_order_amount || 0);

    if (!coupon.is_active) {
        throw new AppError("Mã giảm giá hiện đang tạm ngưng áp dụng");
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
        throw new AppError("Mã giảm giá đã hết hạn sử dụng");
    }
    if (Number(coupon.used_count) >= Number(coupon.usage_limit)) {
        throw new AppError("Mã giảm giá đã hết lượt sử dụng");
    }
    if (subtotal < minOrder) {
        throw new AppError(`Đơn hàng cần tối thiểu ${minOrder.toLocaleString("vi-VN")} đ để dùng mã ${coupon.code}`);
    }

    let discount = 0;
    if (coupon.discount_type === "percent") {
        discount = Math.round((subtotal * Number(coupon.discount_value)) / 100);
        if (coupon.max_discount !== null && coupon.max_discount !== undefined && Number(coupon.max_discount) > 0) {
            discount = Math.min(discount, Number(coupon.max_discount));
        }
    } else {
        discount = Number(coupon.discount_value || 0);
    }

    discount = Math.min(discount, subtotal);
    return {
        discountAmount: discount,
        finalTotal: Math.max(0, subtotal - discount)
    };
}

async function listPublic() {
    const now = new Date();
    const coupons = await db.coupon.findAll({
        where: {
            is_active: true,
            [Op.or]: [
                { expires_at: null },
                { expires_at: { [Op.gt]: now } }
            ]
        },
        order: [["created_at", "DESC"]]
    });

    return coupons.filter((c) => Number(c.used_count) < Number(c.usage_limit));
}

async function listAdmin() {
    return db.coupon.findAll({
        order: [["coupon_id", "DESC"]]
    });
}

async function verifyCoupon(code, subtotal, transaction) {
    const clean = normalizeCode(code);
    if (!clean) throw new AppError("Vui lòng nhập mã giảm giá");

    const coupon = await db.coupon.findOne({
        where: { code: clean },
        transaction
    });

    if (!coupon) {
        throw new AppError(`Không tìm thấy mã giảm giá "${clean}"`, 404);
    }

    const { discountAmount, finalTotal } = calculateDiscount(coupon, subtotal);
    return {
        coupon,
        discountAmount,
        finalTotal
    };
}

async function create(body) {
    const code = normalizeCode(body.code);
    if (!code || code.length < 3 || code.length > 40) {
        throw new AppError("Mã giảm giá phải từ 3 đến 40 ký tự");
    }

    const existed = await db.coupon.findOne({ where: { code } });
    if (existed) throw new AppError("Mã giảm giá này đã tồn tại");

    const discountType = body.discount_type === "percent" ? "percent" : "fixed";
    const discountValue = Number(body.discount_value);
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
        throw new AppError("Giá trị giảm phải lớn hơn 0");
    }
    if (discountType === "percent" && discountValue > 90) {
        throw new AppError("Mức giảm theo phần trăm tối đa là 90%");
    }

    const minOrder = Math.max(0, Number(body.min_order_amount || 0));
    const maxDiscount = body.max_discount ? Math.max(0, Number(body.max_discount)) : null;
    const usageLimit = Math.max(1, parseInt(body.usage_limit, 10) || 100);
    const expiresAt = body.expires_at ? new Date(body.expires_at) : null;

    return db.coupon.create({
        code,
        description: String(body.description || "").trim() || null,
        discount_type: discountType,
        discount_value: discountValue,
        min_order_amount: minOrder,
        max_discount: maxDiscount,
        usage_limit: usageLimit,
        used_count: 0,
        is_active: body.is_active !== false,
        expires_at: expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
        created_at: new Date()
    });
}

async function toggleActive(id, isActive) {
    const coupon = await db.coupon.findByPk(id);
    if (!coupon) throw new AppError("Không tìm thấy mã giảm giá", 404);
    await coupon.update({ is_active: Boolean(isActive) });
    return coupon;
}

async function remove(id) {
    const coupon = await db.coupon.findByPk(id);
    if (!coupon) throw new AppError("Không tìm thấy mã giảm giá", 404);
    await coupon.destroy();
}

module.exports = {
    listPublic,
    listAdmin,
    verifyCoupon,
    create,
    toggleActive,
    remove
};
