const db = require("../models");
const AppError = require("../utils/AppError");
const { IMPORT_FIELDS } = require("../utils/productFields");
const { scoreProduct, tokenize } = require("../utils/smartSearch");

const Product = db.product;
const { Op } = db.Sequelize;

function cleanText(value) {
    if (value === undefined || value === null) return null;
    const text = String(value).trim();
    return text === "" ? null : text;
}

function validateProduct(data, { requireId = false } = {}) {
    const errors = [];
    const product = {};

    if (requireId || data.ProductID !== undefined) {
        const id = cleanText(data.ProductID);
        if (!id) errors.push("Mã sản phẩm là bắt buộc");
        else if (id.length > 50) errors.push("Mã sản phẩm tối đa 50 ký tự");
        else product.ProductID = id;
    }

    if (data.ProductName !== undefined || requireId) {
        const name = cleanText(data.ProductName);
        if (!name) errors.push("Tên sản phẩm là bắt buộc");
        else if (name.length > 255) errors.push("Tên sản phẩm tối đa 255 ký tự");
        else product.ProductName = name;
    }

    if (data.PathImage !== undefined) {
        product.PathImage = cleanText(data.PathImage);
    }

    if (data.ProductType !== undefined) {
        const type = cleanText(data.ProductType);
        if (type && type.length > 100) errors.push("Loại sản phẩm tối đa 100 ký tự");
        else product.ProductType = type;
    }

    if (data.Quantity !== undefined || requireId) {
        const quantity = Number(data.Quantity);
        if (!Number.isInteger(quantity) || quantity < 0) {
            errors.push("Số lượng phải là số nguyên không âm");
        } else {
            product.Quantity = quantity;
        }
    }

    if (data.Unit !== undefined) {
        const unit = cleanText(data.Unit);
        if (unit && unit.length > 50) errors.push("Đơn vị tính tối đa 50 ký tự");
        else product.Unit = unit;
    }

    if (data.Price !== undefined || requireId) {
        const price = Number(data.Price);
        if (!Number.isFinite(price) || price < 0) {
            errors.push("Giá sản phẩm phải là số không âm");
        } else {
            product.Price = price;
        }
    }

    if (data.Description !== undefined) {
        product.Description = cleanText(data.Description);
    }

    if (data.category_id !== undefined) {
        if (data.category_id === null || data.category_id === "") {
            product.category_id = null;
        } else {
            const categoryId = Number(data.category_id);
            if (!Number.isInteger(categoryId)) errors.push("Danh mục không hợp lệ");
            else product.category_id = categoryId;
        }
    }

    if (errors.length > 0) {
        throw new AppError(errors.join(". "));
    }

    return product;
}

function parsePage(query) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    let limit = parseInt(query.limit, 10) || 10;

    if (!Number.isInteger(limit) || limit < 1) limit = 10;
    if (limit > 100) limit = 100;

    return { page, limit, offset: (page - 1) * limit };
}

function parsePriceBound(value, label) {
    if (value === undefined || value === null || value === "") return null;
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) {
        throw new AppError(`${label} không hợp lệ`);
    }
    return number;
}

function resolveSortOrder(sort) {
    if (sort === "price_asc") return [["Price", "ASC"]];
    if (sort === "price_desc") return [["Price", "DESC"]];
    if (sort === "name_asc") return [["ProductName", "ASC"]];
    return [["CreateDate", "DESC"]];
}

async function findAll(query) {
    const { page, limit, offset } = parsePage(query);
    const keyword = cleanText(query.keyword) || "";
    const and = [];

    if (query.productType) {
        and.push({ ProductType: query.productType });
    }

    if (query.categoryId) {
        const categoryId = Number(query.categoryId);
        if (!Number.isInteger(categoryId)) {
            throw new AppError("Danh mục không hợp lệ");
        }
        and.push({ category_id: categoryId });
    }

    const minPrice = parsePriceBound(query.minPrice, "Giá từ");
    const maxPrice = parsePriceBound(query.maxPrice, "Giá đến");

    if (minPrice !== null || maxPrice !== null) {
        const price = {};
        if (minPrice !== null) price[Op.gte] = minPrice;
        if (maxPrice !== null) price[Op.lte] = maxPrice;
        and.push({ Price: price });
    }

    const baseWhere = and.length ? { [Op.and]: and } : {};
    const order = resolveSortOrder(query.sort);

    if (!keyword) {
        const result = await Product.findAndCountAll({
            where: baseWhere,
            limit,
            offset,
            order,
            include: [{ model: db.category, attributes: ["category_id", "name"] }]
        });

        return {
            totalProducts: result.count,
            currentPage: page,
            totalPages: Math.max(Math.ceil(result.count / limit), 1),
            pageSize: limit,
            products: result.rows
        };
    }

    // Tìm kiếm thông minh: hỗ trợ không dấu tiếng Việt, tách từ và chịu lỗi gõ sai nhẹ
    const candidates = await Product.findAll({
        where: baseWhere,
        order,
        include: [{ model: db.category, attributes: ["category_id", "name"] }]
    });

    const scored = candidates
        .map((product) => ({
            product,
            score: scoreProduct(product, keyword, { useSynonyms: false })
        }))
        .filter((entry) => entry.score > 0);

    if (!query.sort || query.sort === "relevance") {
        scored.sort((a, b) => b.score - a.score);
    }

    const totalProducts = scored.length;
    const pagedRows = scored.slice(offset, offset + limit).map((entry) => entry.product);

    return {
        totalProducts,
        currentPage: page,
        totalPages: Math.max(Math.ceil(totalProducts / limit), 1),
        pageSize: limit,
        products: pagedRows
    };
}

async function suggest(queryText, limit = 6) {
    const keyword = cleanText(queryText) || "";
    if (!keyword) return [];

    const allProducts = await Product.findAll({
        attributes: ["ProductID", "ProductName", "PathImage", "ProductType", "Price", "Quantity", "Description"]
    });

    return allProducts
        .map((item) => ({
            product: item,
            score: scoreProduct(item, keyword, { useSynonyms: true })
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((entry) => ({
            ProductID: entry.product.ProductID,
            ProductName: entry.product.ProductName,
            PathImage: entry.product.PathImage,
            ProductType: entry.product.ProductType,
            Price: entry.product.Price,
            Quantity: entry.product.Quantity
        }));
}

async function recommendations(id, limit = 4) {
    const target = await findOne(id);
    const others = await Product.findAll({
        where: { ProductID: { [Op.ne]: target.ProductID } },
        include: [{ model: db.category, attributes: ["category_id", "name"] }]
    });

    const targetTokens = new Set(tokenize(`${target.ProductName} ${target.ProductType || ""} ${target.Description || ""}`));
    const targetPrice = Number(target.Price) || 1;

    const ranked = others.map((candidate) => {
        let score = 0;
        if (target.category_id && candidate.category_id === target.category_id) score += 40;
        if (target.ProductType && candidate.ProductType === target.ProductType) score += 30;

        const candTokens = tokenize(`${candidate.ProductName} ${candidate.Description || ""}`);
        candTokens.forEach((t) => {
            if (t.length >= 2 && targetTokens.has(t)) score += 6;
        });

        const priceDiffRatio = Math.abs(Number(candidate.Price) - targetPrice) / Math.max(targetPrice, 1);
        if (priceDiffRatio <= 0.4) score += 15;
        else if (priceDiffRatio <= 0.8) score += 8;

        if (candidate.Quantity > 0) score += 5;

        return { product: candidate, score };
    });

    return ranked
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((entry) => entry.product);
}

async function findOne(id) {
    const product = await Product.findByPk(id, {
        include: [{ model: db.category, attributes: ["category_id", "name"] }]
    });

    if (!product) {
        throw new AppError("Không tìm thấy sản phẩm", 404);
    }

    return product;
}

async function create(body) {
    const data = validateProduct(body, { requireId: true });
    const existed = await Product.findByPk(data.ProductID);

    if (existed) {
        throw new AppError("Mã sản phẩm đã tồn tại");
    }

    if (data.category_id) {
        const category = await db.category.findByPk(data.category_id);
        if (!category) throw new AppError("Danh mục không tồn tại");
    }

    const now = new Date();
    data.CreateDate = body.CreateDate ? new Date(body.CreateDate) : now;
    data.UpdateDate = now;

    if (Number.isNaN(data.CreateDate.getTime())) {
        throw new AppError("Ngày tạo không hợp lệ");
    }

    return Product.create(data);
}

async function update(id, body) {
    const product = await findOne(id);
    const data = validateProduct(body, { requireId: false });

    if (data.category_id) {
        const category = await db.category.findByPk(data.category_id);
        if (!category) throw new AppError("Danh mục không tồn tại");
    }

    data.UpdateDate = new Date();
    await product.update(data);
    return findOne(id);
}

async function remove(id) {
    const product = await findOne(id);
    await product.destroy();
}

async function removeMany(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
        throw new AppError("Danh sách mã sản phẩm không hợp lệ");
    }

    const deletedCount = await Product.destroy({
        where: { ProductID: { [Op.in]: ids.map(String) } }
    });

    return deletedCount;
}

function buildCopyId(sourceId, used) {
    let number = 1;
    let id = "";

    do {
        const suffix = `-COPY${number}`;
        id = `${String(sourceId).slice(0, 50 - suffix.length)}${suffix}`;
        number += 1;
    } while (used.has(id) && number < 10000);

    if (used.has(id)) {
        throw new AppError("Không tạo được mã sản phẩm mới");
    }

    used.add(id);
    return id;
}

async function reserveCopyId(sourceId, used) {
    let id = buildCopyId(sourceId, used);

    while (await Product.findByPk(id)) {
        id = buildCopyId(sourceId, used);
    }

    return id;
}

function toCopyData(product, newId) {
    const data = product.toJSON();
    const name = `${data.ProductName} - Bản sao`;

    return {
        ProductID: newId,
        ProductName: name.slice(0, 255),
        PathImage: data.PathImage,
        ProductType: data.ProductType,
        Quantity: data.Quantity,
        Unit: data.Unit,
        Price: data.Price,
        Description: data.Description,
        category_id: data.category_id,
        CreateDate: new Date(),
        UpdateDate: new Date()
    };
}

async function copyOne(id) {
    const product = await findOne(id);
    const used = new Set();
    const newId = await reserveCopyId(product.ProductID, used);
    return Product.create(toCopyData(product, newId));
}

async function copyMany(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
        throw new AppError("Danh sách mã sản phẩm không hợp lệ");
    }

    const products = await Product.findAll({
        where: { ProductID: { [Op.in]: ids.map(String) } }
    });

    if (products.length === 0) {
        throw new AppError("Không tìm thấy sản phẩm để sao chép", 404);
    }

    const used = new Set();
    const copies = [];

    for (const product of products) {
        const newId = await reserveCopyId(product.ProductID, used);
        copies.push(toCopyData(product, newId));
    }

    return Product.bulkCreate(copies);
}

function normalizeImportRow(row) {
    const product = {};

    IMPORT_FIELDS.forEach((field) => {
        if (row[field] !== undefined) product[field] = row[field];
    });

    return validateProduct(product, { requireId: true });
}

async function importRows(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
        throw new AppError("File không có dữ liệu sản phẩm hợp lệ");
    }

    const products = rows.map((row, index) => {
        try {
            return normalizeImportRow(row);
        } catch (error) {
            throw new AppError(`Dòng ${index + 1}: ${error.message}`);
        }
    });

    const ids = products.map((item) => item.ProductID);
    const duplicated = ids.filter((id, index) => ids.indexOf(id) !== index);

    if (duplicated.length > 0) {
        throw new AppError(`File có mã sản phẩm trùng: ${[...new Set(duplicated)].join(", ")}`);
    }

    const existed = await Product.findAll({
        where: { ProductID: { [Op.in]: ids } },
        attributes: ["ProductID"]
    });

    if (existed.length > 0) {
        throw new AppError(
            `Mã sản phẩm đã tồn tại: ${existed.map((item) => item.ProductID).join(", ")}`
        );
    }

    const now = new Date();
    products.forEach((item) => {
        item.CreateDate = now;
        item.UpdateDate = now;
    });

    const result = await Product.bulkCreate(products, { validate: true });
    return result.length;
}

async function listForExport() {
    return Product.findAll({
        attributes: [
            "ProductID",
            "ProductName",
            "PathImage",
            "ProductType",
            "Quantity",
            "Unit",
            "Price",
            "Description",
            "CreateDate",
            "UpdateDate"
        ],
        order: [["ProductID", "ASC"]],
        raw: true
    });
}

module.exports = {
    findAll,
    suggest,
    recommendations,
    findOne,
    create,
    update,
    remove,
    removeMany,
    copyOne,
    copyMany,
    importRows,
    listForExport,
    validateProduct
};
