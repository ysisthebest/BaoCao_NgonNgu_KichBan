document.addEventListener("DOMContentLoaded", async () => {
    if (!requireLogin()) return;
    const user = currentUser();
    const form = document.getElementById("checkout-form");
    form.customer_name.value = user.full_name || "";
    form.phone.value = user.phone || "";
    form.address.value = user.address || "";

    let cartSubtotal = 0;
    let appliedCode = "";

    const couponInput = document.getElementById("coupon_input");
    const applyBtn = document.getElementById("apply-coupon-btn");
    const feedbackEl = document.getElementById("coupon-feedback");
    const discountRow = document.getElementById("discount-row");
    const discountEl = document.getElementById("checkout-discount");
    const subtotalEl = document.getElementById("checkout-subtotal");
    const totalEl = document.getElementById("checkout-total");

    async function applyCouponCode(code) {
        const clean = String(code || "").trim().toUpperCase();
        if (!clean) {
            appliedCode = "";
            discountRow.style.display = "none";
            totalEl.textContent = money(cartSubtotal);
            feedbackEl.textContent = "";
            return;
        }

        try {
            const res = await api("/coupons/apply", {
                method: "POST",
                body: { code: clean, subtotal: cartSubtotal }
            });
            appliedCode = res.code;
            couponInput.value = res.code;
            discountRow.style.display = "flex";
            discountEl.textContent = `-${money(res.discountAmount)}`;
            totalEl.textContent = money(res.finalTotal);
            feedbackEl.style.color = "#0b644c";
            feedbackEl.textContent = `✓ ${res.message} (-${money(res.discountAmount)})`;
        } catch (error) {
            appliedCode = "";
            discountRow.style.display = "none";
            totalEl.textContent = money(cartSubtotal);
            feedbackEl.style.color = "#b42323";
            feedbackEl.textContent = error.message;
        }
    }

    try {
        const cart = await api("/cart");
        cartSubtotal = Number(cart.total || 0);
        if (subtotalEl) subtotalEl.textContent = money(cartSubtotal);
        totalEl.textContent = money(cartSubtotal);
        const itemsEl = document.getElementById("checkout-items");

        if (!cart.items.length) {
            itemsEl.innerHTML = `<div class="muted">Giỏ hàng đang trống. <a href="products.html">Chọn sản phẩm</a></div>`;
            document.getElementById("checkout-submit").disabled = true;
            toast("Giỏ hàng đang trống", "err");
        } else {
            itemsEl.innerHTML = cart.items.map((item) => `
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 10px; background: var(--surface-soft); border: 1px solid var(--line);">
                    <div style="min-width: 0;">
                        <div style="font-size: 13.5px; font-weight: 650; color: var(--ink);">${escapeHtml(item.ProductName)}</div>
                        <div class="muted" style="font-size: 12px;">${money(item.Price)} × ${item.quantity}</div>
                    </div>
                    <strong style="font-size: 13.5px; color: var(--accent-dark); white-space: nowrap;">${money(item.lineTotal)}</strong>
                </div>
            `).join("");
        }

        // Tải danh sách voucher gợi ý
        try {
            const cpData = await api("/coupons/public");
            const cpWrap = document.getElementById("available-coupons");
            if (cpWrap && (cpData.coupons || []).length) {
                cpWrap.innerHTML = cpData.coupons.slice(0, 4).map((c) => `
                    <button type="button" class="chip" data-pick-coupon="${escapeHtml(c.code)}" style="padding: 3px 9px; font-size: 11.5px;">${escapeHtml(c.code)}</button>
                `).join("");
                cpWrap.addEventListener("click", (e) => {
                    const btn = e.target.closest("[data-pick-coupon]");
                    if (!btn) return;
                    applyCouponCode(btn.dataset.pickCoupon);
                });
            }
        } catch (err) {
            // Bỏ qua nếu chưa bật /coupons
        }

        const savedCoupon = localStorage.getItem("techstore_saved_coupon");
        if (savedCoupon && cartSubtotal > 0) {
            applyCouponCode(savedCoupon);
        }
    } catch (error) {
        toast(error.message, "err");
    }

    if (applyBtn) {
        applyBtn.addEventListener("click", () => applyCouponCode(couponInput.value));
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.customer_name.value.trim() || !form.phone.value.trim() || !form.address.value.trim()) {
            toast("Vui lòng nhập đủ thông tin nhận hàng", "err");
            return;
        }

        const method = form.payment_method.value;
        const userNote = form.note.value.trim();
        const combinedNote = `[Thanh toán: ${method}]${userNote ? " " + userNote : ""}`;

        try {
            const data = await api("/orders", {
                method: "POST",
                body: {
                    customer_name: form.customer_name.value.trim(),
                    phone: form.phone.value.trim(),
                    address: form.address.value.trim(),
                    note: combinedNote,
                    coupon_code: appliedCode || undefined
                }
            });
            localStorage.removeItem("techstore_saved_coupon");
            toast(data.message);
            if (typeof refreshCartBadge === "function") refreshCartBadge();
            location.href = "orders.html";
        } catch (error) {
            toast(error.message, "err");
        }
    });
});
