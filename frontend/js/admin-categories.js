async function loadCategories() {
    const categories = await api("/categories");
    document.getElementById("category-table").innerHTML = `
        <table class="compact-table">
            <thead>
                <tr>
                    <th>Mã</th>
                    <th style="text-align: left;">Tên danh mục</th>
                    <th style="text-align: left;">Mô tả</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${categories.map((item) => `
                    <tr>
                        <td style="text-align: center;"><span class="badge-code">#${item.category_id}</span></td>
                        <td style="font-weight: 650;">${escapeHtml(item.name)}</td>
                        <td class="wrap">${escapeHtml(item.description || "—")}</td>
                        <td style="text-align: center; white-space: nowrap;">
                            <button class="btn btn-small btn-soft" type="button" data-edit='${JSON.stringify(item).replaceAll("'", "&apos;")}'>Sửa</button>
                            <button class="btn btn-small btn-danger-outline" type="button" data-id="${item.category_id}">Xóa</button>
                        </td>
                    </tr>
                `).join("") || `<tr><td colspan="4" class="empty">Chưa có danh mục nào.</td></tr>`}
            </tbody>
        </table>
    `;

    document.querySelectorAll("[data-edit]").forEach((button) => {
        button.addEventListener("click", () => {
            const item = JSON.parse(button.dataset.edit);
            const form = document.getElementById("category-form");
            form.dataset.id = item.category_id;
            form.name.value = item.name;
            form.description.value = item.description || "";
            document.getElementById("cat-form-title").textContent = `Cập nhật danh mục #${item.category_id}`;
            form.name.focus();
        });
    });

    document.querySelectorAll("[data-id]").forEach((button) => {
        button.addEventListener("click", async () => {
            if (!confirm("Bạn có chắc muốn xóa danh mục này?")) return;
            try {
                const data = await api(`/categories/${button.dataset.id}`, { method: "DELETE" });
                toast(data.message);
                await loadCategories();
            } catch (error) {
                toast(error.message, "err");
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAdmin()) return;
    const form = document.getElementById("category-form");
    const resetBtn = document.getElementById("cat-reset-btn");

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            form.reset();
            delete form.dataset.id;
            document.getElementById("cat-form-title").textContent = "Thêm danh mục mới";
        });
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const body = {
            name: form.name.value.trim(),
            description: form.description.value.trim()
        };
        if (!body.name) {
            toast("Tên danh mục là bắt buộc", "err");
            return;
        }
        try {
            if (form.dataset.id) {
                await api(`/categories/${form.dataset.id}`, { method: "PUT", body });
                toast("Cập nhật danh mục thành công");
            } else {
                await api("/categories", { method: "POST", body });
                toast("Thêm danh mục thành công");
            }
            form.reset();
            delete form.dataset.id;
            document.getElementById("cat-form-title").textContent = "Thêm danh mục mới";
            await loadCategories();
        } catch (error) {
            toast(error.message, "err");
        }
    });

    loadCategories().catch((error) => toast(error.message, "err"));
});
