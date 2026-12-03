module.exports = (sequelize, Sequelize) => {
    const Order = sequelize.define("order", {
        order_id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: true
        },
        customer_name: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        phone: {
            type: Sequelize.STRING(20),
            allowNull: false
        },
        address: {
            type: Sequelize.TEXT,
            allowNull: false
        },
        note: {
            type: Sequelize.TEXT,
            allowNull: true
        },
        total_amount: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false
        },
        status: {
            type: Sequelize.STRING(30),
            allowNull: false,
            defaultValue: "pending"
        },
        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        },
        updated_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }
    }, {
        tableName: "orders",
        timestamps: false
    });

    return Order;
};
