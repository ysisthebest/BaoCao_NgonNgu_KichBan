module.exports = (sequelize, Sequelize) => {
    const OrderItem = sequelize.define("order_item", {
        order_item_id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        order_id: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        ProductID: {
            type: Sequelize.STRING(50),
            allowNull: false
        },
        product_name: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        unit_price: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false
        },
        quantity: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        line_total: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false
        }
    }, {
        tableName: "order_items",
        timestamps: false
    });

    return OrderItem;
};
