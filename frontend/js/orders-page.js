const STATUS_LABEL = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    completed: "Hoàn tất",
    cancelled: "Đã hủy"
};

const TIMELINE_STEPS = [
    ["pending", "Chờ xác nhận"],
    ["confirmed", "Đã xác nhận"],
    ["shipping", "Đang giao"],
    ["completed", "Hoàn tất"]
];

function renderOrderTimeline(status) {
    if (status === "cancelled") {
        return `<div class="timeline-cancelled">Đơn hàng này đã bị hủy — số lượng sản phẩm đã được hoàn trả về kho.</div>`;
    }
    const activeIndex = Math.max(TIMELINE_STEPS.findIndex(([key]) => key === status), 0);
    return `
        <div class="order-timeline">
            ${TIMELINE_STEPS.map(([key, label], idx) => {
                const cls = idx < activeIndex ? "done" : (idx === activeIndex ? "current" : "");
                const icon = idx < activeIndex || (idx === activeIndex && status === "completed") ? "✓" : String(idx + 1);
                return `
                    <div class="timeline-step ${cls}">
                        <span class="timeline-dot">${icon}</span>
                        <span class="timeline-label">${label}</span>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}

let ordersCache = [];

function openInvoice(orderId) {
    const order = ordersCache.find((o) => Number(o.order_id) === Number(orderId));
    if (!order) return;

    document.getElementById("invoice-title").textContent = `Hóa đơn #HD-${String(order.order_id).padStart(4, "0")}`;
    document.getElementById("invoice-body").innerHTML = `
        <div class="invoice-meta">
            <div>
                <div><strong>Khách hàng:</strong> ${escapeHtml(order.customer_name)}</div>
                <div><strong>Số điện thoại:</strong> ${escapeHtml(order.phone)}</div>
                <div><strong>Địa chỉ:</strong> ${escapeHtml(order.address)}</div>
            </div>
            <div>
                <div><strong>Mã hóa đơn:</strong> #HD-${String(order.order_id).padStart(4, "0")}</div>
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
            <span class="muted">Tổng giá trị hóa đơn:</span>
            <strong class="price" style="font-size: 22px;">${money(order.total_amount)}</strong>
        </div>
    `;

    const dlg = document.getElementById("invoice-dialog");
    if (dlg) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
    }
}
window.openInvoice = openInvoice;

document.addEventListener("DOMContentLoaded", async () => {
    if (!requireLogin()) return;
    const root = document.getElementById("order-list");

    try {
        ordersCache = await api("/orders/me");
        root.innerHTML = ordersCache.length ? ordersCache.map((order) => `
            <article class="panel order-card">
                <div class="order-card-head">
                    <div>
                        <strong style="font-size: 16.5px;">Đơn hàng #${order.order_id}</strong>
                        <span class="muted" style="margin-left: 8px; font-size: 13.5px;">${escapeHtml(formatDate(order.created_at))}</span>
                    </div>
                    <span class="status-badge status-${escapeHtml(order.status)}">${escapeHtml(STATUS_LABEL[order.status] || order.status)}</span>
                </div>

                <div style="font-size: 14px; margin-bottom: 10px;">
                    <strong>Người nhận:</strong> ${escapeHtml(order.customer_name)} · ${escapeHtml(order.phone)}<br>
                    <strong>Địa chỉ:</strong> ${escapeHtml(order.address)}
                </div>

                ${renderOrderTimeline(order.status)}

                <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #cbd5e1;">
                    ${(order.order_items || []).map((item) => `<li>${escapeHtml(item.product_name)} × ${item.quantity} — <strong>${money(item.line_total)}</strong></li>`).join("")}
                </ul>

                <div class="order-card-foot">
                    <div class="price" style="font-size: 18px;">Tổng cộng: ${money(order.total_amount)}</div>
                    <button class="btn btn-small btn-soft" type="button" onclick="openInvoice(${order.order_id})">Xem hóa đơn</button>
                </div>
            </article>
        `).join("") : `
            <div class="panel empty">
                <p style="margin: 0 0 12px;">Bạn chưa có đơn hàng nào.</p>
                <a class="btn" href="products.html">Mua sắm ngay</a>
            </div>
        `;
    } catch (error) {
        root.innerHTML = `<div class="panel empty">${escapeHtml(error.message)}</div>`;
    }
});
