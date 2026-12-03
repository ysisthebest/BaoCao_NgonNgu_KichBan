const asyncHandler = require("../utils/asyncHandler");
const productService = require("../services/product.service");
const fileService = require("../services/product.file.service");

exports.importFile = asyncHandler(async (req, res) => {
    const importedCount = await fileService.importFile(req.file);
    res.json({
        success: true,
        message: "Import thành công",
        importedCount
    });
});

exports.exportExcel = asyncHandler(async (req, res) => {
    const products = await productService.listForExport();
    const buffer = fileService.workbookBuffer(products);

    res.setHeader("Content-Disposition", "attachment; filename=products.xlsx");
    res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.send(buffer);
});

exports.exportJSON = asyncHandler(async (req, res) => {
    const products = await productService.listForExport();
    res.setHeader("Content-Disposition", "attachment; filename=products.json");
    res.json(products);
});

exports.exportXML = asyncHandler(async (req, res) => {
    const products = await productService.listForExport();
    res.setHeader("Content-Disposition", "attachment; filename=products.xml");
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.send(fileService.xmlString(products));
});
