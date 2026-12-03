const asyncHandler = require("../utils/asyncHandler");
const cartService = require("../services/cart.service");
const orderService = require("../services/order.service");

exports.checkout = asyncHandler(async (req, res) => {
    const order = await cartService.checkout(req.user.user_id, req.body);
    res.status(201).json({
        success: true,
        message: "Đặt hàng thành công",
        order
    });
});

exports.mine = asyncHandler(async (req, res) => {
    const orders = await orderService.findMine(req.user.user_id);
    res.json(orders);
});

exports.findAll = asyncHandler(async (req, res) => {
    const orders = await orderService.findAll();
    res.json(orders);
});

exports.stats = asyncHandler(async (req, res) => {
    const data = await orderService.getAdminStats();
    res.json({
        success: true,
        ...data
    });
});

exports.updateStatus = asyncHandler(async (req, res) => {
    const order = await orderService.updateStatus(req.params.id, req.body.status);
    res.json({
        success: true,
        message: "Cập nhật trạng thái đơn hàng thành công",
        order
    });
});
