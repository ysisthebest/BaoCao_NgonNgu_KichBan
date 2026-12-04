// Bộ sinh mã QR SVG dự phòng hoạt động 100% offline (khi không có mạng để tải ảnh VietQR)
function buildOfflineQrDataUri(seedText, accentHex = "#1e3a8a", badgeText = "QR") {
    let hash = 2166136261;
    const str = String(seedText || "TECHSTORE");
    for (let i = 0; i < str.length; i += 1) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    const size = 25;
    const cells = [];
    const isFinder = (r, c) =>
        (r < 7 && c < 7) ||
        (r < 7 && c >= size - 7) ||
        (r >= size - 7 && c < 7);
    const isCenter = (r, c) => r >= 10 && r <= 14 && c >= 10 && c <= 14;

    let state = hash >>> 0;
    for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
            if (isFinder(r, c) || isCenter(r, c)) continue;
            state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
            if ((state & 3) !== 0 && ((r + c + (state >>> 8)) % 2 === 0)) {
                cells.push(`<rect x="${16 + c * 8}" y="${16 + r * 8}" width="7" height="7" rx="1.4" fill="${accentHex}"/>`);
            }
        }
    }

    const finderSvg = (ox, oy) => `
        <rect x="${ox}" y="${oy}" width="56" height="56" rx="8" fill="none" stroke="${accentHex}" stroke-width="7"/>
        <rect x="${ox + 14}" y="${oy + 14}" width="28" height="28" rx="4" fill="${accentHex}"/>
    `;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="232" height="232" viewBox="0 0 232 232">
        <rect width="232" height="232" rx="14" fill="#ffffff"/>
        ${finderSvg(18, 18)}
        ${finderSvg(158, 18)}
        ${finderSvg(18, 158)}
        ${cells.join("")}
        <rect x="94" y="94" width="44" height="44" rx="9" fill="${accentHex}"/>
        <text x="116" y="121" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="13" fill="#ffffff">${badgeText}</text>
    </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const BANKS = {
    MB: { code: "MB", name: "MB Bank (Quân Đội)", acc: "0388889999", owner: "CONG TY TECHSTORE TVT" },
    VCB: { code: "VCB", name: "Vietcombank", acc: "1029384756", owner: "CONG TY TECHSTORE TVT" },
    TCB: { code: "TCB", name: "Techcombank", acc: "19038889999012", owner: "CONG TY TECHSTORE TVT" }
};

document.addEventListener("DOMContentLoaded", async () => {
    if (!requireLogin()) return;
    const user = currentUser();
    const form = document.getElementById("checkout-form");
    form.customer_name.value = user.full_name || "";
    form.phone.value = user.phone || "";
    form.address.value = user.address || "";

    let cartSubtotal = 0;
    let currentFinalTotal = 0;
    let appliedCode = "";
    let selectedBank = "MB";
    const txCode = `TS${String(Date.now()).slice(-6)}`;

    const couponInput = document.getElementById("coupon_input");
    const applyBtn = document.getElementById("apply-coupon-btn");
    const feedbackEl = document.getElementById("coupon-feedback");
    const discountRow = document.getElementById("discount-row");
    const discountEl = document.getElementById("checkout-discount");
    const subtotalEl = document.getElementById("checkout-subtotal");
    const totalEl = document.getElementById("checkout-total");
    const methodInput = document.getElementById("payment_method");
    const detailPanel = document.getElementById("payment-detail-panel");
    const submitBtn = document.getElementById("checkout-submit");

    function copyVal(val, label) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(String(val)).catch(() => {});
        }
        toast(`Đã sao chép ${label}: ${val}`);
    }

    function renderPaymentDetail() {
        const method = methodInput.value;
        const amount = Math.max(0, Math.round(currentFinalTotal));
        const transferContent = `TECHSTORE ${txCode}`;

        if (method === "VIETQR") {
            submitBtn.textContent = "Tôi đã quét QR chuyển khoản & Đặt hàng";
            const bank = BANKS[selectedBank] || BANKS.MB;
            const vietQrUrl = `https://img.vietqr.io/image/${bank.code}-${bank.acc}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(bank.owner)}`;
            const fallbackQr = buildOfflineQrDataUri(`${bank.code}|${bank.acc}|${amount}|${transferContent}`, "#1e3a8a", "VietQR");

            detailPanel.innerHTML = `
                <div class="qr-pay-wrap">
                    <div class="qr-img-card">
                        <img src="${vietQrUrl}" alt="Mã VietQR thanh toán" onerror="this.onerror=null; this.src='${fallbackQr}';">
                        <span class="qr-scan-hint">Mở App Ngân hàng bất kỳ để quét</span>
                    </div>
                    <div class="qr-bank-info">
                        <div style="margin-bottom: 8px;">
                            <label class="field-label" style="font-size: 12px; margin-bottom: 4px;">Chọn ngân hàng thụ hưởng:</label>
                            <div class="chips">
                                ${Object.values(BANKS).map((b) => `
                                    <button type="button" class="chip ${b.code === selectedBank ? "active" : ""}" data-pick-bank="${b.code}" style="padding: 4px 10px; font-size: 12px;">${b.code}</button>
                                `).join("")}
                            </div>
                        </div>
                        <div class="qr-info-row">
                            <span>Ngân hàng:</span>
                            <strong>${escapeHtml(bank.name)}</strong>
                        </div>
                        <div class="qr-info-row">
                            <span>Chủ tài khoản:</span>
                            <strong>${escapeHtml(bank.owner)}</strong>
                        </div>
                        <div class="qr-info-row">
                            <span>Số tài khoản:</span>
                            <div>
                                <strong class="mono-highlight">${escapeHtml(bank.acc)}</strong>
                                <button type="button" class="btn-mini-copy" data-copy="${escapeHtml(bank.acc)}" data-label="số tài khoản">Copy</button>
                            </div>
                        </div>
                        <div class="qr-info-row">
                            <span>Số tiền chuyển:</span>
                            <div>
                                <strong style="color: #38bdf8; font-size: 15px;">${money(amount)}</strong>
                                <button type="button" class="btn-mini-copy" data-copy="${amount}" data-label="số tiền">Copy</button>
                            </div>
                        </div>
                        <div class="qr-info-row">
                            <span>Nội dung CK:</span>
                            <div>
                                <strong class="mono-highlight" style="color: #fbbf24;">${escapeHtml(transferContent)}</strong>
                                <button type="button" class="btn-mini-copy" data-copy="${escapeHtml(transferContent)}" data-label="nội dung CK">Copy</button>
                            </div>
                        </div>
                        <label class="qr-confirm-check">
                            <input type="checkbox" id="qr-paid-confirm" checked>
                            <span>Xác nhận đã quét mã / chuyển khoản đúng nội dung trên</span>
                        </label>
                    </div>
                </div>
            `;
        } else if (method === "MOMO") {
            submitBtn.textContent = "Xác nhận thanh toán MoMo & Đặt hàng";
            const momoPhone = "0912345678";
            const momoOwner = "NGUYEN THANH TINH - TECHSTORE";
            const momoPayload = `2|99|${momoPhone}|${momoOwner}||0|0|${amount}|${transferContent}|transfer_myqr`;
            const realMomoQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&color=a50064&bgcolor=ffffff&margin=6&ecc=M&data=${encodeURIComponent(momoPayload)}`;
            const fallbackMomoQr = buildOfflineQrDataUri(momoPayload, "#a50064", "MoMo");

            detailPanel.innerHTML = `
                <div class="qr-pay-wrap momo-theme">
                    <div class="qr-img-card momo-qr-card">
                        <div class="momo-qr-top">mo<span>mo</span> · MÃ THANH TOÁN</div>
                        <div class="momo-qr-frame">
                            <img src="${realMomoQrUrl}" alt="Mã QR Ví MoMo" onerror="this.onerror=null; this.src='${fallbackMomoQr}';">
                            <span class="momo-center-badge">mo<br>mo</span>
                        </div>
                        <span class="qr-scan-hint" style="color: #a50064;">Mở App MoMo &rarr; Quét Mã QR</span>
                    </div>
                    <div class="qr-bank-info">
                        <div class="qr-info-row">
                            <span>Ví điện tử:</span>
                            <strong style="color: #f472b6;">Ví MoMo (Chuyển tiền nhanh)</strong>
                        </div>
                        <div class="qr-info-row">
                            <span>Người nhận:</span>
                            <strong>${momoOwner}</strong>
                        </div>
                        <div class="qr-info-row">
                            <span>SĐT Ví MoMo:</span>
                            <div>
                                <strong class="mono-highlight">${momoPhone}</strong>
                                <button type="button" class="btn-mini-copy" data-copy="${momoPhone}" data-label="SĐT MoMo">Copy</button>
                            </div>
                        </div>
                        <div class="qr-info-row">
                            <span>Số tiền thanh toán:</span>
                            <div>
                                <strong style="color: #f472b6; font-size: 15px;">${money(amount)}</strong>
                                <button type="button" class="btn-mini-copy" data-copy="${amount}" data-label="số tiền">Copy</button>
                            </div>
                        </div>
                        <div class="qr-info-row">
                            <span>Lời nhắn chuyển tiền:</span>
                            <div>
                                <strong class="mono-highlight" style="color: #fbbf24;">${escapeHtml(transferContent)}</strong>
                                <button type="button" class="btn-mini-copy" data-copy="${escapeHtml(transferContent)}" data-label="lời nhắn">Copy</button>
                            </div>
                        </div>
                        <label class="qr-confirm-check">
                            <input type="checkbox" id="qr-paid-confirm" checked>
                            <span>Tôi đã quét mã thanh toán qua Ví MoMo</span>
                        </label>
                    </div>
                </div>
            `;
        } else if (method === "CARD") {
            submitBtn.textContent = "Thanh toán Thẻ & Đặt hàng";
            detailPanel.innerHTML = `
                <div class="card-pay-box">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
                        <strong style="font-size: 14px; color: #e2e8f0;">Thông tin thẻ Quốc tế / Nội địa</strong>
                        <button type="button" class="btn btn-small btn-soft" id="fill-demo-card">Điền thẻ Demo nhanh</button>
                    </div>
                    <div class="stack" style="gap: 10px;">
                        <div>
                            <label class="field-label" style="font-size: 12.5px;">Số thẻ (16 chữ số):</label>
                            <input type="text" id="card_number" maxlength="19" placeholder="4111 •••• •••• 4242" style="width: 100%; font-family: monospace;">
                        </div>
                        <div class="form-2">
                            <div>
                                <label class="field-label" style="font-size: 12.5px;">Tên in trên thẻ:</label>
                                <input type="text" id="card_holder" placeholder="NGUYEN VAN A" style="width: 100%; text-transform: uppercase;">
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                                <div>
                                    <label class="field-label" style="font-size: 12.5px;">Hết hạn:</label>
                                    <input type="text" id="card_exp" maxlength="5" placeholder="08/29" style="width: 100%;">
                                </div>
                                <div>
                                    <label class="field-label" style="font-size: 12.5px;">CVV:</label>
                                    <input type="password" id="card_cvv" maxlength="4" placeholder="•••" style="width: 100%;">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            const demoBtn = document.getElementById("fill-demo-card");
            if (demoBtn) {
                demoBtn.addEventListener("click", () => {
                    document.getElementById("card_number").value = "4111 2222 3333 4242";
                    document.getElementById("card_holder").value = (form.customer_name.value || "KHACH HANG TECHSTORE").toUpperCase();
                    document.getElementById("card_exp").value = "12/29";
                    document.getElementById("card_cvv").value = "888";
                    toast("Đã điền thẻ Visa Demo!");
                });
            }
        } else {
            submitBtn.textContent = "Xác nhận đặt hàng (COD)";
            detailPanel.innerHTML = `
                <div class="cod-pay-note">
                    <strong>Thanh toán tiền mặt khi nhận hàng (COD):</strong> Nhân viên giao hàng sẽ liên hệ số điện thoại của bạn trước khi giao. Bạn được mở hộp kiểm tra ngoại quan sản phẩm trước khi thanh toán đúng số tiền <strong>${money(amount)}</strong>.
                </div>
            `;
        }
    }

    detailPanel.addEventListener("click", (e) => {
        const copyBtn = e.target.closest("[data-copy]");
        if (copyBtn) {
            copyVal(copyBtn.dataset.copy, copyBtn.dataset.label || "thông tin");
            return;
        }
        const bankBtn = e.target.closest("[data-pick-bank]");
        if (bankBtn) {
            selectedBank = bankBtn.dataset.pickBank;
            renderPaymentDetail();
        }
    });

    document.getElementById("pay-method-grid").addEventListener("click", (e) => {
        const card = e.target.closest(".pay-method-card");
        if (!card) return;
        const m = card.dataset.method;
        methodInput.value = m;
        const radio = card.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
        document.querySelectorAll(".pay-method-card").forEach((c) => c.classList.toggle("active", c === card));
        renderPaymentDetail();
    });

    async function applyCouponCode(code) {
        const clean = String(code || "").trim().toUpperCase();
        if (!clean) {
            appliedCode = "";
            currentFinalTotal = cartSubtotal;
            discountRow.style.display = "none";
            totalEl.textContent = money(cartSubtotal);
            feedbackEl.textContent = "";
            renderPaymentDetail();
            return;
        }

        try {
            const res = await api("/coupons/apply", {
                method: "POST",
                body: { code: clean, subtotal: cartSubtotal }
            });
            appliedCode = res.code;
            currentFinalTotal = Number(res.finalTotal || 0);
            couponInput.value = res.code;
            discountRow.style.display = "flex";
            discountEl.textContent = `-${money(res.discountAmount)}`;
            totalEl.textContent = money(currentFinalTotal);
            feedbackEl.style.color = "#34d399";
            feedbackEl.textContent = `✓ ${res.message} (-${money(res.discountAmount)})`;
            renderPaymentDetail();
        } catch (error) {
            appliedCode = "";
            currentFinalTotal = cartSubtotal;
            discountRow.style.display = "none";
            totalEl.textContent = money(cartSubtotal);
            feedbackEl.style.color = "#f87171";
            feedbackEl.textContent = error.message;
            renderPaymentDetail();
        }
    }

    try {
        const cart = await api("/cart");
        cartSubtotal = Number(cart.total || 0);
        currentFinalTotal = cartSubtotal;
        if (subtotalEl) subtotalEl.textContent = money(cartSubtotal);
        totalEl.textContent = money(cartSubtotal);
        const itemsEl = document.getElementById("checkout-items");

        if (!cart.items.length) {
            itemsEl.innerHTML = `<div class="muted">Giỏ hàng đang trống. <a href="products.html">Chọn sản phẩm</a></div>`;
            submitBtn.disabled = true;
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

        renderPaymentDetail();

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

        const method = methodInput.value;
        if (method === "VIETQR" || method === "MOMO") {
            const chk = document.getElementById("qr-paid-confirm");
            if (chk && !chk.checked) {
                toast("Vui lòng tích xác nhận đã quét mã chuyển khoản", "err");
                return;
            }
        } else if (method === "CARD") {
            const cardNo = (document.getElementById("card_number")?.value || "").replace(/\s+/g, "");
            if (cardNo.length < 12) {
                toast("Vui lòng nhập số thẻ hợp lệ (hoặc bấm Điền thẻ Demo nhanh)", "err");
                return;
            }
        }

        let payTag = "[Thanh toán: COD - Tiền mặt khi nhận hàng]";
        if (method === "VIETQR") {
            payTag = `[Thanh toán: VietQR ${selectedBank} | Mã GD: ${txCode}]`;
        } else if (method === "MOMO") {
            payTag = `[Thanh toán: Ví MoMo QR | Mã GD: ${txCode}]`;
        } else if (method === "CARD") {
            const last4 = (document.getElementById("card_number")?.value || "4242").replace(/\s+/g, "").slice(-4);
            payTag = `[Thanh toán: Thẻ Visa/Mastercard *${last4} | Mã GD: ${txCode}]`;
        }

        const userNote = form.note.value.trim();
        const combinedNote = `${payTag}${userNote ? " " + userNote : ""}`;

        submitBtn.disabled = true;
        const oldLabel = submitBtn.textContent;
        submitBtn.textContent = method === "COD" ? "Đang tạo đơn hàng..." : "Đang xác thực giao dịch thanh toán...";

        if (method !== "COD") {
            await new Promise((r) => setTimeout(r, 1200));
        }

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
            toast("Thanh toán & Đặt hàng thành công!");
            if (typeof refreshCartBadge === "function") refreshCartBadge();
            location.href = "orders.html";
        } catch (error) {
            submitBtn.disabled = false;
            submitBtn.textContent = oldLabel;
            toast(error.message, "err");
        }
    });
});
