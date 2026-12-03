const express = require("express");
const productController = require("../controllers/product.controller");
const reviewController = require("../controllers/review.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", productController.findAll);
router.get("/suggest", productController.suggest);
router.post("/", requireAuth, requireAdmin, productController.create);
router.post("/delete-multiple", requireAuth, requireAdmin, productController.deleteMultiple);
router.post("/copy-multiple", requireAuth, requireAdmin, productController.copyMultiple);
router.get("/:id/recommendations", productController.recommendations);
router.get("/:id/reviews", reviewController.listByProduct);
router.post("/:id/reviews", requireAuth, reviewController.create);
router.get("/:id", productController.findOne);
router.put("/:id", requireAuth, requireAdmin, productController.update);
router.delete("/:id", requireAuth, requireAdmin, productController.delete);
router.post("/:id/copy", requireAuth, requireAdmin, productController.copyOne);

module.exports = router;
