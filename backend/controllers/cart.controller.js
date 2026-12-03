const asyncHandler = require("../utils/asyncHandler");
const cartService = require("../services/cart.service");

exports.getCart = asyncHandler(async (req, res) => {
    const cart = await cartService.getCart(req.user.user_id);
    res.json({
        success: true,
        ...cart
    });
});

exports.getCrossSell = asyncHandler(async (req, res) => {
    const products = await cartService.getCrossSell(req.user.user_id);
    res.json({
        success: true,
        products
    });
});

exports.addItem = asyncHandler(async (req, res) => {
    const cart = await cartService.addItem(req.user.user_id, req.body);
    res.status(201).json({
        success: true,
        message: "Đã thêm vào giỏ hàng",
        cart
    });
});

exports.updateItem = asyncHandler(async (req, res) => {
    const cart = await cartService.updateItem(
        req.user.user_id,
        req.params.itemId,
        req.body
    );
    res.json({
        success: true,
        message: "Đã cập nhật số lượng",
        cart
    });
});

exports.removeItem = asyncHandler(async (req, res) => {
    const cart = await cartService.removeItem(req.user.user_id, req.params.itemId);
    res.json({
        success: true,
        message: "Đã xóa sản phẩm khỏi giỏ hàng",
        cart
    });
});
