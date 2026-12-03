const FALLBACK_IMG = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%23e6eee9'/%3E%3Cpath d='M25 28h30a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='34' cy='37' r='3.5' fill='%230f6e56'/%3E%3Cpath d='M22 48l12-10 10 9 6-5 9 8' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

function renderStars(rating) {
    const n = Math.max(1, Math.min(5, Math.round(Number(rating || 5))));
    return "★".repeat(n) + "☆".repeat(5 - n);
}

function recCard(product) {
    const href = `product.html?id=${encodeURIComponent(product.ProductID)}`;
    const imgSrc = product.PathImage ? escapeHtml(product.PathImage) : FALLBACK_IMG;
    return `
        <article class="card">
            <a href="${href}">
                <img src="${imgSrc}" alt="${escapeHtml(product.ProductName)}" loading="lazy" onerror="this.onerror=null; this.src='${FALLBACK_IMG}';">
            </a>
            <div class="card-body">
                <span class="type-badge" style="align-self: flex-start;">${escapeHtml(product.ProductType || "Công nghệ")}</span>
                <a class="card-title" href="${href}">${escapeHtml(product.ProductName)}</a>
                <div class="price">${money(product.Price)}</div>
                <div class="card-actions">
                    <a class="btn btn-small btn-ghost" href="${href}">Xem chi tiết</a>
                </div>
            </div>
        </article>
    `;
}

async function loadProductReviews(productId) {
    const wrap = document.getElementById("product-reviews-wrap");
    const listEl = document.getElementById("reviews-list");
    const inlineBadge = document.getElementById("inline-rating-badge");
    if (!wrap || !listEl) return;

    try {
        const data = await api(`/products/${encodeURIComponent(productId)}/reviews`);
        wrap.style.display = "block";
        const count = data.count || 0;
        const avg = count ? data.avgRating : 5.0;

        document.getElementById("avg-rating-num").textContent = Number(avg).toFixed(1);
        document.getElementById("avg-rating-stars").textContent = renderStars(avg);
        document.getElementById("avg-rating-count").textContent = count ? `${count} đánh giá từ khách hàng` : "Chưa có đánh giá — hãy là người đầu tiên!";

        if (inlineBadge) {
            inlineBadge.textContent = count ? `★ ${Number(avg).toFixed(1)}/5 (${count} đánh giá)` : "★ Chưa có đánh giá";
        }

        const reviews = data.reviews || [];
        listEl.innerHTML = reviews.length ? reviews.map((r) => `
            <div class="review-card">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
                    <div>
                        <strong style="font-size: 14px;">${escapeHtml(r.reviewer_name)}</strong>
                        <span class="stars-text" style="margin-left: 8px; font-size: 13.5px;">${renderStars(r.rating)}</span>
                    </div>
                    <span class="muted" style="font-size: 12px;">${escapeHtml(formatDate(r.created_at))}</span>
                </div>
                <div style="font-size: 14px; color: #cbd5e1; line-height: 1.5;">${escapeHtml(r.comment)}</div>
            </div>
        `).join("") : `<div class="empty">Sản phẩm chưa có nhận xét nào. Hãy chia sẻ đánh giá đầu tiên nhé!</div>`;
    } catch (error) {
        // Bỏ qua nếu backend chưa bật bảng reviews
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    const id = new URLSearchParams(location.search).get("id");
    const root = document.getElementById("product-detail");

    if (!id) {
        root.innerHTML = `<div class="panel empty">Thiếu mã sản phẩm. <a href="products.html">Quay lại danh sách</a></div>`;
        return;
    }

    try {
        const product = await api(`/products/${encodeURIComponent(id)}`);
        const imgSrc = product.PathImage ? escapeHtml(product.PathImage) : FALLBACK_IMG;
        const qty = Number(product.Quantity || 0);
        const liked = typeof isWishlisted === "function" && isWishlisted(product.ProductID);
        const stockBadge = qty > 0
            ? `<span class="stock-badge stock-in">Còn ${qty} ${escapeHtml(product.Unit || "sản phẩm")}</span>`
            : `<span class="stock-badge stock-out">Tạm hết hàng</span>`;

        root.innerHTML = `
            <nav class="breadcrumb">
                <a href="../index.html">Trang chủ</a>
                <span>/</span>
                <a href="products.html">Sản phẩm</a>
                <span>/</span>
                <span>${escapeHtml(product.ProductName)}</span>
            </nav>

            <div class="panel detail-card">
                <div class="detail">
                    <img alt="${escapeHtml(product.ProductName)}"
                         src="${imgSrc}"
                         referrerpolicy="no-referrer"
                         crossorigin="anonymous"
                         onerror="this.onerror=null; this.src='${FALLBACK_IMG}';">
                    <div class="stack" style="gap: 14px;">
                        <div class="detail-meta-row">
                            <span class="badge-code">${escapeHtml(product.ProductID)}</span>
                            <span class="type-badge">${escapeHtml(product.ProductType || "Chưa phân loại")}</span>
                            ${stockBadge}
                            <span id="inline-rating-badge" style="font-size: 13px; font-weight: 700; color: #b45309;"></span>
                        </div>

                        <h1 style="margin: 0; font-size: clamp(22px, 3vw, 30px); line-height: 1.25;">${escapeHtml(product.ProductName)}</h1>

                        <div class="price" style="font-size: 26px;">${money(product.Price)}</div>

                        <p style="margin: 0; color: #cbd5e1; line-height: 1.65;">${escapeHtml(product.Description || "Sản phẩm công nghệ chính hãng TechStore.")}</p>

                        <div class="detail-specs">
                            <div class="spec-box">
                                <span>Đơn vị tính</span>
                                <strong>${escapeHtml(product.Unit || "Chiếc")}</strong>
                            </div>
                            <div class="spec-box">
                                <span>Tình trạng kho</span>
                                <strong>${qty > 0 ? `Sẵn ${qty} ${escapeHtml(product.Unit || "sp")}` : "Hết hàng"}</strong>
                            </div>
                            <div class="spec-box">
                                <span>Cập nhật lần cuối</span>
                                <strong>${escapeHtml(formatDate(product.UpdateDate))}</strong>
                            </div>
                        </div>

                        <form id="add-cart" style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-top: 4px;">
                            <div class="qty-stepper">
                                <button type="button" id="qty-minus" aria-label="Giảm số lượng">-</button>
                                <input id="qty" type="number" min="1" max="${Math.max(qty, 1)}" value="1" required>
                                <button type="button" id="qty-plus" aria-label="Tăng số lượng">+</button>
                            </div>
                            <button class="btn" type="submit" ${qty <= 0 ? "disabled" : ""}>Thêm vào giỏ hàng</button>
                            <button class="btn btn-soft" type="button" id="buy-now-btn" ${qty <= 0 ? "disabled" : ""}>Mua ngay</button>
                            <button class="btn btn-ghost" type="button" id="detail-wish-btn">${liked ? "♥ Đã yêu thích" : "♡ Yêu thích"}</button>
                        </form>
                    </div>
                </div>
            </div>
        `;

        const qtyInput = document.getElementById("qty");
        document.getElementById("qty-minus").addEventListener("click", () => {
            qtyInput.value = Math.max(1, Number(qtyInput.value || 1) - 1);
        });
        document.getElementById("qty-plus").addEventListener("click", () => {
            qtyInput.value = Math.min(Math.max(qty, 1), Number(qtyInput.value || 1) + 1);
        });

        const wishBtn = document.getElementById("detail-wish-btn");
        wishBtn.addEventListener("click", () => {
            const active = toggleWishlist(product.ProductID);
            wishBtn.textContent = active ? "♥ Đã yêu thích" : "♡ Yêu thích";
            toast(active ? "Đã lưu vào danh sách yêu thích ♥" : "Đã bỏ khỏi danh sách yêu thích");
        });

        async function addToCart(redirectToCart = false) {
            if (!requireLogin()) return;
            try {
                await api("/cart/items", {
                    method: "POST",
                    body: {
                        ProductID: product.ProductID,
                        quantity: Number(qtyInput.value)
                    }
                });
                if (typeof refreshCartBadge === "function") refreshCartBadge();
                if (redirectToCart) {
                    location.href = "cart.html";
                } else {
                    toast("Đã thêm vào giỏ hàng");
                }
            } catch (error) {
                toast(error.message, "err");
            }
        }

        document.getElementById("add-cart").addEventListener("submit", (event) => {
            event.preventDefault();
            addToCart(false);
        });
        document.getElementById("buy-now-btn").addEventListener("click", () => addToCart(true));

        // Chọn sao đánh giá
        const starPicker = document.getElementById("star-picker");
        const ratingInput = document.getElementById("review-rating");
        if (starPicker && ratingInput) {
            starPicker.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-star]");
                if (!btn) return;
                ratingInput.value = btn.dataset.star;
                starPicker.querySelectorAll(".star-pick-btn").forEach((b) => {
                    b.classList.toggle("active", b === btn);
                });
            });
        }

        const reviewForm = document.getElementById("review-form");
        if (reviewForm) {
            reviewForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                if (!requireLogin()) return;
                try {
                    const res = await api(`/products/${encodeURIComponent(id)}/reviews`, {
                        method: "POST",
                        body: {
                            rating: Number(ratingInput.value),
                            comment: document.getElementById("review-comment").value.trim()
                        }
                    });
                    toast(res.message);
                    document.getElementById("review-comment").value = "";
                    await loadProductReviews(id);
                } catch (err) {
                    toast(err.message, "err");
                }
            });
        }

        await loadProductReviews(id);

        // Tải gợi ý AI sản phẩm tương tự
        try {
            const recData = await api(`/products/${encodeURIComponent(id)}/recommendations`);
            const recs = recData.products || [];
            if (recs.length) {
                document.getElementById("ai-recommendations-wrap").style.display = "block";
                document.getElementById("ai-recommendations").innerHTML = recs.map(recCard).join("");
            }
        } catch (err) {
            // Bỏ qua nếu không tải được gợi ý
        }
    } catch (error) {
        root.innerHTML = `<div class="panel empty">${escapeHtml(error.message)}</div>`;
    }
});
