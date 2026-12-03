module.exports = (sequelize, Sequelize) => {
    const Review = sequelize.define("review", {
        review_id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ProductID: {
            type: Sequelize.STRING(50),
            allowNull: false
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: true
        },
        reviewer_name: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        rating: {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 5
        },
        comment: {
            type: Sequelize.TEXT,
            allowNull: false
        },
        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }
    }, {
        tableName: "reviews",
        timestamps: false
    });

    return Review;
};
