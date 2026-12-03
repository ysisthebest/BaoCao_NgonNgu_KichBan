async function loadCoupons() {
    const wrap = document.getElementById("coupon-table");
    if (!wrap) return;

    try {
        const data = await api("/coupons");
        const coupons = data.coupons || [];

        wrap.innerHTML = `
            <table class="compact-table">
                <thead>
                    <tr>
                        <th>Mã Voucher</th>
                        <th style="text-align: left;">Mức giảm &amp; Điều kiện</th>
                        <th>Lượt dùng</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    ${coupons.map((c) => {
                        const discountText = c.discount_type === "percent"
                            ? `Giảm ${Number(c.discount_value)}%${c.max_discount ? ` (tối đa ${money(c.max_discount)})` : ""}`
                            : `Giảm ${money(c.discount_value)}`;
                        return `
                            <tr>
                                <td style="text-align: center;"><span class="voucher-code-pill" style="margin: 0;">${escapeHtml(c.code)}</span></td>
                                <td class="wrap">
                                    <strong>${discountText}</strong><br>
                                    <span class="muted" style="font-size: 12.5px;">Đơn từ ${money(c.min_order_amount)}${c.expires_at ? ` · HSD: ${new Date(c.expires_at).toLocaleDateString("vi-VN")}` : ""}</span>
                                    ${c.description ? `<div class="muted" style="font-size: 12.5px; margin-top: 2px;">${escapeHtml(c.description)}</div>` : ""}
                                </td>
                                <td style="text-align: center; font-weight: 700;">${c.used_count} / ${c.usage_limit}</td>
                                <td style="text-align: center;">
                                    <span class="status-badge ${c.is_active ? "status-completed" : "status-cancelled"}">${c.is_active ? "Đang bật" : "Tạm khóa"}</span>
                                </td>
                                <td style="text-align: center; white-space: nowrap;">
                                    <button class="btn btn-small btn-soft" type="button" data-toggle-coupon="${c.coupon_id}" data-active="${c.is_active ? "0" : "1"}">${c.is_active ? "Tạm khóa" : "Kích hoạt"}</button>
                                    <button class="btn btn-small btn-danger-outline" type="button" data-del-coupon="${c.coupon_id}">Xóa</button>
                                </td>
                            </tr>
                        `;
                    }).join("") || `<tr><td colspan="5" class="empty">Chưa có mã khuyến mãi nào.</td></tr>`}
                </tbody>
            </table>
        `;

        wrap.querySelectorAll("[data-toggle-coupon]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                try {
                    await api(`/coupons/${btn.dataset.toggleCoupon}/status`, {
                        method: "PATCH",
                        body: { is_active: btn.dataset.active === "1" }
                    });
                    toast("Đã cập nhật trạng thái voucher");
                    await loadCoupons();
                } catch (err) {
                    toast(err.message, "err");
                }
            });
        });

        wrap.querySelectorAll("[data-del-coupon]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                if (!confirm("Xóa mã khuyến mãi này?")) return;
                try {
                    await api(`/coupons/${btn.dataset.delCoupon}`, { method: "DELETE" });
                    toast("Đã xóa mã khuyến mãi");
                    await loadCoupons();
                } catch (err) {
                    toast(err.message, "err");
                }
            });
        });
    } catch (error) {
        const hint = error.status === 404
            ? "Hãy chạy docker compose up -d --build để kích hoạt API /api/coupons trên Backend."
            : error.message;
        wrap.innerHTML = `<div class="empty">${escapeHtml(hint)}</div>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAdmin()) return;
    const form = document.getElementById("coupon-form");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            const body = {
                code: form.code.value.trim().toUpperCase(),
                discount_type: form.discount_type.value,
                discount_value: Number(form.discount_value.value),
                min_order_amount: Number(form.min_order_amount.value || 0),
                max_discount: form.max_discount.value ? Number(form.max_discount.value) : null,
                usage_limit: Number(form.usage_limit.value || 50),
                expires_at: form.expires_at.value || null,
                description: form.description.value.trim()
            };
            const res = await api("/coupons", { method: "POST", body });
            toast(res.message);
            form.reset();
            form.min_order_amount.value = "500000";
            form.usage_limit.value = "50";
            await loadCoupons();
        } catch (err) {
            toast(err.message, "err");
        }
    });

    loadCoupons();
});
