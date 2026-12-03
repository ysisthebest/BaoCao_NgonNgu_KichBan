const express = require("express");
const categoryController = require("../controllers/category.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", categoryController.findAll);
router.post("/", requireAuth, requireAdmin, categoryController.create);
router.put("/:id", requireAuth, requireAdmin, categoryController.update);
router.delete("/:id", requireAuth, requireAdmin, categoryController.delete);

module.exports = router;
