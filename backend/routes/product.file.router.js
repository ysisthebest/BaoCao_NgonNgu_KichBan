const path = require("path");
const express = require("express");
const multer = require("multer");
const fileController = require("../controllers/product.file.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(req, file, callback) {
        const ext = path.extname(file.originalname).toLowerCase();
        if (![".xlsx", ".xls", ".json", ".xml"].includes(ext)) {
            const error = new Error("Chỉ hỗ trợ file Excel, JSON và XML");
            error.statusCode = 400;
            return callback(error);
        }
        callback(null, true);
    }
});

router.use(requireAuth, requireAdmin);
router.post("/import", upload.single("file"), fileController.importFile);
router.get("/export-excel", fileController.exportExcel);
router.get("/export-json", fileController.exportJSON);
router.get("/export-xml", fileController.exportXML);

module.exports = router;
