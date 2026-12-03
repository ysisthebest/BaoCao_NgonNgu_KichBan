const dbConfig = require("../config/db.config.js");
const Sequelize = require("sequelize");

const sequelize = new Sequelize(
    dbConfig.DB,
    dbConfig.USER,
    dbConfig.PASSWORD,
    {
        host: dbConfig.HOST,
        port: dbConfig.PORT,
        dialect: dbConfig.dialect,
        logging: dbConfig.logging
    }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.category = require("./category.model.js")(sequelize, Sequelize);
db.product = require("./product.model.js")(sequelize, Sequelize);
db.user = require("./user.model.js")(sequelize, Sequelize);
db.cart = require("./cart.model.js")(sequelize, Sequelize);
db.cartItem = require("./cartItem.model.js")(sequelize, Sequelize);
db.order = require("./order.model.js")(sequelize, Sequelize);
db.orderItem = require("./orderItem.model.js")(sequelize, Sequelize);
db.contact = require("./contact.model.js")(sequelize, Sequelize);
db.coupon = require("./coupon.model.js")(sequelize, Sequelize);
db.review = require("./review.model.js")(sequelize, Sequelize);

db.category.hasMany(db.product, { foreignKey: "category_id" });
db.product.belongsTo(db.category, { foreignKey: "category_id" });

db.user.hasOne(db.cart, { foreignKey: "user_id" });
db.cart.belongsTo(db.user, { foreignKey: "user_id" });

db.cart.hasMany(db.cartItem, { foreignKey: "cart_id" });
db.cartItem.belongsTo(db.cart, { foreignKey: "cart_id" });

db.product.hasMany(db.cartItem, { foreignKey: "ProductID" });
db.cartItem.belongsTo(db.product, { foreignKey: "ProductID" });

db.user.hasMany(db.order, { foreignKey: "user_id" });
db.order.belongsTo(db.user, { foreignKey: "user_id" });

db.order.hasMany(db.orderItem, { foreignKey: "order_id", as: "order_items" });
db.orderItem.belongsTo(db.order, { foreignKey: "order_id", as: "order" });

db.product.hasMany(db.review, { foreignKey: "ProductID", as: "reviews" });
db.review.belongsTo(db.product, { foreignKey: "ProductID" });

module.exports = db;
