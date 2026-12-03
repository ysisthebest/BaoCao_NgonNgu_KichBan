const express = require("express");
const couponController = require("../controllers/coupon.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/public", couponController.listPublic);
router.post("/apply", couponController.apply);
router.get("/", requireAuth, requireAdmin, couponController.listAdmin);
router.post("/", requireAuth, requireAdmin, couponController.create);
router.patch("/:id/status", requireAuth, requireAdmin, couponController.toggleActive);
router.delete("/:id", requireAuth, requireAdmin, couponController.remove);

module.exports = router;
