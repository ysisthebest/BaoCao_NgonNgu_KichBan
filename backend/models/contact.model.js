module.exports = (sequelize, Sequelize) => {
    const Contact = sequelize.define("contact", {
        contact_id: {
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
            allowNull: false
        },
        phone: {
            type: Sequelize.STRING(20),
            allowNull: true
        },
        subject: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        message: {
            type: Sequelize.TEXT,
            allowNull: false
        },
        status: {
            type: Sequelize.STRING(30),
            allowNull: false,
            defaultValue: "new"
        },
        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }
    }, {
        tableName: "contacts",
        timestamps: false
    });

    return Contact;
};
