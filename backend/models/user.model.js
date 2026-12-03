module.exports = (sequelize, Sequelize) => {
    const User = sequelize.define("user", {
        user_id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        full_name: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        email: {
            type: Sequelize.STRING(255),
            allowNull: false,
            unique: true
        },
        password_hash: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        role: {
            type: Sequelize.STRING(20),
            allowNull: false,
            defaultValue: "customer"
        },
        phone: {
            type: Sequelize.STRING(20),
            allowNull: true
        },
        address: {
            type: Sequelize.TEXT,
            allowNull: true
        },
        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }
    }, {
        tableName: "users",
        timestamps: false
    });

    return User;
};
