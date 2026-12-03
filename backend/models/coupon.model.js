module.exports = (sequelize, Sequelize) => {
    const Coupon = sequelize.define("coupon", {
        coupon_id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        code: {
            type: Sequelize.STRING(40),
            allowNull: false,
            unique: true
        },
        description: {
            type: Sequelize.STRING(255),
            allowNull: true
        },
        discount_type: {
            type: Sequelize.STRING(20),
            allowNull: false,
            defaultValue: "fixed"
        },
        discount_value: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        min_order_amount: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        max_discount: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: true
        },
        usage_limit: {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 100
        },
        used_count: {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        is_active: {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        expires_at: {
            type: Sequelize.DATE,
            allowNull: true
        },
        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }
    }, {
        tableName: "coupons",
        timestamps: false
    });

    return Coupon;
};
