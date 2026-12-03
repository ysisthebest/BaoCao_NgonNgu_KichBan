const FALLBACK_IMG = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%23e6eee9'/%3E%3Cpath d='M25 28h30a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='34' cy='37' r='3.5' fill='%230f6e56'/%3E%3Cpath d='M22 48l12-10 10 9 6-5 9 8' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

function productCard(product) {
    const href = `product.html?id=${encodeURIComponent(product.ProductID)}`;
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
                    <img alt="${escapeHtml(product.ProductName)}"
                         src="${imgSrc}"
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
                    <a class="btn btn-small btn-ghost" href="${href}">Xem chi tiết</a>
                    <button class="btn btn-small" type="button" data-quick-add="${escapeHtml(product.ProductID)}" ${qty <= 0 ? "disabled" : ""}>+ Giỏ hàng</button>
                </div>
            </div>
        </article>
    `;
}

const urlParams = new URLSearchParams(location.search);
const state = {
    page: 1,
    categoryId: urlParams.get("categoryId") || "",
    wishlistOnly: false
};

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

function updateWishlistChipText() {
    const chip = document.getElementById("wishlist-filter-chip");
    if (!chip) return;
    const count = getWishlist().length;
    chip.textContent = `♥ Yêu thích (${count})`;
}

async function loadCategories() {
    const wrap = document.getElementById("category-chips");
    const categories = await api("/categories");
    const wishCount = getWishlist().length;

    wrap.innerHTML =
        `<button class="chip ${!state.categoryId && !state.wishlistOnly ? "active" : ""}" type="button" data-id="">Tất cả</button>` +
        `<button class="chip wishlist-chip ${state.wishlistOnly ? "active" : ""}" id="wishlist-filter-chip" type="button" data-wishlist="1">♥ Yêu thích (${wishCount})</button>` +
        categories.map((item) => {
            const active = !state.wishlistOnly && String(item.category_id) === String(state.categoryId) ? "active" : "";
            return `<button class="chip ${active}" type="button" data-id="${item.category_id}">${escapeHtml(item.name)}</button>`;
        }).join("");

    wrap.addEventListener("click", (event) => {
        const wishBtn = event.target.closest("[data-wishlist]");
        if (wishBtn) {
            state.wishlistOnly = !state.wishlistOnly;
            state.categoryId = "";
            state.page = 1;
            [...wrap.querySelectorAll(".chip")].forEach((chip) => chip.classList.remove("active"));
            if (state.wishlistOnly) {
                wishBtn.classList.add("active");
            } else {
                wrap.querySelector('[data-id=""]')?.classList.add("active");
            }
            loadProducts();
            return;
        }

        const button = event.target.closest("[data-id]");
        if (!button) return;
        state.wishlistOnly = false;
        state.categoryId = button.dataset.id;
        state.page = 1;
        [...wrap.querySelectorAll(".chip")].forEach((chip) => chip.classList.remove("active"));
        button.classList.add("active");
        loadProducts();
    });
}

async function loadProducts() {
    const listEl = document.getElementById("product-list");
    const params = new URLSearchParams({
        page: state.wishlistOnly ? 1 : state.page,
        limit: state.wishlistOnly ? 100 : 12,
        keyword: document.getElementById("keyword").value.trim(),
        minPrice: document.getElementById("min-price").value,
        maxPrice: document.getElementById("max-price").value,
        sort: document.getElementById("sort-select").value
    });

    if (state.categoryId) params.set("categoryId", state.categoryId);

    const data = await api(`/products?${params.toString()}`);
    let rows = data.products || [];
    let totalCount = data.totalProducts;

    if (state.wishlistOnly) {
        const wishSet = new Set(getWishlist());
        rows = rows.filter((p) => wishSet.has(String(p.ProductID)));
        totalCount = rows.length;
    }

    listEl.innerHTML = rows.length
        ? rows.map(productCard).join("")
        : `<div class="panel empty" style="grid-column: 1 / -1;">${state.wishlistOnly ? "Bạn chưa lưu sản phẩm yêu thích nào. Hãy bấm biểu tượng ♥ trên thẻ sản phẩm!" : "Không tìm thấy sản phẩm phù hợp. Bạn thử từ khóa khác hoặc bấm Đặt lại nhé."}</div>`;

    listEl.querySelectorAll("[data-quick-add]").forEach((btn) => {
        btn.addEventListener("click", () => quickAddToCart(btn.dataset.quickAdd));
    });

    listEl.querySelectorAll("[data-wish]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const active = toggleWishlist(btn.dataset.wish);
            btn.classList.toggle("active", active);
            updateWishlistChipText();
            toast(active ? "Đã thêm vào danh sách yêu thích ♥" : "Đã bỏ khỏi danh sách yêu thích");
            if (state.wishlistOnly && !active) {
                loadProducts();
            }
        });
    });

    const countEl = document.getElementById("catalog-count");
    if (countEl) {
        countEl.textContent = `Hiển thị ${totalCount} sản phẩm`;
    }

    if (state.wishlistOnly) {
        document.getElementById("page-label").textContent = `Danh sách yêu thích (${totalCount} sản phẩm)`;
        document.getElementById("prev-page").disabled = true;
        document.getElementById("next-page").disabled = true;
    } else {
        document.getElementById("page-label").textContent = `Trang ${data.currentPage}/${data.totalPages} (${data.totalProducts} sản phẩm)`;
        document.getElementById("prev-page").disabled = data.currentPage <= 1;
        document.getElementById("next-page").disabled = data.currentPage >= data.totalPages;
    }
}

function setupAutocomplete() {
    const input = document.getElementById("keyword");
    const box = document.getElementById("search-autocomplete");
    if (!input || !box) return;

    let timer = null;
    input.addEventListener("input", () => {
        clearTimeout(timer);
        const q = input.value.trim();
        if (q.length < 2) {
            box.classList.remove("open");
            box.innerHTML = "";
            return;
        }
        timer = setTimeout(async () => {
            try {
                const data = await api(`/products/suggest?q=${encodeURIComponent(q)}`);
                const items = data.products || [];
                if (!items.length) {
                    box.classList.remove("open");
                    return;
                }
                box.innerHTML = items.map((item) => `
                    <a class="autocomplete-item" href="product.html?id=${encodeURIComponent(item.ProductID)}">
                        <img src="${item.PathImage ? escapeHtml(item.PathImage) : FALLBACK_IMG}" alt="${escapeHtml(item.ProductName)}" onerror="this.onerror=null; this.src='${FALLBACK_IMG}';">
                        <div style="flex: 1; min-width: 0;">
                            <div style="font-size: 13.5px; font-weight: 650; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(item.ProductName)}</div>
                            <div style="font-size: 12px; color: #38bdf8; font-weight: 700;">${money(item.Price)} · ${escapeHtml(item.ProductID)}</div>
                        </div>
                    </a>
                `).join("");
                box.classList.add("open");
            } catch (err) {
                box.classList.remove("open");
            }
        }, 220);
    });

    document.addEventListener("click", (e) => {
        if (!box.contains(e.target) && e.target !== input) {
            box.classList.remove("open");
        }
    });
}

function setupVoiceSearch() {
    const btn = document.getElementById("voice-search-btn");
    const input = document.getElementById("keyword");
    if (!btn || !input) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        btn.addEventListener("click", () => {
            toast("Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói (hãy dùng Chrome hoặc Edge)", "err");
        });
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "vi-VN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    let listening = false;

    btn.addEventListener("click", () => {
        if (listening) {
            recognition.stop();
            return;
        }
        try {
            listening = true;
            btn.classList.add("recording");
            btn.textContent = "Đang nghe...";
            recognition.start();
        } catch (err) {
            listening = false;
            btn.classList.remove("recording");
            btn.textContent = "Nói";
        }
    });

    recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
            input.value = transcript.replace(/[.?!]+$/, "").trim();
            state.page = 1;
            toast(`Đã nhận giọng nói: "${input.value}"`);
            loadProducts().catch((error) => toast(error.message, "err"));
        }
    };

    recognition.onerror = () => {
        toast("Không nhận được giọng nói, bạn vui lòng thử lại", "err");
    };

    recognition.onend = () => {
        listening = false;
        btn.classList.remove("recording");
        btn.textContent = "Nói";
    };
}

function loadTesseractScript() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
        script.onload = () => resolve(window.Tesseract);
        script.onerror = () => reject(new Error("Không tải được thư viện AI OCR (cần kết nối Internet)"));
        document.head.appendChild(script);
    });
}

function setupOcrSearch() {
    const fileInput = document.getElementById("ocr-image-input");
    const statusEl = document.getElementById("ocr-status");
    const keywordEl = document.getElementById("keyword");
    if (!fileInput || !statusEl || !keywordEl) return;

    fileInput.addEventListener("change", async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        statusEl.style.display = "block";
        statusEl.textContent = "Đang khởi tạo AI OCR để trích xuất văn bản từ hình ảnh...";

        try {
            const Tesseract = await loadTesseractScript();
            statusEl.textContent = "Đang nhận diện chữ trong ảnh...";
            const result = await Tesseract.recognize(file, "vie+eng");
            const rawText = (result?.data?.text || "").replace(/\s+/g, " ").trim();
            if (!rawText) {
                statusEl.textContent = "Không đọc được chữ nào rõ ràng trong ảnh.";
                toast("Không trích xuất được chữ từ ảnh", "err");
                return;
            }
            const cleanQuery = rawText.split(" ").slice(0, 6).join(" ");
            keywordEl.value = cleanQuery;
            statusEl.textContent = `AI OCR trích xuất được: "${rawText}" -> Đang tìm theo: "${cleanQuery}"`;
            state.page = 1;
            await loadProducts();
        } catch (error) {
            statusEl.textContent = error.message;
            toast(error.message, "err");
        }
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    const initialKw = urlParams.get("keyword") || "";
    if (initialKw) {
        document.getElementById("keyword").value = initialKw;
    }

    try {
        await loadCategories();
        await loadProducts();
    } catch (error) {
        toast(error.message, "err");
    }

    setupAutocomplete();
    setupVoiceSearch();
    setupOcrSearch();

    document.getElementById("search-form").addEventListener("submit", (event) => {
        event.preventDefault();
        document.getElementById("search-autocomplete").classList.remove("open");
        state.page = 1;
        loadProducts().catch((error) => toast(error.message, "err"));
    });

    document.getElementById("sort-select").addEventListener("change", () => {
        state.page = 1;
        loadProducts().catch((error) => toast(error.message, "err"));
    });

    document.getElementById("reset-filter-btn").addEventListener("click", () => {
        document.getElementById("search-form").reset();
        state.categoryId = "";
        state.wishlistOnly = false;
        state.page = 1;
        document.querySelectorAll("#category-chips .chip").forEach((chip, idx) => {
            chip.classList.toggle("active", idx === 0);
        });
        loadProducts().catch((error) => toast(error.message, "err"));
    });

    document.getElementById("prev-page").addEventListener("click", () => {
        state.page -= 1;
        loadProducts().catch((error) => toast(error.message, "err"));
    });

    document.getElementById("next-page").addEventListener("click", () => {
        state.page += 1;
        loadProducts().catch((error) => toast(error.message, "err"));
    });
});
