const asyncHandler = require("../utils/asyncHandler");
const categoryService = require("../services/category.service");

exports.findAll = asyncHandler(async (req, res) => {
    const categories = await categoryService.findAll();
    res.json(categories);
});

exports.create = asyncHandler(async (req, res) => {
    const category = await categoryService.create(req.body);
    res.status(201).json({
        success: true,
        message: "Thêm danh mục thành công",
        category
    });
});

exports.update = asyncHandler(async (req, res) => {
    const category = await categoryService.update(req.params.id, req.body);
    res.json({
        success: true,
        message: "Cập nhật danh mục thành công",
        category
    });
});

exports.delete = asyncHandler(async (req, res) => {
    await categoryService.remove(req.params.id);
    res.json({
        success: true,
        message: "Xóa danh mục thành công"
    });
});
