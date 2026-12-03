const COLUMNS = [
    ["ProductID", "Mã SP"],
    ["PathImage", "Hình ảnh"],
    ["ProductName", "Tên sản phẩm"],
    ["ProductType", "Loại"],
    ["Price", "Giá bán"],
    ["Quantity", "Tồn kho"],
    ["Unit", "ĐVT"],
    ["Description", "Mô tả"],
    ["CreateDate", "Ngày tạo"],
    ["UpdateDate", "Cập nhật"]
];

const state = {
    page: 1,
    limit: 10,
    selected: new Set(),
    mode: "create",
    editing: null,
    pendingDelete: null
};

function visibleColumns() {
    try {
        const saved = JSON.parse(localStorage.getItem("product-columns") || "null");
        if (!Array.isArray(saved) || saved.length === 0) {
            return COLUMNS.map(([key]) => key);
        }
        return saved;
    } catch (e) {
        localStorage.removeItem("product-columns");
        return COLUMNS.map(([key]) => key);
    }
}

function setVisibleColumns(keys) {
    localStorage.setItem("product-columns", JSON.stringify(keys));
}

function columnChecks() {
    const el = document.getElementById("column-toggles");
    if (!el) return;
    const visible = new Set(visibleColumns());
    const countEl = document.getElementById("col-dropdown-count");
    if (countEl) {
        countEl.textContent = `(${visible.size}/${COLUMNS.length})`;
    }
    el.innerHTML = COLUMNS.map(([key, label]) => {
        const isChecked = visible.has(key);
        return `
            <label class="col-dropdown-item ${isChecked ? "active" : ""}" title="${isChecked ? "Bấm để ẩn cột " + label : "Bấm để hiện cột " + label}">
                <input type="checkbox" value="${key}" ${isChecked ? "checked" : ""}>
                <span>${label}</span>
            </label>
        `;
    }).join("");
}

function queryString() {
    const keywordEl = document.getElementById("keyword");
    const minPriceEl = document.getElementById("min-price");
    const maxPriceEl = document.getElementById("max-price");
    const params = new URLSearchParams({
        page: state.page,
        limit: state.limit,
        keyword: keywordEl ? keywordEl.value.trim() : "",
        minPrice: minPriceEl ? minPriceEl.value : "",
        maxPrice: maxPriceEl ? maxPriceEl.value : ""
    });
    return params.toString();
}

const FALLBACK_IMG = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%23e6eee9'/%3E%3Cpath d='M25 28h30a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='34' cy='37' r='3.5' fill='%230f6e56'/%3E%3Cpath d='M22 48l12-10 10 9 6-5 9 8' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

function updateSelectedUI() {
    const badge = document.getElementById("selected-count-badge");
    const count = state.selected.size;
    const btnDelete = document.getElementById("delete-selected");
    const btnCopy = document.getElementById("copy-selected");

    if (badge) {
        if (count > 0) {
            badge.classList.add("has-selected");
            badge.innerHTML = `Đã chọn: <strong>${count}</strong> sản phẩm`;
        } else {
            badge.classList.remove("has-selected");
            badge.innerHTML = `Chưa chọn sản phẩm nào`;
        }
    }

    if (btnDelete) {
        btnDelete.textContent = count > 1 ? `Xóa (${count}) sản phẩm (Alt+D)` : `Xóa sản phẩm (Alt+D)`;
    }
    if (btnCopy) {
        btnCopy.textContent = count > 1 ? `Sao chép (${count}) đã chọn` : `Sao chép đã chọn`;
    }
}

function cell(product, key) {
    if (key === "ProductID") {
        return `<div style="text-align: center;"><span class="badge-code" style="cursor: pointer;" title="Bấm để xem chi tiết" onclick="openDetail('${escapeHtml(product.ProductID)}')">${escapeHtml(product.ProductID)}</span></div>`;
    }

    if (key === "PathImage") {
        const imgSrc = product.PathImage ? escapeHtml(product.PathImage) : FALLBACK_IMG;
        return `
            <div class="table-thumb-wrap">
                <img class="table-thumb" 
                     src="${imgSrc}" 
                     alt="${escapeHtml(product.ProductName)}" 
                     loading="eager"
                     referrerpolicy="no-referrer"
                     crossorigin="anonymous"
                     onerror="this.onerror=null; this.src='${FALLBACK_IMG}';"
                     title="Bấm để xem chi tiết: ${escapeHtml(product.ProductName)}" 
                     onclick="openDetail('${escapeHtml(product.ProductID)}')">
            </div>
        `;
    }

    if (key === "ProductName") {
        return `<span class="product-title-cell" title="Bấm để xem chi tiết" style="cursor: pointer;" onclick="openDetail('${escapeHtml(product.ProductID)}')">${escapeHtml(product.ProductName)}</span>`;
    }

    if (key === "ProductType") {
        return `<div style="text-align: center;"><span class="type-badge">${escapeHtml(product.ProductType || "Chưa phân loại")}</span></div>`;
    }

    if (key === "Price") {
        return `<div style="text-align: right;"><span class="price-cell">${money(product.Price)}</span></div>`;
    }

    if (key === "Quantity") {
        const qty = Number(product.Quantity || 0);
        const unit = escapeHtml(product.Unit || "sp");
        let badgeHtml = "";
        if (qty <= 0) {
            badgeHtml = `<span class="stock-badge stock-out">Hết hàng</span>`;
        } else if (qty <= 15) {
            badgeHtml = `<span class="stock-badge stock-low" title="Sắp hết hàng">Còn ${qty} ${unit}</span>`;
        } else {
            badgeHtml = `<span class="stock-badge stock-in">Còn ${qty} ${unit}</span>`;
        }
        return `<div style="text-align: center;">${badgeHtml}</div>`;
    }

    if (key === "Unit") {
        return `<div style="text-align: center;"><span class="muted">${escapeHtml(product.Unit || "-")}</span></div>`;
    }

    if (key === "Description") {
        return `<div class="desc-cell" title="${escapeHtml(product.Description || "")}">${escapeHtml(product.Description || "—")}</div>`;
    }

    if (key === "CreateDate" || key === "UpdateDate") {
        return `<div class="date-cell" style="text-align: center;">${formatDate(product[key])}</div>`;
    }

    return escapeHtml(product[key] ?? "");
}

async function loadProducts() {
    const tableWrap = document.getElementById("product-table");
    if (!tableWrap) return;
    
    let data;
    try {
        data = await api(`/products?${queryString()}`);
    } catch (err) {
        tableWrap.innerHTML = `<div class="empty" style="color: var(--danger);">Không tải được dữ liệu: ${escapeHtml(err.message)}</div>`;
        return;
    }

    const visible = new Set(visibleColumns());
    const head = COLUMNS.filter(([key]) => visible.has(key))
        .map(([key, label]) => {
            const cls = key === "ProductName" ? "col-product-name" : (key === "Description" ? "wrap" : "");
            return `<th class="${cls}">${label}</th>`;
        })
        .join("");

    const rows = (data.products || []).map((product) => {
        const checked = state.selected.has(product.ProductID) ? "checked" : "";
        const rowSelected = checked ? "selected-row" : "";
        const cols = COLUMNS.filter(([key]) => visible.has(key)).map(([key]) => {
            const cls = key === "ProductName" ? "col-product-name" : (key === "Description" ? "wrap" : "");
            return `<td class="${cls}">${cell(product, key)}</td>`;
        }).join("");

        return `
            <tr class="product-row ${rowSelected}" id="row-${product.ProductID}" data-id="${product.ProductID}" title="Click để chọn, click đúp để xem chi tiết">
                <td style="text-align: center; width: 44px;">
                    <input class="row-check" type="checkbox" value="${product.ProductID}" ${checked} style="cursor: pointer; width: 17px; height: 17px;">
                </td>
                ${cols}
                <td class="row-actions-cell" style="text-align: center; white-space: nowrap;">
                    <button class="btn-row-action btn-row-view" type="button" title="Xem chi tiết" onclick="event.stopPropagation(); openDetail('${escapeHtml(product.ProductID)}')">Xem</button>
                    <button class="btn-row-action btn-row-edit" type="button" title="Sửa sản phẩm" onclick="event.stopPropagation(); openEdit('${escapeHtml(product.ProductID)}')">Sửa</button>
                    <button class="btn-row-action btn-row-delete" type="button" title="Xóa sản phẩm" onclick="event.stopPropagation(); openDelete('${escapeHtml(product.ProductID)}')">Xóa</button>
                </td>
            </tr>
        `;
    }).join("");

    tableWrap.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th style="text-align: center; width: 44px;">
                        <input id="check-all" type="checkbox" title="Chọn tất cả" style="cursor: pointer; width: 17px; height: 17px;">
                    </th>
                    ${head}
                    <th style="text-align: center; min-width: 140px; white-space: nowrap;">Thao tác</th>
                </tr>
            </thead>
            <tbody>${rows || `<tr><td colspan="15" class="empty">Không tìm thấy sản phẩm nào phù hợp.</td></tr>`}</tbody>
        </table>
    `;

    const pageLabel = document.getElementById("page-label");
    if (pageLabel) {
        pageLabel.textContent = `Trang ${data.currentPage || 1}/${data.totalPages || 1} · Tổng ${data.totalProducts || 0} sản phẩm`;
    }
    const prevBtn = document.getElementById("prev-page");
    if (prevBtn) prevBtn.disabled = (data.currentPage || 1) <= 1;
    const nextBtn = document.getElementById("next-page");
    if (nextBtn) nextBtn.disabled = (data.currentPage || 1) >= (data.totalPages || 1);

    updateSelectedUI();

    // Checkbox sự kiện
    document.querySelectorAll(".row-check").forEach((input) => {
        input.addEventListener("change", (e) => {
            e.stopPropagation();
            const tr = document.getElementById(`row-${input.value}`);
            if (input.checked) {
                state.selected.add(input.value);
                if (tr) tr.classList.add("selected-row");
            } else {
                state.selected.delete(input.value);
                if (tr) tr.classList.remove("selected-row");
            }
            updateSelectedUI();
        });
    });

    // Click vào cả dòng để chọn hoặc bỏ chọn (tiện lợi)
    document.querySelectorAll(".product-row").forEach((tr) => {
        const id = tr.dataset.id;
        tr.addEventListener("click", (e) => {
            if (e.target.classList.contains("row-check") || e.target.classList.contains("table-thumb") || e.target.classList.contains("badge-code") || e.target.classList.contains("product-title-cell")) return;
            const input = tr.querySelector(".row-check");
            if (input) {
                input.checked = !input.checked;
                if (input.checked) {
                    state.selected.add(id);
                    tr.classList.add("selected-row");
                } else {
                    state.selected.delete(id);
                    tr.classList.remove("selected-row");
                }
                updateSelectedUI();
            }
        });

        // Click đúp vào dòng để mở xem chi tiết
        tr.addEventListener("dblclick", () => {
            openDetail(id);
        });
    });

    // Check all checkbox
    const checkAll = document.getElementById("check-all");
    if (checkAll) {
        checkAll.addEventListener("change", () => {
            document.querySelectorAll(".row-check").forEach((input) => {
                input.checked = checkAll.checked;
                const tr = document.getElementById(`row-${input.value}`);
                if (checkAll.checked) {
                    state.selected.add(input.value);
                    if (tr) tr.classList.add("selected-row");
                } else {
                    state.selected.delete(input.value);
                    if (tr) tr.classList.remove("selected-row");
                }
            });
            updateSelectedUI();
        });
    }
}

function formPayload(form) {
    return {
        ProductID: form.ProductID.value.trim(),
        ProductName: form.ProductName.value.trim(),
        PathImage: form.PathImage.value.trim(),
        ProductType: form.ProductType.value.trim(),
        Quantity: form.Quantity.value,
        Unit: form.Unit.value.trim(),
        Price: form.Price.value,
        Description: form.Description.value.trim(),
        CreateDate: form.CreateDate.value ? new Date(form.CreateDate.value).toISOString() : undefined,
        category_id: form.category_id.value
    };
}

function validateClient(payload, isCreate) {
    if (isCreate && !payload.ProductID) return "Mã sản phẩm là bắt buộc";
    if (payload.ProductID && payload.ProductID.length > 50) return "Mã sản phẩm tối đa 50 ký tự";
    if (!payload.ProductName) return "Tên sản phẩm là bắt buộc";
    if (!Number.isInteger(Number(payload.Quantity)) || Number(payload.Quantity) < 0) {
        return "Số lượng phải là số nguyên không âm";
    }
    if (!Number.isFinite(Number(payload.Price)) || Number(payload.Price) < 0) {
        return "Giá sản phẩm phải là số không âm";
    }
    return "";
}

function openForm(title) {
    document.getElementById("form-title").textContent = title;
    document.getElementById("form-error").textContent = "";
    const dlg = document.getElementById("product-dialog");
    if (dlg) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
    }
}
window.openForm = openForm;

function openCreate() {
    const form = document.getElementById("product-form");
    if (form) form.reset();
    state.mode = "create";
    if (form && form.ProductID) form.ProductID.readOnly = false;
    if (form && form.CreateDate) form.CreateDate.readOnly = false;
    if (form && form.UpdateDate) form.UpdateDate.value = "";
    openForm("Thêm sản phẩm mới");
}
window.openCreate = openCreate;

async function openEdit(id) {
    try {
        const product = await api(`/products/${encodeURIComponent(id)}`);
        const form = document.getElementById("product-form");
        state.mode = "edit";
        state.editing = product.ProductID;
        form.ProductID.value = product.ProductID;
        form.ProductID.readOnly = true;
        form.ProductName.value = product.ProductName || "";
        form.PathImage.value = product.PathImage || "";
        form.ProductType.value = product.ProductType || "";
        form.Quantity.value = product.Quantity;
        form.Unit.value = product.Unit || "";
        form.Price.value = product.Price;
        form.Description.value = product.Description || "";
        form.category_id.value = product.category_id || "";
        form.CreateDate.value = toLocal(product.CreateDate);
        form.CreateDate.readOnly = true;
        form.UpdateDate.value = formatDate(product.UpdateDate);
        openForm(`Cập nhật sản phẩm: ${product.ProductID}`);
    } catch (error) {
        toast(error.message, "err");
    }
}
window.openEdit = openEdit;

function toLocal(value) {
    if (!value) return "";
    const date = new Date(value);
    const pad = (number) => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function openDetail(id) {
    try {
        const product = await api(`/products/${encodeURIComponent(id)}`);
        const imgHtml = product.PathImage ? `
            <div style="text-align: center; margin-bottom: 16px;">
                <img src="${escapeHtml(product.PathImage)}" alt="${escapeHtml(product.ProductName)}" style="max-height: 220px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); object-fit: cover; max-width: 100%;">
            </div>
        ` : "";

        const detailList = COLUMNS.map(([key, label]) => {
            return `<p style="margin: 6px 0; font-size: 14.5px;"><strong>${label}:</strong> ${cell(product, key)}</p>`;
        }).join("");

        document.getElementById("detail-body").innerHTML = `
            ${imgHtml}
            <div class="stack" style="gap: 8px;">
                ${detailList}
                <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line);">
                    <a class="btn btn-small btn-ghost" href="${appPath("product")}?id=${encodeURIComponent(product.ProductID)}" target="_blank">Xem trên giao diện khách hàng &rarr;</a>
                </div>
            </div>
        `;
        const dlg = document.getElementById("detail-dialog");
        if (dlg) {
            if (typeof dlg.showModal === "function") dlg.showModal();
            else dlg.setAttribute("open", "");
        }
    } catch (error) {
        toast(error.message, "err");
    }
}
window.openDetail = openDetail;

async function saveProduct() {
    const form = document.getElementById("product-form");
    const payload = formPayload(form);
    const message = validateClient(payload, state.mode === "create");
    if (message) {
        document.getElementById("form-error").textContent = message;
        return;
    }

    if (state.mode === "create") {
        await api("/products", { method: "POST", body: payload });
        toast("Thêm sản phẩm thành công");
    } else {
        delete payload.ProductID;
        delete payload.CreateDate;
        await api(`/products/${encodeURIComponent(state.editing)}`, {
            method: "PUT",
            body: payload
        });
        toast("Cập nhật sản phẩm thành công");
    }

    const dlg = document.getElementById("product-dialog");
    if (dlg) {
        if (typeof dlg.close === "function") dlg.close();
        else dlg.removeAttribute("open");
    }
    await loadProducts();
}

function confirmDelete(ids) {
    if (!ids.length) {
        toast("Hãy chọn ít nhất một sản phẩm cần xóa", "err");
        return;
    }
    state.pendingDelete = ids;
    document.getElementById("confirm-text").textContent = `Bạn có chắc muốn xóa ${ids.length} sản phẩm đã chọn khỏi cơ sở dữ liệu? Thao tác này không thể hoàn tác.`;
    const dlg = document.getElementById("confirm-dialog");
    if (dlg) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
    }
}
window.confirmDelete = confirmDelete;

async function copySelected() {
    const ids = [...state.selected];
    if (!ids.length) {
        toast("Hãy chọn các sản phẩm cần sao chép qua checkbox hoặc click chọn dòng", "err");
        return;
    }
    await api("/products/copy-multiple", { method: "POST", body: { ids } });
    state.selected.clear();
    toast(`Đã sao chép thành công ${ids.length} sản phẩm`);
    await loadProducts();
}
window.copySelected = copySelected;

function openDelete(id) {
    if (!id) return;
    state.selected.clear();
    state.selected.add(id);
    updateSelectedUI();
    confirmDelete([id]);
}
window.openDelete = openDelete;

function closeTop() {
    ["confirm-dialog", "product-dialog", "detail-dialog"].forEach((id) => {
        const dialog = document.getElementById(id);
        if (dialog && dialog.open) {
            if (typeof dialog.close === "function") dialog.close();
            else dialog.removeAttribute("open");
        }
    });
}
window.closeTop = closeTop;

// Các hàm xử lý 4 nút thao tác chính ở trên cùng bảng (Xem, Thêm, Sửa, Xóa)
function handleTopView() {
    const ids = [...state.selected];
    if (ids.length === 0) {
        // Tự động lấy sản phẩm đầu tiên hiển thị trên bảng
        const firstRow = document.querySelector(".product-row");
        if (firstRow && firstRow.dataset.id) {
            const firstId = firstRow.dataset.id;
            state.selected.add(firstId);
            firstRow.classList.add("selected-row");
            const chk = firstRow.querySelector(".row-check");
            if (chk) chk.checked = true;
            updateSelectedUI();
            openDetail(firstId);
            return;
        }
        toast("Chưa có sản phẩm nào trên bảng để xem", "err");
        return;
    }
    openDetail(ids[0]);
}
window.handleTopView = handleTopView;

function handleTopEdit() {
    const ids = [...state.selected];
    if (ids.length === 0) {
        // Tự động lấy sản phẩm đầu tiên hiển thị trên bảng
        const firstRow = document.querySelector(".product-row");
        if (firstRow && firstRow.dataset.id) {
            const firstId = firstRow.dataset.id;
            state.selected.add(firstId);
            firstRow.classList.add("selected-row");
            const chk = firstRow.querySelector(".row-check");
            if (chk) chk.checked = true;
            updateSelectedUI();
            openEdit(firstId);
            return;
        }
        toast("Chưa có sản phẩm nào trên bảng để sửa", "err");
        return;
    }
    if (ids.length > 1) {
        toast("Vui lòng chỉ chọn đúng 1 sản phẩm để sửa", "err");
        return;
    }
    openEdit(ids[0]);
}
window.handleTopEdit = handleTopEdit;

function handleTopDelete() {
    const ids = [...state.selected];
    if (ids.length === 0) {
        const firstRow = document.querySelector(".product-row");
        if (firstRow && firstRow.dataset.id) {
            const firstId = firstRow.dataset.id;
            state.selected.add(firstId);
            firstRow.classList.add("selected-row");
            const chk = firstRow.querySelector(".row-check");
            if (chk) chk.checked = true;
            updateSelectedUI();
            confirmDelete([firstId]);
            return;
        }
        toast("Hãy chọn ít nhất một sản phẩm cần xóa", "err");
        return;
    }
    confirmDelete(ids);
}
window.handleTopDelete = handleTopDelete;

function handleTopCopy() {
    const ids = [...state.selected];
    if (ids.length === 0) {
        const firstRow = document.querySelector(".product-row");
        if (firstRow && firstRow.dataset.id) {
            const firstId = firstRow.dataset.id;
            state.selected.add(firstId);
            firstRow.classList.add("selected-row");
            const chk = firstRow.querySelector(".row-check");
            if (chk) chk.checked = true;
            updateSelectedUI();
        }
    }
    copySelected().catch((err) => toast(err.message, "err"));
}
window.handleTopCopy = handleTopCopy;

function selectAllColumns() {
    const allKeys = COLUMNS.map(([key]) => key);
    setVisibleColumns(allKeys);
    columnChecks();
    loadProducts().catch((error) => toast(error.message, "err"));
    toast("Đã hiển thị tất cả các cột");
}
window.selectAllColumns = selectAllColumns;

function resetColumns() {
    localStorage.removeItem("product-columns");
    columnChecks();
    loadProducts().catch((error) => toast(error.message, "err"));
    toast("Đã khôi phục cài đặt cột mặc định");
}
window.resetColumns = resetColumns;

async function loadCategories() {
    try {
        const categories = await api("/categories");
        const select = document.getElementById("category_id");
        if (select) {
            select.innerHTML = `<option value="">Không gán danh mục</option>` +
                categories.map((item) => `<option value="${item.category_id}">${item.name}</option>`).join("");
        }
        const typeList = document.getElementById("type-list");
        if (typeList) {
            typeList.innerHTML = categories
                .map((item) => `<option value="${item.name}"></option>`)
                .join("");
        }
    } catch (e) {
        console.error("Không tải được danh mục:", e);
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    if (!requireAdmin()) return;
    columnChecks();

    // Xử lý nút Dropdown hiển thị cột
    const colDropdownBtn = document.getElementById("col-dropdown-btn");
    const colDropdownWrapper = document.getElementById("col-dropdown-wrapper");
    if (colDropdownBtn && colDropdownWrapper) {
        colDropdownBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            colDropdownWrapper.classList.toggle("open");
            const isOpen = colDropdownWrapper.classList.contains("open");
            colDropdownBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        document.addEventListener("click", (e) => {
            if (!colDropdownWrapper.contains(e.target)) {
                colDropdownWrapper.classList.remove("open");
                colDropdownBtn.setAttribute("aria-expanded", "false");
            }
        });
    }

    const btnColSelectAll = document.getElementById("btn-col-select-all");
    if (btnColSelectAll) {
        btnColSelectAll.addEventListener("click", selectAllColumns);
    }

    const btnColReset = document.getElementById("btn-col-reset");
    if (btnColReset) {
        btnColReset.addEventListener("click", resetColumns);
    }

    const columnToggles = document.getElementById("column-toggles");
    if (columnToggles) {
        columnToggles.addEventListener("change", () => {
            const checkedInputs = [...document.querySelectorAll("#column-toggles input:checked")];
            const keys = checkedInputs.map((input) => input.value);
            if (!keys.length) {
                toast("Cần hiển thị ít nhất một cột", "err");
                columnChecks();
                return;
            }
            setVisibleColumns(keys);
            
            // Cập nhật số lượng cột đang hiển thị trên nút dropdown
            const countEl = document.getElementById("col-dropdown-count");
            if (countEl) {
                countEl.textContent = `(${keys.length}/${COLUMNS.length})`;
            }

            // Cập nhật active class cho từng item
            document.querySelectorAll("#column-toggles .col-dropdown-item").forEach((item) => {
                const input = item.querySelector("input");
                if (input && input.checked) {
                    item.classList.add("active");
                } else if (item) {
                    item.classList.remove("active");
                }
            });

            loadProducts().catch((error) => toast(error.message, "err"));
        });
    }

    const searchForm = document.getElementById("search-form");
    if (searchForm) {
        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            state.page = 1;
            loadProducts().catch((error) => toast(error.message, "err"));
        });
    }

    const pageSize = document.getElementById("page-size");
    if (pageSize) {
        pageSize.addEventListener("change", (event) => {
            state.limit = Number(event.target.value);
            state.page = 1;
            loadProducts();
        });
    }

    const prevPage = document.getElementById("prev-page");
    if (prevPage) {
        prevPage.addEventListener("click", () => {
            state.page -= 1;
            loadProducts();
        });
    }

    const nextPage = document.getElementById("next-page");
    if (nextPage) {
        nextPage.addEventListener("click", () => {
            state.page += 1;
            loadProducts();
        });
    }

    // 4 nút thao tác chính ở trên cùng bảng: Xem, Thêm, Sửa, Xóa (+ Sao chép)
    const addBtn = document.getElementById("add-btn");
    if (addBtn) addBtn.addEventListener("click", openCreate);

    const btnTopView = document.getElementById("btn-top-view");
    if (btnTopView) btnTopView.addEventListener("click", handleTopView);

    const btnTopEdit = document.getElementById("btn-top-edit");
    if (btnTopEdit) btnTopEdit.addEventListener("click", handleTopEdit);

    const deleteBtn = document.getElementById("delete-selected");
    if (deleteBtn) deleteBtn.addEventListener("click", handleTopDelete);

    const copyBtn = document.getElementById("copy-selected");
    if (copyBtn) copyBtn.addEventListener("click", handleTopCopy);

    const productForm = document.getElementById("product-form");
    if (productForm) {
        productForm.addEventListener("submit", (event) => {
            event.preventDefault();
            saveProduct().catch((error) => {
                const errEl = document.getElementById("form-error");
                if (errEl) errEl.textContent = error.message;
            });
        });
    }

    const confirmOk = document.getElementById("confirm-ok");
    if (confirmOk) {
        confirmOk.addEventListener("click", async () => {
            try {
                const ids = state.pendingDelete || [];
                if (ids.length === 1) {
                    await api(`/products/${encodeURIComponent(ids[0])}`, { method: "DELETE" });
                } else {
                    await api("/products/delete-multiple", { method: "POST", body: { ids } });
                }
                ids.forEach((id) => state.selected.delete(id));
                const confirmDlg = document.getElementById("confirm-dialog");
                if (confirmDlg) {
                    if (typeof confirmDlg.close === "function") confirmDlg.close();
                    else confirmDlg.removeAttribute("open");
                }
                toast("Xóa sản phẩm thành công");
                await loadProducts();
            } catch (error) {
                toast(error.message, "err");
            }
        });
    }

    const importFile = document.getElementById("import-file");
    if (importFile) {
        importFile.addEventListener("change", async (event) => {
            const file = event.target.files[0];
            event.target.value = "";
            if (!file) return;
            const body = new FormData();
            body.append("file", file);
            try {
                const data = await api("/product-files/import", { method: "POST", body });
                toast(`${data.message}: ${data.importedCount} dòng`);
                await loadProducts();
            } catch (error) {
                toast(error.message, "err");
            }
        });
    }

    const exportExcel = document.getElementById("export-excel");
    if (exportExcel) {
        exportExcel.addEventListener("click", () => {
            downloadFile("/product-files/export-excel", "products.xlsx")
                .then(() => toast("Đã xuất Excel thành công"))
                .catch((error) => toast(error.message, "err"));
        });
    }
    const exportJson = document.getElementById("export-json");
    if (exportJson) {
        exportJson.addEventListener("click", () => {
            downloadFile("/product-files/export-json", "products.json")
                .then(() => toast("Đã xuất JSON thành công"))
                .catch((error) => toast(error.message, "err"));
        });
    }
    const exportXml = document.getElementById("export-xml");
    if (exportXml) {
        exportXml.addEventListener("click", () => {
            downloadFile("/product-files/export-xml", "products.xml")
                .then(() => toast("Đã xuất XML thành công"))
                .catch((error) => toast(error.message, "err"));
        });
    }

    // Đóng khi click ngoài backdrop
    document.querySelectorAll("dialog").forEach((dlg) => {
        dlg.addEventListener("click", (e) => {
            const rect = dlg.getBoundingClientRect();
            const isInDialog = (
                rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
                rect.left <= e.clientX && e.clientX <= rect.left + rect.width
            );
            if (!isInDialog) {
                if (typeof dlg.close === "function") dlg.close();
                else dlg.removeAttribute("open");
            }
        });
    });

    // Phím tắt nhanh
    document.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        if (event.key === "Escape") {
            closeTop();
            return;
        }
        if (!event.altKey) return;
        if (key === "n") {
            event.preventDefault();
            openCreate();
        } else if (key === "s") {
            event.preventDefault();
            const pDlg = document.getElementById("product-dialog");
            if (pDlg && pDlg.open) {
                saveProduct().catch((error) => {
                    const errEl = document.getElementById("form-error");
                    if (errEl) errEl.textContent = error.message;
                });
            }
        } else if (key === "f") {
            event.preventDefault();
            const kw = document.getElementById("keyword");
            if (kw) kw.focus();
        } else if (key === "e") {
            event.preventDefault();
            handleTopEdit();
        } else if (key === "d") {
            event.preventDefault();
            handleTopDelete();
        } else if (key === "i") {
            event.preventDefault();
            const imp = document.getElementById("import-file");
            if (imp) imp.click();
        } else if (key === "x") {
            event.preventDefault();
            const exp = document.getElementById("export-excel");
            if (exp) exp.click();
        } else if (key === "h") {
            event.preventDefault();
            closeTop();
            toast("Phím tắt: Alt+N (Thêm), Alt+S (Lưu), Alt+E (Sửa), Alt+D (Xóa), Alt+V (Xem), Alt+C (Sao chép), Alt+F (Tìm), Alt+H/Esc (Đóng)");
        } else if (key === "v") {
            event.preventDefault();
            handleTopView();
        } else if (key === "c") {
            event.preventDefault();
            handleTopCopy();
        }
    });

    try {
        await loadCategories();
        await loadProducts();
    } catch (error) {
        toast(error.message, "err");
    }
});
