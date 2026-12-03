const FALLBACK_IMG = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%23e6eee9'/%3E%3Cpath d='M25 28h30a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='34' cy='37' r='3.5' fill='%230f6e56'/%3E%3Cpath d='M22 48l12-10 10 9 6-5 9 8' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

function productCard(product) {
    const href = `${appPath("product")}?id=${encodeURIComponent(product.ProductID)}`;
    const imgSrc = product.PathImage ? escapeHtml(product.PathImage) : FALLBACK_IMG;
    const qty = Number(product.Quantity || 0);
    const liked = typeof isWishlisted === "function" && isWishlisted(product.ProductID);
    const stockBadge = qty > 0
        ? `<span class="stock-badge stock-in">Còn ${qty} ${escapeHtml(product.Unit || "sp")}</span>`
        : `<span class="stock-badge stock-out">Hết hàng</span>`;

    return `
        <article class="card">
            <div class="card-img-wrap">
                <a href="${href}">
                    <img src="${imgSrc}"
                         alt="${escapeHtml(product.ProductName)}"
                         loading="lazy"
                         referrerpolicy="no-referrer"
                         crossorigin="anonymous"
                         onerror="this.onerror=null; this.src='${FALLBACK_IMG}';">
                </a>
                <button class="wishlist-btn ${liked ? "active" : ""}" type="button" data-wish="${escapeHtml(product.ProductID)}" title="Lưu vào danh sách yêu thích">♥</button>
            </div>
            <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <span class="type-badge">${escapeHtml(product.ProductType || "Chưa phân loại")}</span>
                    ${stockBadge}
                </div>
                <a class="card-title" href="${href}">${escapeHtml(product.ProductName)}</a>
                <div class="price">${money(product.Price)}</div>
                <div class="card-actions">
                    <a class="btn btn-small btn-ghost" href="${href}">Chi tiết</a>
                    <button class="btn btn-small" type="button" data-quick-add="${escapeHtml(product.ProductID)}" ${qty <= 0 ? "disabled" : ""}>+ Giỏ hàng</button>
                </div>
            </div>
        </article>
    `;
}

async function quickAddToCart(productId) {
    if (!requireLogin()) return;
    try {
        await api("/cart/items", {
            method: "POST",
            body: { ProductID: productId, quantity: 1 }
        });
        toast("Đã thêm sản phẩm vào giỏ hàng");
        if (typeof refreshCartBadge === "function") refreshCartBadge();
    } catch (error) {
        toast(error.message, "err");
    }
}

async function loadVouchers() {
    const section = document.getElementById("voucher-section");
    const grid = document.getElementById("home-vouchers");
    if (!section || !grid) return;

    try {
        const data = await api("/coupons/public");
        const list = (data.coupons || []).slice(0, 4);
        if (!list.length) return;

        section.style.display = "block";
        grid.innerHTML = list.map((c) => `
            <div class="voucher-card">
                <div style="min-width: 0;">
                    <span class="voucher-code-pill">${escapeHtml(c.code)}</span>
                    <div class="voucher-desc">${escapeHtml(c.description || "Ưu đãi mua sắm TechStore")}</div>
                </div>
                <button class="btn btn-small btn-soft" type="button" data-copy-code="${escapeHtml(c.code)}">Sao chép</button>
            </div>
        `).join("");

        grid.querySelectorAll("[data-copy-code]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const code = btn.dataset.copyCode;
                try {
                    await navigator.clipboard.writeText(code);
                } catch (e) {
                    // Fallback nếu trình duyệt chặn clipboard
                }
                localStorage.setItem("techstore_saved_coupon", code);
                toast(`Đã lưu mã ${code}! Sẽ tự điền ở trang Thanh toán.`);
            });
        });
    } catch (error) {
        // Bỏ qua nếu backend chưa bật route /coupons/public
    }
}

async function loadHome() {
    const featured = document.getElementById("featured");
    const categories = document.getElementById("categories");

    loadVouchers();

    try {
        const [productData, categoryData] = await Promise.all([
            api("/products?limit=8"),
            api("/categories")
        ]);

        featured.innerHTML = productData.products.length
            ? productData.products.map(productCard).join("")
            : `<div class="empty">Chưa có sản phẩm.</div>`;

        featured.querySelectorAll("[data-quick-add]").forEach((btn) => {
            btn.addEventListener("click", () => quickAddToCart(btn.dataset.quickAdd));
        });

        featured.querySelectorAll("[data-wish]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const active = toggleWishlist(btn.dataset.wish);
                btn.classList.toggle("active", active);
                toast(active ? "Đã thêm vào danh sách yêu thích ♥" : "Đã bỏ khỏi danh sách yêu thích");
            });
        });

        categories.innerHTML = categoryData.length
            ? categoryData.map((item) => `<a class="chip" href="${appPath("products")}?categoryId=${item.category_id}">${escapeHtml(item.name)}</a>`).join("")
            : `<span class="muted">Chưa có danh mục.</span>`;
    } catch (error) {
        featured.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadHome();

    const heroSearch = document.getElementById("hero-search-form");
    if (heroSearch) {
        heroSearch.addEventListener("submit", (e) => {
            e.preventDefault();
            const kw = document.getElementById("hero-keyword").value.trim();
            location.href = kw
                ? `${appPath("products")}?keyword=${encodeURIComponent(kw)}`
                : appPath("products");
        });
    }

    const openAiBtn = document.getElementById("open-ai-hero");
    if (openAiBtn) {
        openAiBtn.addEventListener("click", () => {
            const panel = document.getElementById("chat-panel");
            const input = document.getElementById("chat-input");
            if (panel) panel.classList.add("open");
            if (input) input.focus();
        });
    }

    // Nút đóng banner quảng cáo nổi 2 bên & sticker góc trái dưới
    document.querySelectorAll("[data-close-ad]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const target = document.getElementById(btn.dataset.closeAd);
            if (target) target.style.display = "none";
        });
    });

    // Bấm vào sticker góc trái dưới để nhận ngay mã SETUP200K
    const claimPromo = document.getElementById("claim-floating-promo");
    if (claimPromo) {
        claimPromo.addEventListener("click", async () => {
            const code = "SETUP200K";
            try {
                await navigator.clipboard.writeText(code);
            } catch (e) {
                // Bỏ qua nếu trình duyệt không hỗ trợ clipboard
            }
            localStorage.setItem("techstore_saved_coupon", code);
            toast("Đã lưu mã SETUP200K (giảm 200.000₫)! Tự điền khi thanh toán.");
            const voucherSec = document.getElementById("voucher-section");
            if (voucherSec && voucherSec.style.display !== "none") {
                voucherSec.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    }
});
