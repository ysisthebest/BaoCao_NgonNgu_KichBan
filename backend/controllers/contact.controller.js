const asyncHandler = require("../utils/asyncHandler");
const contactService = require("../services/contact.service");

exports.create = asyncHandler(async (req, res) => {
    const contact = await contactService.create(req.body);
    res.status(201).json({
        success: true,
        message: "Gửi liên hệ thành công! Chúng tôi sẽ phản hồi sớm nhất.",
        contact
    });
});

exports.findAll = asyncHandler(async (req, res) => {
    const contacts = await contactService.findAll();
    res.json(contacts);
});

exports.updateStatus = asyncHandler(async (req, res) => {
    const contact = await contactService.updateStatus(req.params.id, req.body.status);
    res.json({
        success: true,
        message: "Cập nhật trạng thái liên hệ thành công",
        contact
    });
});
