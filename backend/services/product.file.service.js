const path = require("path");
const XLSX = require("xlsx");
const { XMLParser, XMLBuilder } = require("fast-xml-parser");
const AppError = require("../utils/AppError");
const productService = require("./product.service");

function rowsFromExcel(buffer) {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!sheet) {
        throw new AppError("File Excel không có sheet dữ liệu");
    }

    return XLSX.utils.sheet_to_json(sheet, { defval: "" });
}

function rowsFromJson(buffer) {
    let data;

    try {
        data = JSON.parse(buffer.toString("utf8"));
    } catch (error) {
        throw new AppError("File JSON không hợp lệ");
    }

    if (Array.isArray(data)) return data;
    if (Array.isArray(data.products)) return data.products;
    throw new AppError("JSON phải là mảng sản phẩm hoặc object có khóa products");
}

function rowsFromXml(buffer) {
    const parser = new XMLParser({
        ignoreAttributes: true,
        trimValues: true
    });

    let parsed;

    try {
        parsed = parser.parse(buffer.toString("utf8"));
    } catch (error) {
        throw new AppError("File XML không hợp lệ");
    }

    let list = parsed?.products?.product ?? parsed?.product;
    if (!list) return [];
    if (!Array.isArray(list)) list = [list];
    return list;
}

function parseUpload(file) {
    if (!file) {
        throw new AppError("Vui lòng chọn file");
    }

    const ext = path.extname(file.originalname).toLowerCase();

    if (ext === ".xlsx" || ext === ".xls") return rowsFromExcel(file.buffer);
    if (ext === ".json") return rowsFromJson(file.buffer);
    if (ext === ".xml") return rowsFromXml(file.buffer);

    throw new AppError("Chỉ hỗ trợ file Excel, JSON và XML");
}

async function importFile(file) {
    const rows = parseUpload(file).filter((row) => {
        return Object.values(row).some((value) => String(value ?? "").trim() !== "");
    });

    const importedCount = await productService.importRows(rows);
    return importedCount;
}

function workbookBuffer(rows) {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");

    return XLSX.write(workbook, {
        type: "buffer",
        bookType: "xlsx"
    });
}

function xmlString(rows) {
    const builder = new XMLBuilder({
        format: true,
        ignoreAttributes: true
    });

    const body = builder.build({
        products: {
            product: rows
        }
    });

    return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
}

module.exports = {
    importFile,
    workbookBuffer,
    xmlString
};
