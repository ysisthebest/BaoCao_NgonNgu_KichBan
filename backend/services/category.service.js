const db = require("../models");
const AppError = require("../utils/AppError");

const Category = db.category;

function clean(value) {
    if (value === undefined || value === null) return "";
    return String(value).trim();
}

async function findAll() {
    return Category.findAll({ order: [["name", "ASC"]] });
}

async function create(body) {
    const name = clean(body.name);
    const description = clean(body.description);

    if (!name) throw new AppError("Tên danh mục là bắt buộc");
    if (name.length > 100) throw new AppError("Tên danh mục tối đa 100 ký tự");

    const existed = await Category.findOne({ where: { name } });
    if (existed) throw new AppError("Tên danh mục đã tồn tại");

    const now = new Date();
    return Category.create({
        name,
        description: description || null,
        created_at: now,
        updated_at: now
    });
}

async function update(id, body) {
    const category = await Category.findByPk(id);
    if (!category) throw new AppError("Không tìm thấy danh mục", 404);

    const name = clean(body.name);
    const description = clean(body.description);

    if (!name) throw new AppError("Tên danh mục là bắt buộc");
    if (name.length > 100) throw new AppError("Tên danh mục tối đa 100 ký tự");

    const existed = await Category.findOne({ where: { name } });
    if (existed && existed.category_id !== category.category_id) {
        throw new AppError("Tên danh mục đã tồn tại");
    }

    await category.update({
        name,
        description: description || null,
        updated_at: new Date()
    });

    return category;
}

async function remove(id) {
    const category = await Category.findByPk(id);
    if (!category) throw new AppError("Không tìm thấy danh mục", 404);
    await category.destroy();
}

module.exports = {
    findAll,
    create,
    update,
    remove
};
