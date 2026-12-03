const asyncHandler = require("../utils/asyncHandler");
const aiService = require("../services/ai.service");

exports.chat = asyncHandler(async (req, res) => {
    const result = await aiService.chat(req.body.message);
    res.json({
        success: true,
        ...result
    });
});
