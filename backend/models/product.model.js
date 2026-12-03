module.exports = (sequelize, Sequelize) => {
    const Product = sequelize.define("product", {
        ProductID: {
            type: Sequelize.STRING(50),
            primaryKey: true
        },
        ProductName: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        PathImage: {
            type: Sequelize.TEXT,
            allowNull: true
        },
        ProductType: {
            type: Sequelize.STRING(100),
            allowNull: true
        },
        Quantity: {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        Unit: {
            type: Sequelize.STRING(50),
            allowNull: true
        },
        Price: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        Description: {
            type: Sequelize.TEXT,
            allowNull: true
        },
        CreateDate: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        },
        UpdateDate: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        },
        category_id: {
            type: Sequelize.INTEGER,
            allowNull: true
        }
    }, {
        tableName: "products",
        timestamps: false
    });

    return Product;
};
