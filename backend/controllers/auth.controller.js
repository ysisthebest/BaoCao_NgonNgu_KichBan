const asyncHandler = require("../utils/asyncHandler");
const authService = require("../services/auth.service");

exports.register = asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json({
        success: true,
        message: "Đăng ký thành công",
        ...result
    });
});

exports.login = asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    res.json({
        success: true,
        message: "Đăng nhập thành công",
        ...result
    });
});

exports.logout = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        message: "Đăng xuất thành công"
    });
});

exports.me = asyncHandler(async (req, res) => {
    const user = authService.publicUser(req.user);
    res.json({
        success: true,
        ...user,
        user
    });
});

exports.listUsers = asyncHandler(async (req, res) => {
    const users = await authService.listUsersWithStats();
    res.json({
        success: true,
        users
    });
});
