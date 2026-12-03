function errorMiddleware(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err.name === "SequelizeUniqueConstraintError") {
        return res.status(400).json({
            success: false,
            message: "Dữ liệu bị trùng lặp trong hệ thống"
        });
    }

    if (err.name === "SequelizeValidationError") {
        return res.status(400).json({
            success: false,
            message: err.errors.map((item) => item.message).join(", ")
        });
    }

    if (err.name === "SequelizeForeignKeyConstraintError") {
        return res.status(400).json({
            success: false,
            message: "Dữ liệu đang được sử dụng ở bảng khác, không thể thao tác"
        });
    }

    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            success: false,
            message: "Kích thước file vượt quá giới hạn 5MB"
        });
    }

    const status = err.statusCode || 500;

    res.status(status).json({
        success: false,
        message: err.message || "Lỗi máy chủ nội bộ"
    });
}

module.exports = errorMiddleware;
