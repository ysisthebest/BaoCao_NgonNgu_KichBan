const asyncHandler = require("../utils/asyncHandler");
const reviewService = require("../services/review.service");

exports.listByProduct = asyncHandler(async (req, res) => {
    const result = await reviewService.listByProduct(req.params.id);
    res.json({
        success: true,
        ...result
    });
});

exports.create = asyncHandler(async (req, res) => {
    const review = await reviewService.create(req.params.id, req.user, req.body);
    res.status(201).json({
        success: true,
        message: "Cảm ơn bạn đã gửi đánh giá sản phẩm!",
        review
    });
});
