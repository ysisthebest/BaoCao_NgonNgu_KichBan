const express = require("express");
const authController = require("../controllers/auth.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", requireAuth, authController.logout);
router.get("/me", requireAuth, authController.me);
router.get("/users", requireAuth, requireAdmin, authController.listUsers);

module.exports = router;
