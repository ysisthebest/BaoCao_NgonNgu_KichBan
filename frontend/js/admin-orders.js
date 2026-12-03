const STATUS_LABEL = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    completed: "Hoàn tất",
    cancelled: "Đã hủy"
};

let allOrders = [];
let statusFilter = "";

function openAdminInvoice(orderId) {
    const order = allOrders.find((o) => Number(o.order_id) === Number(orderId));
    if (!order) return;

    document.getElementById("admin-invoice-title").textContent = `Hóa đơn #HD-${String(order.order_id).padStart(4, "0")}`;
    document.getElementById("admin-invoice-body").innerHTML = `
        <div class="invoice-meta">
            <div>
                <div><strong>Khách hàng:</strong> ${escapeHtml(order.customer_name)}</div>
                <div><strong>Số điện thoại:</strong> ${escapeHtml(order.phone)}</div>
                <div><strong>Địa chỉ:</strong> ${escapeHtml(order.address)}</div>
            </div>
            <div>
                <div><strong>Mã đơn hàng:</strong> #${order.order_id}</div>
                <div><strong>Ngày lập:</strong> ${escapeHtml(formatDate(order.created_at))}</div>
                <div><strong>Trạng thái:</strong> <span class="status-badge status-${escapeHtml(order.status)}">${escapeHtml(STATUS_LABEL[order.status] || order.status)}</span></div>
            </div>
        </div>
        ${order.note ? `<p class="muted" style="margin: 0 0 14px; font-size: 13.5px;"><strong>Ghi chú:</strong> ${escapeHtml(order.note)}</p>` : ""}
        <div class="table-wrap" style="border: 1px solid var(--line); border-radius: 10px;">
            <table class="compact-table">
                <thead>
                    <tr>
                        <th style="text-align: left;">Sản phẩm</th>
                        <th>Đơn giá</th>
                        <th>SL</th>
                        <th>Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    ${(order.order_items || []).map((item) => `
                        <tr>
                            <td class="wrap">${escapeHtml(item.product_name)}</td>
                            <td style="text-align: right;">${money(item.unit_price)}</td>
                            <td style="text-align: center;">${item.quantity}</td>
                            <td style="text-align: right; font-weight: 700;">${money(item.line_total)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
        <div style="display: flex; justify-content: flex-end; align-items: center; gap: 14px; margin-top: 16px;">
            <span class="muted">Tổng thanh toán:</span>
            <strong class="price" style="font-size: 22px;">${money(order.total_amount)}</strong>
        </div>
    `;

    const dlg = document.getElementById("admin-invoice-dialog");
    if (dlg) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
    }
}
window.openAdminInvoice = openAdminInvoice;

function renderOrders() {
    const filtered = statusFilter
        ? allOrders.filter((o) => o.status === statusFilter)
        : allOrders;

    document.getElementById("order-table").innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Mã</th>
                    <th style="text-align: left;">Khách hàng</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th style="text-align: left;">Sản phẩm đã đặt</th>
                    <th>Hóa đơn</th>
                </tr>
            </thead>
            <tbody>
                ${filtered.map((order) => `
                    <tr>
                        <td style="text-align: center;"><span class="badge-code">#${order.order_id}</span></td>
                        <td class="wrap">
                            <strong>${escapeHtml(order.customer_name)}</strong><br>
                            <span class="muted" style="font-size: 12.5px;">${escapeHtml(order.phone)}</span><br>
                            <span class="muted" style="font-size: 12.5px;">${escapeHtml(order.address)}</span>
                        </td>
                        <td style="text-align: right;"><span class="price" style="font-size: 14.5px;">${money(order.total_amount)}</span></td>
                        <td style="text-align: center;">
                            <select data-status="${order.order_id}" style="padding: 6px 10px; font-size: 13px;">
                                ${Object.entries(STATUS_LABEL).map(([value, label]) => `
                                    <option value="${value}" ${order.status === value ? "selected" : ""}>${label}</option>
                                `).join("")}
                            </select>
                        </td>
                        <td class="wrap">${(order.order_items || []).map((item) => `${escapeHtml(item.product_name)} × ${item.quantity}`).join("<br>")}</td>
                        <td style="text-align: center;">
                            <button class="btn btn-small btn-soft" type="button" onclick="openAdminInvoice(${order.order_id})">Xem hóa đơn</button>
                        </td>
                    </tr>
                `).join("") || `<tr><td colspan="6" class="empty">Không có đơn hàng nào phù hợp.</td></tr>`}
            </tbody>
        </table>
    `;

    document.querySelectorAll("[data-status]").forEach((select) => {
        select.addEventListener("change", async () => {
            try {
                const res = await api(`/orders/${select.dataset.status}/status`, {
                    method: "PATCH",
                    body: { status: select.value }
                });
                const idx = allOrders.findIndex((o) => Number(o.order_id) === Number(select.dataset.status));
                if (idx >= 0 && res.order) allOrders[idx].status = res.order.status;
                toast("Cập nhật trạng thái đơn hàng thành công");
            } catch (error) {
                toast(error.message, "err");
                await loadOrders();
            }
        });
    });
}

async function loadOrders() {
    allOrders = await api("/orders");
    renderOrders();
}

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAdmin()) return;

    const tabs = document.getElementById("order-status-tabs");
    if (tabs) {
        tabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-filter]");
            if (!btn) return;
            statusFilter = btn.dataset.filter;
            tabs.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
            btn.classList.add("active");
            renderOrders();
        });
    }

    loadOrders().catch((error) => toast(error.message, "err"));
});
