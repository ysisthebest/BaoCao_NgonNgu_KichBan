const express = require("express");
const orderController = require("../controllers/order.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/", requireAuth, orderController.checkout);
router.get("/me", requireAuth, orderController.mine);
router.get("/stats", requireAuth, requireAdmin, orderController.stats);
router.get("/", requireAuth, requireAdmin, orderController.findAll);
router.patch("/:id/status", requireAuth, requireAdmin, orderController.updateStatus);

module.exports = router;
