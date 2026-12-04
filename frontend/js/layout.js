async function refreshCartBadge() {
    const cartLinks = document.querySelectorAll('.nav a[href*="cart.html"]');
    if (!cartLinks.length) return;

    const user = currentUser();
    const token = typeof getToken === "function" ? getToken() : "";
    if (!user || !token) {
        cartLinks.forEach((link) => {
            const old = link.querySelector(".nav-badge");
            if (old) old.remove();
        });
        return;
    }

    try {
        const cart = await api("/cart");
        const count = (cart.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
        cartLinks.forEach((link) => {
            let badge = link.querySelector(".nav-badge");
            if (count > 0) {
                if (!badge) {
                    badge = document.createElement("span");
                    badge.className = "nav-badge";
                    link.appendChild(badge);
                }
                badge.textContent = count;
            } else if (badge) {
                badge.remove();
            }
        });
    } catch (error) {
        // Bỏ qua nếu chưa đăng nhập hoặc phiên vừa bị xóa
    }
}
window.refreshCartBadge = refreshCartBadge;

function renderAuthSlot(slot) {
    if (!slot) return;
    const user = currentUser();
    const token = typeof getToken === "function" ? getToken() : "";

    if (!user || !token) {
        slot.innerHTML = `<a href="${appPath("login")}">Đăng nhập</a><a class="btn btn-small btn-pill" href="${appPath("register")}">Đăng ký</a>`;
        return;
    }

    const isAdminArea = pagePrefix() === "admin";
    const adminLink = user.role === "admin" && !isAdminArea
        ? `<a href="${appPath("admin")}">Quản trị</a>`
        : "";
    slot.innerHTML = `${adminLink}<span class="user-name">${escapeHtml(user.full_name)}</span><button type="button" class="btn btn-small btn-ghost" id="logout-btn">Đăng xuất</button>`;

    document.getElementById("logout-btn").addEventListener("click", async () => {
        try {
            await api("/auth/logout", { method: "POST" });
        } catch (error) {
            // Token hết hạn vẫn xóa phiên ở trình duyệt.
        }
        clearSession();
        location.href = appPath("home");
    });
}

function isProtectedPage() {
    if (pagePrefix() === "admin") return true;
    const file = location.pathname.split("/").pop() || "";
    return ["cart.html", "checkout.html", "orders.html"].includes(file);
}

async function verifyActiveSession(slot) {
    const token = typeof getToken === "function" ? getToken() : "";
    const user = currentUser();
    if (!user || !token) return;

    try {
        await api("/auth/me");
        refreshCartBadge();
    } catch (error) {
        if (error.status === 401) {
            clearSession();
            renderAuthSlot(slot);
            refreshCartBadge();
            if (isProtectedPage()) {
                const roleHint = pagePrefix() === "admin" ? "&role=admin" : "";
                location.href = `${appPath("login")}?next=${encodeURIComponent(location.href)}${roleHint}`;
            }
        }
    }
}

function markActiveNav() {
    const currentFile = location.pathname.split("/").pop() || "index.html";
    const isAdminArea = pagePrefix() === "admin";

    document.querySelectorAll(".nav a, .admin-sidebar a.sidebar-link").forEach((link) => {
        const href = link.getAttribute("href") || "";
        if (isAdminArea && href.startsWith("../")) return;
        const targetFile = href.split("?")[0].split("/").pop() || "index.html";
        if (targetFile === currentFile) {
            link.classList.add("nav-active");
        }
    });
}

function setupNavigationToggle() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".nav");
    const sidebar = document.querySelector(".admin-sidebar");

    if (!toggle) return;

    if (sidebar) {
        let backdrop = document.querySelector(".sidebar-backdrop");
        if (!backdrop) {
            backdrop = document.createElement("div");
            backdrop.className = "sidebar-backdrop";
            document.body.appendChild(backdrop);
        }
        toggle.addEventListener("click", () => {
            const willOpen = !sidebar.classList.contains("open");
            sidebar.classList.toggle("open", willOpen);
            backdrop.classList.toggle("open", willOpen);
        });
        backdrop.addEventListener("click", () => {
            sidebar.classList.remove("open");
            backdrop.classList.remove("open");
        });
        return;
    }

    if (nav) {
        toggle.addEventListener("click", () => nav.classList.toggle("open"));
    }
}

function renderStoreFooter() {
    if (pagePrefix() === "admin" || document.querySelector(".site-footer")) return;
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
        <div class="footer-inner">
            <div>
                <strong>TechStore AI</strong> · Cửa hàng thiết bị công nghệ thông minh cho học tập &amp; làm việc
            </div>
            <div class="footer-links">
                <a href="${appPath("home")}">Trang chủ</a>
                <a href="${appPath("products")}">Sản phẩm</a>
                <a href="${appPath("orders")}">Hóa đơn</a>
                <a href="${appPath("contact")}">Liên hệ</a>
            </div>
        </div>
    `;
    document.body.appendChild(footer);
}

function enhanceAdminChrome() {
    if (pagePrefix() !== "admin") return;

    const pageTitles = {
        "index.html": "Tổng quan",
        "products.html": "Quản lý sản phẩm",
        "categories.html": "Quản lý danh mục",
        "orders.html": "Quản lý đơn hàng",
        "coupons.html": "Quản lý khuyến mãi",
        "users.html": "Quản lý khách hàng",
        "contacts.html": "Liên hệ & Phản hồi"
    };
    const file = location.pathname.split("/").pop() || "index.html";
    const title = pageTitles[file] || "Quản trị";

    const sidebar = document.querySelector(".admin-sidebar");
    if (sidebar && !sidebar.querySelector(".sidebar-brand")) {
        const brand = document.createElement("a");
        brand.className = "sidebar-brand";
        brand.href = "index.html";
        brand.innerHTML = `
            <span class="sidebar-brand-mark">T</span>
            <span class="sidebar-brand-text">
                <strong>TechStore</strong>
                <span>v3.6 · admin</span>
            </span>
        `;
        sidebar.insertBefore(brand, sidebar.firstChild);
    }

    const header = document.querySelector(".site-header.admin-header");
    if (header && !header.querySelector(".topbar-breadcrumb")) {
        const logo = header.querySelector(".logo");
        const bc = document.createElement("div");
        bc.className = "topbar-breadcrumb";
        bc.innerHTML = `<span>Workspace</span><span>&rsaquo;</span><strong>${escapeHtml(title)}</strong>`;
        if (logo) {
            logo.replaceWith(bc);
        } else {
            header.insertBefore(bc, header.querySelector("#auth-slot"));
        }
    }
}

function ensureStoreLogo() {
    if (pagePrefix() === "admin") return;
    const logo = document.querySelector(".site-header:not(.admin-header) .logo");
    if (!logo || logo.querySelector("img")) return;
    const imgSrc = pagePrefix() === "pages" ? "../assets/logo-shop.png" : "assets/logo-shop.png";
    const label = logo.textContent.trim() || "TechStore";
    logo.innerHTML = `<img class="logo-img" src="${imgSrc}" alt="TechStore Logo"><span>${escapeHtml(label)}</span>`;
}

document.addEventListener("DOMContentLoaded", () => {
    const slot = document.getElementById("auth-slot");
    const nav = document.querySelector(".nav");

    ensureStoreLogo();
    enhanceAdminChrome();
    setupNavigationToggle();

    if (nav && pagePrefix() !== "admin") {
        const hasContact = nav.querySelector('a[href*="contact.html"]');
        if (!hasContact && slot) {
            const contactLink = document.createElement("a");
            contactLink.href = appPath("contact");
            contactLink.textContent = "Liên hệ";
            nav.insertBefore(contactLink, slot);
        }
    }

    renderAuthSlot(slot);
    markActiveNav();
    renderStoreFooter();
    verifyActiveSession(slot);
});
