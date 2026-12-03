const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

module.exports = {
    HOST: process.env.DB_HOST || "localhost",
    USER: process.env.DB_USER || "postgres",
    PASSWORD: process.env.DB_PASSWORD,
    DB: process.env.DB_NAME || "techstore",
    PORT: Number(process.env.DB_PORT) || 5432,
    dialect: "postgres",
    logging: process.env.DB_LOGGING === "true" ? console.log : false
};
