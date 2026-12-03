module.exports = (sequelize, Sequelize) => {
    const CartItem = sequelize.define("cart_item", {
        cart_item_id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        cart_id: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        ProductID: {
            type: Sequelize.STRING(50),
            allowNull: false
        },
        quantity: {
            type: Sequelize.INTEGER,
            allowNull: false
        }
    }, {
        tableName: "cart_items",
        timestamps: false,
        indexes: [
            {
                unique: true,
                fields: ["cart_id", "ProductID"]
            }
        ]
    });

    return CartItem;
};
