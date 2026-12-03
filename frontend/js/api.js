function readAuthToken() {
    if (typeof getToken === "function") return getToken();
    const prefix = "techstore_token=";
    const parts = document.cookie ? document.cookie.split("; ") : [];
    for (const part of parts) {
        if (part.startsWith(prefix)) {
            return decodeURIComponent(part.slice(prefix.length));
        }
    }
    return "";
}

async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = readAuthToken();

    if (token) headers.set("Authorization", `Bearer ${token}`);

    let body = options.body;
    if (body && !(body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
        body = JSON.stringify(body);
    }

    const response = await fetch(`${window.API_BASE}${path}`, {
        method: options.method || "GET",
        headers,
        body
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (response.status === 401 && !path.startsWith("/auth/login") && !path.startsWith("/auth/register")) {
        if (typeof clearSession === "function") clearSession();
    }

    if (!response.ok || (data && data.success === false)) {
        const error = new Error(data && data.message ? data.message : "Có lỗi xảy ra");
        error.status = response.status;
        throw error;
    }

    return data;
}

async function downloadFile(path, filename) {
    const token = readAuthToken();
    const response = await fetch(`${window.API_BASE}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    if (response.status === 401 && typeof clearSession === "function") {
        clearSession();
    }

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Không xuất được file");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
