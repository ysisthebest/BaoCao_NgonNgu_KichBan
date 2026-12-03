const express = require("express");
const cartController = require("../controllers/cart.controller");
const { requireAuth } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(requireAuth);
router.get("/", cartController.getCart);
router.get("/cross-sell", cartController.getCrossSell);
router.post("/items", cartController.addItem);
router.put("/items/:itemId", cartController.updateItem);
router.delete("/items/:itemId", cartController.removeItem);

module.exports = router;
