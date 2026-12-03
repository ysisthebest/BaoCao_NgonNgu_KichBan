const db = require("../models");
const AppError = require("../utils/AppError");

const { Op } = db.Sequelize;
const STATUSES = ["pending", "confirmed", "shipping", "completed", "cancelled"];

function includeItems() {
    return [{ model: db.orderItem, as: "order_items" }];
}

async function findMine(userId) {
    return db.order.findAll({
        where: { user_id: userId },
        include: includeItems(),
        order: [["created_at", "DESC"]]
    });
}

async function findAll() {
    return db.order.findAll({
        include: includeItems(),
        order: [["created_at", "DESC"]]
    });
}

async function updateStatus(id, status) {
    if (!STATUSES.includes(status)) {
        throw new AppError("Trạng thái đơn hàng không hợp lệ");
    }

    const transaction = await db.sequelize.transaction();
    try {
        const order = await db.order.findByPk(id, { include: includeItems(), transaction });
        if (!order) throw new AppError("Không tìm thấy đơn hàng", 404);

        const prevStatus = order.status;
        if (prevStatus !== "cancelled" && status === "cancelled") {
            for (const item of order.order_items || []) {
                const product = await db.product.findByPk(item.ProductID, { transaction });
                if (product) {
                    await product.update({
                        Quantity: product.Quantity + item.quantity,
                        UpdateDate: new Date()
                    }, { transaction });
                }
            }
        } else if (prevStatus === "cancelled" && status !== "cancelled") {
            for (const item of order.order_items || []) {
                const product = await db.product.findByPk(item.ProductID, { transaction });
                if (product) {
                    if (product.Quantity < item.quantity) {
                        throw new AppError(`Không đủ tồn kho cho ${product.ProductName} để khôi phục đơn`);
                    }
                    await product.update({
                        Quantity: product.Quantity - item.quantity,
                        UpdateDate: new Date()
                    }, { transaction });
                }
            }
        }

        await order.update({
            status,
            updated_at: new Date()
        }, { transaction });

        await transaction.commit();
        return order;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function getAdminStats() {
    const [lowStockProducts, topSellingProducts] = await Promise.all([
        db.product.findAll({
            where: { Quantity: { [Op.lte]: 15 } },
            attributes: ["ProductID", "ProductName", "ProductType", "Quantity", "Unit", "Price"],
            order: [["Quantity", "ASC"], ["ProductID", "ASC"]],
            limit: 8
        }),
        db.sequelize.query(
            `SELECT
                oi."ProductID",
                MAX(oi.product_name) AS product_name,
                SUM(oi.quantity)::INTEGER AS total_sold,
                SUM(oi.line_total)::NUMERIC(15, 2) AS total_revenue
            FROM order_items oi
            INNER JOIN orders o ON o.order_id = oi.order_id
            WHERE o.status <> 'cancelled'
            GROUP BY oi."ProductID"
            ORDER BY total_sold DESC
            LIMIT 5`,
            { type: db.Sequelize.QueryTypes.SELECT }
        )
    ]);

    return {
        lowStockProducts,
        topSellingProducts
    };
}

module.exports = {
    findMine,
    findAll,
    updateStatus,
    getAdminStats,
    STATUSES
};
