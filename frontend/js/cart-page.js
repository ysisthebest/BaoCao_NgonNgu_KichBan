const FALLBACK_IMG = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%23e6eee9'/%3E%3Cpath d='M25 28h30a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='34' cy='37' r='3.5' fill='%230f6e56'/%3E%3Cpath d='M22 48l12-10 10 9 6-5 9 8' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

async function loadCrossSell() {
    const wrap = document.getElementById("cross-sell-wrap");
    const grid = document.getElementById("cross-sell-grid");
    if (!wrap || !grid) return;

    try {
        const data = await api("/cart/cross-sell");
        const list = data.products || [];
        if (!list.length) {
            wrap.style.display = "none";
            return;
        }
        wrap.style.display = "block";
        grid.innerHTML = list.map((p) => {
            const href = `product.html?id=${encodeURIComponent(p.ProductID)}`;
            const imgSrc = p.PathImage ? escapeHtml(p.PathImage) : FALLBACK_IMG;
            return `
                <article class="card">
                    <a href="${href}">
                        <img src="${imgSrc}" alt="${escapeHtml(p.ProductName)}" loading="lazy" onerror="this.onerror=null; this.src='${FALLBACK_IMG}';">
                    </a>
                    <div class="card-body">
                        <span class="type-badge" style="align-self: flex-start;">${escapeHtml(p.ProductType || "Phụ kiện")}</span>
                        <a class="card-title" href="${href}">${escapeHtml(p.ProductName)}</a>
                        <div class="price">${money(p.Price)}</div>
                        <div class="card-actions">
                            <a class="btn btn-small btn-ghost" href="${href}">Xem</a>
                            <button class="btn btn-small" type="button" data-add-cross="${escapeHtml(p.ProductID)}">+ Mua kèm</button>
                        </div>
                    </div>
                </article>
            `;
        }).join("");

        grid.querySelectorAll("[data-add-cross]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                try {
                    await api("/cart/items", {
                        method: "POST",
                        body: { ProductID: btn.dataset.addCross, quantity: 1 }
                    });
                    toast("Đã thêm sản phẩm mua kèm vào giỏ");
                    await loadCart();
                } catch (err) {
                    toast(err.message, "err");
                }
            });
        });
    } catch (error) {
        wrap.style.display = "none";
    }
}

async function loadCart() {
    const root = document.getElementById("cart-root");
    const data = await api("/cart");

    if (!data.items.length) {
        root.innerHTML = `
            <div class="panel empty">
                <p style="font-size: 16px; margin: 0 0 14px;">Giỏ hàng của bạn hiện đang trống.</p>
                <a class="btn" href="products.html">Khám phá sản phẩm ngay</a>
            </div>
        `;
        const crossWrap = document.getElementById("cross-sell-wrap");
        if (crossWrap) crossWrap.style.display = "none";
        if (typeof refreshCartBadge === "function") refreshCartBadge();
        return;
    }

    const totalQty = data.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    root.innerHTML = `
        <div class="cart-layout">
            <div class="panel" style="padding: 0; overflow: hidden;">
                <div class="table-wrap">
                    <table class="compact-table">
                        <thead>
                            <tr>
                                <th style="text-align: left;">Sản phẩm</th>
                                <th>Đơn giá</th>
                                <th>Số lượng</th>
                                <th>Thành tiền</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.items.map((item) => `
                                <tr>
                                    <td class="wrap">
                                        <div style="display: flex; align-items: center; gap: 12px;">
                                            <img src="${item.PathImage ? escapeHtml(item.PathImage) : FALLBACK_IMG}" alt="${escapeHtml(item.ProductName)}" style="width: 52px; height: 52px; border-radius: 8px; object-fit: cover; border: 1px solid var(--line);" onerror="this.onerror=null; this.src='${FALLBACK_IMG}';">
                                            <div>
                                                <a href="product.html?id=${encodeURIComponent(item.ProductID)}" style="font-weight: 650; text-decoration: none; color: var(--ink);">${escapeHtml(item.ProductName)}</a>
                                                <div class="muted" style="font-size: 12px;">Mã: ${escapeHtml(item.ProductID)} · Tồn: ${item.stock}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style="text-align: right; font-weight: 600;">${money(item.Price)}</td>
                                    <td style="text-align: center;">
                                        <input data-id="${item.cart_item_id}" class="qty" type="number" min="1" max="${Math.max(item.stock, 1)}" value="${item.quantity}" style="width: 78px; text-align: center;">
                                    </td>
                                    <td style="text-align: right;"><span class="price" style="font-size: 15px;">${money(item.lineTotal)}</span></td>
                                    <td style="text-align: center;">
                                        <button class="btn btn-small btn-danger-outline" data-remove="${item.cart_item_id}" type="button">Xóa</button>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="panel summary-card">
                <h2 style="margin: 0 0 14px; font-size: 19px;">Tóm tắt đơn hàng</h2>
                <div class="summary-row">
                    <span class="muted">Số lượng sản phẩm</span>
                    <strong>${totalQty} sản phẩm</strong>
                </div>
                <div class="summary-row">
                    <span class="muted">Tạm tính</span>
                    <strong>${money(data.total)}</strong>
                </div>
                <div class="summary-row">
                    <span class="muted">Phí vận chuyển</span>
                    <span class="stock-badge stock-in">Miễn phí</span>
                </div>
                <div class="summary-row" style="padding-top: 14px;">
                    <strong style="font-size: 16px;">Tổng thanh toán</strong>
                    <strong class="price" style="font-size: 22px;">${money(data.total)}</strong>
                </div>

                <div class="stack" style="margin-top: 18px;">
                    <a class="btn" href="checkout.html" style="width: 100%; padding: 12px;">Tiến hành thanh toán &rarr;</a>
                    <a class="btn btn-ghost" href="products.html" style="width: 100%;">Mua thêm sản phẩm</a>
                </div>
            </div>
        </div>
    `;

    if (typeof refreshCartBadge === "function") refreshCartBadge();
    loadCrossSell();

    root.querySelectorAll(".qty").forEach((input) => {
        input.addEventListener("change", async () => {
            try {
                await api(`/cart/items/${input.dataset.id}`, {
                    method: "PUT",
                    body: { quantity: Number(input.value) }
                });
                toast("Đã cập nhật số lượng");
                await loadCart();
            } catch (error) {
                toast(error.message, "err");
                await loadCart();
            }
        });
    });

    root.querySelectorAll("[data-remove]").forEach((button) => {
        button.addEventListener("click", async () => {
            try {
                await api(`/cart/items/${button.dataset.remove}`, { method: "DELETE" });
                toast("Đã xóa sản phẩm khỏi giỏ");
                await loadCart();
            } catch (error) {
                toast(error.message, "err");
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    if (!requireLogin()) return;
    loadCart().catch((error) => toast(error.message, "err"));
});
