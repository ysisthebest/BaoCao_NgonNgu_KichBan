const crypto = require("crypto");

const SERVER_BOOT_ID = crypto.randomUUID();

module.exports = {
    SERVER_BOOT_ID
};
