const db = require("../models");
const AppError = require("../utils/AppError");
const couponService = require("./coupon.service");

const { Op } = db.Sequelize;

const CROSS_SELL_RULES = {
    "Laptop & Màn hình": ["Phụ kiện & Cáp sạc", "Bàn phím & Chuột", "Lưu trữ dữ liệu", "Balo & Giá đỡ Ergonomic"],
    "Điện thoại & Tablet": ["Phụ kiện & Cáp sạc", "Âm thanh & Tai nghe", "Đồng hồ thông minh"],
    "Bàn phím & Chuột": ["Phụ kiện & Cáp sạc", "Balo & Giá đỡ Ergonomic", "Webcam & Streaming"],
    "Âm thanh & Tai nghe": ["Phụ kiện & Cáp sạc", "Webcam & Streaming"],
    "Lưu trữ dữ liệu": ["Phụ kiện & Cáp sạc", "Thiết bị mạng Wi-Fi"]
};

async function getOrCreateCart(userId, transaction) {
    const found = await db.cart.findOne({
        where: { user_id: userId },
        transaction
    });

    if (found) return found;

    return db.cart.create({
        user_id: userId,
        updated_at: new Date()
    }, { transaction });
}

function mapCart(cart, items) {
    const rows = items.map((item) => {
        const product = item.product;
        const price = Number(product ? product.Price : 0);
        return {
            cart_item_id: item.cart_item_id,
            ProductID: item.ProductID,
            ProductName: product ? product.ProductName : "Sản phẩm đã xóa",
            PathImage: product ? product.PathImage : null,
            Unit: product ? product.Unit : null,
            Price: price,
            stock: product ? product.Quantity : 0,
            quantity: item.quantity,
            lineTotal: price * item.quantity
        };
    });

    return {
        cart_id: cart.cart_id,
        items: rows,
        total: rows.reduce((sum, item) => sum + item.lineTotal, 0)
    };
}

async function getCart(userId) {
    const cart = await getOrCreateCart(userId);
    const items = await db.cartItem.findAll({
        where: { cart_id: cart.cart_id },
        include: [{ model: db.product }]
    });

    return mapCart(cart, items);
}

async function addItem(userId, body) {
    const productId = String(body.ProductID || "").trim();
    const quantity = Number(body.quantity ?? 1);

    if (!productId) throw new AppError("Thiếu mã sản phẩm");
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new AppError("Số lượng phải là số nguyên dương");
    }

    const product = await db.product.findByPk(productId);
    if (!product) throw new AppError("Không tìm thấy sản phẩm", 404);

    const cart = await getOrCreateCart(userId);
    const current = await db.cartItem.findOne({
        where: { cart_id: cart.cart_id, ProductID: productId }
    });

    const nextQuantity = (current ? current.quantity : 0) + quantity;
    if (nextQuantity > product.Quantity) {
        throw new AppError("Số lượng vượt quá hàng tồn kho");
    }

    if (current) {
        await current.update({ quantity: nextQuantity });
    } else {
        await db.cartItem.create({
            cart_id: cart.cart_id,
            ProductID: productId,
            quantity
        });
    }

    await cart.update({ updated_at: new Date() });
    return getCart(userId);
}

async function updateItem(userId, itemId, body) {
    const quantity = Number(body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new AppError("Số lượng phải là số nguyên dương");
    }

    const cart = await getOrCreateCart(userId);
    const item = await db.cartItem.findOne({
        where: { cart_item_id: itemId, cart_id: cart.cart_id },
        include: [{ model: db.product }]
    });

    if (!item) throw new AppError("Không tìm thấy sản phẩm trong giỏ", 404);
    if (item.product && quantity > item.product.Quantity) {
        throw new AppError("Số lượng vượt quá hàng tồn kho");
    }

    await item.update({ quantity });
    await cart.update({ updated_at: new Date() });
    return getCart(userId);
}

async function removeItem(userId, itemId) {
    const cart = await getOrCreateCart(userId);
    const deleted = await db.cartItem.destroy({
        where: { cart_item_id: itemId, cart_id: cart.cart_id }
    });

    if (!deleted) throw new AppError("Không tìm thấy sản phẩm trong giỏ", 404);
    await cart.update({ updated_at: new Date() });
    return getCart(userId);
}

async function getCrossSell(userId) {
    const cart = await getOrCreateCart(userId);
    const items = await db.cartItem.findAll({
        where: { cart_id: cart.cart_id },
        include: [{ model: db.product }]
    });

    const inCartIds = new Set(items.map((i) => i.ProductID));
    const targetTypes = new Set();

    items.forEach((item) => {
        const type = item.product ? item.product.ProductType : "";
        const related = CROSS_SELL_RULES[type] || ["Phụ kiện & Cáp sạc", "Bàn phím & Chuột"];
        related.forEach((r) => targetTypes.add(r));
    });

    if (targetTypes.size === 0) {
        targetTypes.add("Phụ kiện & Cáp sạc");
        targetTypes.add("Âm thanh & Tai nghe");
    }

    const candidates = await db.product.findAll({
        where: {
            ProductID: { [Op.notIn]: [...inCartIds, "__NONE__"] },
            Quantity: { [Op.gt]: 0 },
            ProductType: { [Op.in]: [...targetTypes] }
        },
        order: [["Price", "ASC"]],
        limit: 4
    });

    if (candidates.length >= 4) return candidates;

    const fallback = await db.product.findAll({
        where: {
            ProductID: { [Op.notIn]: [...inCartIds, ...candidates.map((c) => c.ProductID), "__NONE__"] },
            Quantity: { [Op.gt]: 0 }
        },
        order: [["Quantity", "DESC"]],
        limit: 4 - candidates.length
    });

    return [...candidates, ...fallback];
}

async function checkout(userId, body) {
    const customerName = String(body.customer_name || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const note = String(body.note || "").trim();
    const couponCode = String(body.coupon_code || "").trim();

    if (!customerName) throw new AppError("Tên người nhận là bắt buộc");
    if (!phone) throw new AppError("Số điện thoại là bắt buộc");
    if (!address) throw new AppError("Địa chỉ nhận hàng là bắt buộc");

    const transaction = await db.sequelize.transaction();

    try {
        const cart = await getOrCreateCart(userId, transaction);
        const items = await db.cartItem.findAll({
            where: { cart_id: cart.cart_id },
            transaction
        });

        if (items.length === 0) throw new AppError("Giỏ hàng đang trống");

        const products = await db.product.findAll({
            where: { ProductID: { [Op.in]: items.map((item) => item.ProductID) } },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const productMap = new Map(products.map((product) => [product.ProductID, product]));
        let total = 0;
        const orderItems = [];

        for (const item of items) {
            const product = productMap.get(item.ProductID);
            if (!product) throw new AppError(`Sản phẩm ${item.ProductID} không còn tồn tại`);
            if (item.quantity > product.Quantity) {
                throw new AppError(`${product.ProductName} không đủ số lượng`);
            }

            const unitPrice = Number(product.Price);
            const lineTotal = unitPrice * item.quantity;
            total += lineTotal;

            orderItems.push({
                ProductID: product.ProductID,
                product_name: product.ProductName,
                unit_price: unitPrice,
                quantity: item.quantity,
                line_total: lineTotal
            });

            await product.update({
                Quantity: product.Quantity - item.quantity,
                UpdateDate: new Date()
            }, { transaction });
        }

        let finalNote = note;
        if (couponCode) {
            const { coupon, discountAmount, finalTotal } = await couponService.verifyCoupon(couponCode, total, transaction);
            await coupon.update({ used_count: Number(coupon.used_count || 0) + 1 }, { transaction });
            total = finalTotal;
            const couponTag = `[Mã KM: ${coupon.code} -Giảm ${discountAmount.toLocaleString("vi-VN")} đ]`;
            finalNote = finalNote ? `${couponTag} ${finalNote}` : couponTag;
        }

        const now = new Date();
        const order = await db.order.create({
            user_id: userId,
            customer_name: customerName,
            phone,
            address,
            note: finalNote || null,
            total_amount: total,
            status: "pending",
            created_at: now,
            updated_at: now
        }, { transaction });

        await db.orderItem.bulkCreate(
            orderItems.map((item) => ({ ...item, order_id: order.order_id })),
            { transaction }
        );

        await db.cartItem.destroy({
            where: { cart_id: cart.cart_id },
            transaction
        });

        await transaction.commit();
        return order;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

module.exports = {
    getCart,
    getCrossSell,
    addItem,
    updateItem,
    removeItem,
    checkout
};
