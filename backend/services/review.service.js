const db = require("../models");
const AppError = require("../utils/AppError");

async function listByProduct(productId) {
    const reviews = await db.review.findAll({
        where: { ProductID: String(productId) },
        order: [["created_at", "DESC"]]
    });

    const count = reviews.length;
    const avgRating = count
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / count).toFixed(1))
        : 0;

    return {
        count,
        avgRating,
        reviews
    };
}

async function create(productId, user, body) {
    const product = await db.product.findByPk(String(productId));
    if (!product) throw new AppError("Không tìm thấy sản phẩm", 404);

    const rating = parseInt(body.rating, 10);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new AppError("Số sao đánh giá phải từ 1 đến 5");
    }

    const comment = String(body.comment || "").trim();
    if (comment.length < 4) {
        throw new AppError("Nội dung đánh giá tối thiểu 4 ký tự");
    }

    return db.review.create({
        ProductID: product.ProductID,
        user_id: user ? user.user_id : null,
        reviewer_name: user ? user.full_name : (String(body.reviewer_name || "Khách hàng").trim() || "Khách hàng"),
        rating,
        comment,
        created_at: new Date()
    });
}

module.exports = {
    listByProduct,
    create
};
