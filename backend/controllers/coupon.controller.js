const asyncHandler = require("../utils/asyncHandler");
const couponService = require("../services/coupon.service");

exports.listPublic = asyncHandler(async (req, res) => {
    const coupons = await couponService.listPublic();
    res.json({ success: true, coupons });
});

exports.listAdmin = asyncHandler(async (req, res) => {
    const coupons = await couponService.listAdmin();
    res.json({ success: true, coupons });
});

exports.apply = asyncHandler(async (req, res) => {
    const { code, subtotal } = req.body;
    const result = await couponService.verifyCoupon(code, subtotal);
    res.json({
        success: true,
        message: `Đã áp dụng mã ${result.coupon.code}`,
        code: result.coupon.code,
        description: result.coupon.description,
        discountAmount: result.discountAmount,
        finalTotal: result.finalTotal
    });
});

exports.create = asyncHandler(async (req, res) => {
    const coupon = await couponService.create(req.body);
    res.status(201).json({
        success: true,
        message: "Tạo mã khuyến mãi thành công",
        coupon
    });
});

exports.toggleActive = asyncHandler(async (req, res) => {
    const coupon = await couponService.toggleActive(req.params.id, req.body.is_active);
    res.json({
        success: true,
        message: "Đã cập nhật trạng thái mã khuyến mãi",
        coupon
    });
});

exports.remove = asyncHandler(async (req, res) => {
    await couponService.remove(req.params.id);
    res.json({
        success: true,
        message: "Đã xóa mã khuyến mãi"
    });
});
