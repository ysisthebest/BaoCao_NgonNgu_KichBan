function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function money(value) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND"
    }).format(Number(value || 0));
}

function formatDate(value) {
    if (!value) return "";
    return new Date(value).toLocaleString("vi-VN");
}

function toast(message, type = "ok") {
    let element = document.querySelector(".toast");
    if (!element) {
        element = document.createElement("div");
        element.className = "toast";
        document.body.appendChild(element);
    }
    element.textContent = message;
    element.dataset.type = type;
    element.classList.add("show");
    clearTimeout(element._timer);
    element._timer = setTimeout(() => element.classList.remove("show"), 3200);
}

// Dọn sạch phiên cũ từng lưu ở localStorage (chuyển sang Session Cookie để tự xóa khi đóng trình duyệt)
localStorage.removeItem("token");
localStorage.removeItem("user");

function setSessionCookie(name, value) {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax`;
}

function getSessionCookie(name) {
    const prefix = `${name}=`;
    const parts = document.cookie ? document.cookie.split("; ") : [];
    for (const part of parts) {
        if (part.startsWith(prefix)) {
            return decodeURIComponent(part.slice(prefix.length));
        }
    }
    return "";
}

function deleteSessionCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
}

function getToken() {
    return getSessionCookie("techstore_token");
}

function currentUser() {
    try {
        const raw = getSessionCookie("techstore_user");
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        return null;
    }
}

function saveSession(data) {
    setSessionCookie("techstore_token", data.token);
    setSessionCookie("techstore_user", JSON.stringify(data.user));
}

function clearSession() {
    deleteSessionCookie("techstore_token");
    deleteSessionCookie("techstore_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}

function pagePrefix() {
    const path = location.pathname;
    if (path.includes("/admin/")) return "admin";
    if (path.includes("/pages/")) return "pages";
    return "root";
}

function appPath(target) {
    const area = pagePrefix();
    const map = {
        home: { root: "index.html", pages: "../index.html", admin: "../index.html" },
        products: { root: "pages/products.html", pages: "products.html", admin: "../pages/products.html" },
        product: { root: "pages/product.html", pages: "product.html", admin: "../pages/product.html" },
        cart: { root: "pages/cart.html", pages: "cart.html", admin: "../pages/cart.html" },
        orders: { root: "pages/orders.html", pages: "orders.html", admin: "../pages/orders.html" },
        contact: { root: "pages/contact.html", pages: "contact.html", admin: "../pages/contact.html" },
        login: { root: "pages/login.html", pages: "login.html", admin: "../pages/login.html" },
        register: { root: "pages/register.html", pages: "register.html", admin: "../pages/register.html" },
        admin: { root: "admin/index.html", pages: "../admin/index.html", admin: "index.html" }
    };
    return map[target][area];
}

function requireLogin() {
    const token = typeof getToken === "function" ? getToken() : "";
    if (!currentUser() || !token) {
        clearSession();
        location.href = `${appPath("login")}?next=${encodeURIComponent(location.href)}`;
        return false;
    }
    return true;
}

function requireAdmin() {
    const token = typeof getToken === "function" ? getToken() : "";
    const user = currentUser();
    if (!user || user.role !== "admin" || !token) {
        clearSession();
        location.href = `${appPath("login")}?next=${encodeURIComponent(location.href)}&role=admin`;
        return false;
    }
    return true;
}

function getWishlist() {
    try {
        const list = JSON.parse(localStorage.getItem("techstore_wishlist") || "[]");
        return Array.isArray(list) ? list.map(String) : [];
    } catch (error) {
        return [];
    }
}

function isWishlisted(productId) {
    return getWishlist().includes(String(productId));
}

function toggleWishlist(productId) {
    const id = String(productId);
    const list = new Set(getWishlist());
    let active = false;
    if (list.has(id)) {
        list.delete(id);
    } else {
        list.add(id);
        active = true;
    }
    localStorage.setItem("techstore_wishlist", JSON.stringify([...list]));
    return active;
}
