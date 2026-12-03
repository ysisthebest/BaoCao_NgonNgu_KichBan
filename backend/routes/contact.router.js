const express = require("express");
const contactController = require("../controllers/contact.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/", contactController.create);
router.get("/", requireAuth, requireAdmin, contactController.findAll);
router.patch("/:id/status", requireAuth, requireAdmin, contactController.updateStatus);

module.exports = router;
