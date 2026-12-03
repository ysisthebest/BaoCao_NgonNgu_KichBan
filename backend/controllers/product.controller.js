const asyncHandler = require("../utils/asyncHandler");
const productService = require("../services/product.service");

exports.findAll = asyncHandler(async (req, res) => {
    const result = await productService.findAll(req.query);
    res.json({
        success: true,
        ...result
    });
});

exports.suggest = asyncHandler(async (req, res) => {
    const suggestions = await productService.suggest(req.query.q || req.query.keyword || "");
    res.json({
        success: true,
        products: suggestions
    });
});

exports.recommendations = asyncHandler(async (req, res) => {
    const products = await productService.recommendations(req.params.id);
    res.json({
        success: true,
        products
    });
});

exports.findOne = asyncHandler(async (req, res) => {
    const product = await productService.findOne(req.params.id);
    const data = product && product.toJSON ? product.toJSON() : product;
    res.json({
        success: true,
        ...data,
        product: data
    });
});

exports.create = asyncHandler(async (req, res) => {
    const product = await productService.create(req.body);
    res.status(201).json({
        success: true,
        message: "Thêm sản phẩm thành công",
        product
    });
});

exports.update = asyncHandler(async (req, res) => {
    const product = await productService.update(req.params.id, req.body);
    res.json({
        success: true,
        message: "Cập nhật sản phẩm thành công",
        product
    });
});

exports.delete = asyncHandler(async (req, res) => {
    await productService.remove(req.params.id);
    res.json({
        success: true,
        message: "Xóa sản phẩm thành công"
    });
});

exports.deleteMultiple = asyncHandler(async (req, res) => {
    const deletedCount = await productService.removeMany(req.body.ids);
    res.json({
        success: true,
        message: "Xóa sản phẩm đã chọn thành công",
        deletedCount
    });
});

exports.copyOne = asyncHandler(async (req, res) => {
    const product = await productService.copyOne(req.params.id);
    res.status(201).json({
        success: true,
        message: "Sao chép sản phẩm thành công",
        product
    });
});

exports.copyMultiple = asyncHandler(async (req, res) => {
    const products = await productService.copyMany(req.body.ids);
    res.status(201).json({
        success: true,
        message: "Sao chép các sản phẩm thành công",
        copiedCount: products.length,
        products
    });
});
