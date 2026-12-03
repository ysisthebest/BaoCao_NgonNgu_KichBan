const ORDER_STATUS_LABEL = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    completed: "Hoàn tất",
    cancelled: "Đã hủy"
};

function renderDonutGauge(percent, color, title, subtitle) {
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    const radius = 26;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;

    return `
        <div class="donut-box">
            <div class="donut-svg-wrap">
                <svg viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="${radius}" fill="none" stroke="#1e2c45" stroke-width="5"></circle>
                    <circle cx="32" cy="32" r="${radius}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
                </svg>
                <div class="donut-pct">${pct}%</div>
            </div>
            <div class="donut-meta">
                <strong>${escapeHtml(title)}</strong>
                <span>${escapeHtml(subtitle)}</span>
            </div>
        </div>
    `;
}

async function loadContacts() {
    const tableEl = document.getElementById("contact-table");
    if (!tableEl) return [];

    try {
        const contacts = await api("/contacts");
        tableEl.innerHTML = `
            <table class="compact-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th style="text-align: left;">Khách hàng</th>
                        <th style="text-align: left;">Chủ đề &amp; Nội dung</th>
                        <th>Ngày gửi</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    ${contacts.map((c) => `
                        <tr>
                            <td style="text-align: center;"><span class="badge-code">#${c.contact_id}</span></td>
                            <td class="wrap">
                                <strong>${escapeHtml(c.full_name)}</strong><br>
                                <span class="muted" style="font-size: 12.5px;">${escapeHtml(c.email)}</span>
                                ${c.phone ? `<br><span class="muted" style="font-size: 12.5px;">${escapeHtml(c.phone)}</span>` : ""}
                            </td>
                            <td class="wrap">
                                <strong>${escapeHtml(c.subject)}</strong><br>
                                <span class="muted" style="font-size: 13px;">${escapeHtml(c.message)}</span>
                            </td>
                            <td style="text-align: center; font-size: 12.5px;">${escapeHtml(formatDate(c.created_at))}</td>
                            <td style="text-align: center;">
                                <span class="status-badge status-${escapeHtml(c.status)}">${c.status === "replied" ? "Đã phản hồi" : "Mới nhận"}</span>
                            </td>
                            <td style="text-align: center;">
                                <button class="btn btn-small ${c.status === "replied" ? "btn-ghost" : "btn-soft"}" type="button" data-toggle-contact="${c.contact_id}" data-next="${c.status === "replied" ? "new" : "replied"}">
                                    ${c.status === "replied" ? "Đánh dấu mới" : "Đã phản hồi"}
                                </button>
                            </td>
                        </tr>
                    `).join("") || `<tr><td colspan="6" class="empty">Chưa có tin nhắn liên hệ nào.</td></tr>`}
                </tbody>
            </table>
        `;

        tableEl.querySelectorAll("[data-toggle-contact]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                try {
                    await api(`/contacts/${btn.dataset.toggleContact}/status`, {
                        method: "PATCH",
                        body: { status: btn.dataset.next }
                    });
                    toast("Đã cập nhật trạng thái liên hệ");
                    await loadContacts();
                } catch (error) {
                    toast(error.message, "err");
                }
            });
        });

        return contacts;
    } catch (error) {
        const hint = error.status === 404
            ? "Backend Docker chưa được build lại cho API /api/contacts. Hãy chạy: docker compose up -d --build"
            : error.message;
        tableEl.innerHTML = `<div class="empty">${escapeHtml(hint)}</div>`;
        return [];
    }
}

function renderRecentOrders(orders) {
    const wrap = document.getElementById("recent-orders-table");
    if (!wrap) return;
    const recent = orders.slice(0, 5);

    wrap.innerHTML = `
        <table class="compact-table">
            <thead>
                <tr>
                    <th>Mã đơn</th>
                    <th style="text-align: left;">Khách hàng</th>
                    <th style="text-align: left;">Sản phẩm đặt mua</th>
                    <th>Thời gian</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                </tr>
            </thead>
            <tbody>
                ${recent.map((o) => `
                    <tr>
                        <td style="text-align: center;"><span class="badge-code">#${o.order_id}</span></td>
                        <td class="wrap">
                            <strong>${escapeHtml(o.customer_name)}</strong><br>
                            <span class="muted" style="font-size: 12.5px;">${escapeHtml(o.phone)}</span>
                        </td>
                        <td class="wrap" style="font-size: 13px;">
                            ${(o.order_items || []).map((item) => `${escapeHtml(item.product_name)} × ${item.quantity}`).join("<br>") || "—"}
                        </td>
                        <td style="text-align: center; font-size: 12.5px;">${escapeHtml(formatDate(o.created_at))}</td>
                        <td style="text-align: right;"><span class="price" style="font-size: 14.5px;">${money(o.total_amount)}</span></td>
                        <td style="text-align: center;">
                            <span class="status-badge status-${escapeHtml(o.status)}">${escapeHtml(ORDER_STATUS_LABEL[o.status] || o.status)}</span>
                        </td>
                    </tr>
                `).join("") || `<tr><td colspan="6" class="empty">Chưa có đơn đặt hàng nào.</td></tr>`}
            </tbody>
        </table>
    `;
}

function renderLowStock(el, items) {
    if (!el) return;
    el.innerHTML = items.length ? items.map((p) => {
        const qty = Number(p.Quantity || 0);
        const badgeCls = qty <= 0 ? "stock-out" : "stock-low";
        const badgeText = qty <= 0 ? "Hết hàng" : `Còn ${qty} ${escapeHtml(p.Unit || "sp")}`;
        return `
            <div class="insight-row">
                <div style="min-width: 0;">
                    <div style="font-weight: 650; font-size: 14px; color: var(--ink);">${escapeHtml(p.ProductName)}</div>
                    <div class="muted" style="font-size: 12px;"><span class="badge-code" style="font-size: 11px; padding: 2px 6px;">${escapeHtml(p.ProductID)}</span> · ${escapeHtml(p.ProductType || "Chưa phân loại")}</div>
                </div>
                <span class="stock-badge ${badgeCls}">${badgeText}</span>
            </div>
        `;
    }).join("") : `<div class="empty">Kho hàng đang dồi dào, chưa có sản phẩm nào dưới 15 đơn vị.</div>`;
}

function renderTopSelling(el, items) {
    if (!el) return;
    const maxSold = Math.max(...items.map((t) => Number(t.total_sold || 0)), 1);
    el.innerHTML = items.length ? items.map((item, idx) => {
        const sold = Number(item.total_sold || 0);
        const pct = Math.max(10, Math.round((sold / maxSold) * 100));
        const medalCls = idx < 3 ? `top-${idx + 1}` : "";
        return `
            <div class="rank-item">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                    <div style="display: flex; align-items: center; min-width: 0;">
                        <span class="rank-medal ${medalCls}">${idx + 1}</span>
                        <strong style="font-size: 13.5px; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(item.product_name)}</strong>
                    </div>
                    <span style="font-size: 13px; font-weight: 700; color: #38bdf8; white-space: nowrap;">${sold} đã bán</span>
                </div>
                <div class="rank-bar-track">
                    <div class="rank-bar-fill" style="width: ${pct}%;"></div>
                </div>
                <div class="muted" style="font-size: 12px; display: flex; justify-content: space-between;">
                    <span>Mã: ${escapeHtml(item.ProductID)}</span>
                    <span>Doanh thu: <strong style="color: #e2e8f0;">${money(item.total_revenue)}</strong></span>
                </div>
            </div>
        `;
    }).join("") : `<div class="empty">Chưa có dữ liệu bán hàng.</div>`;
}

function fallbackTopSellingFromOrders(orders) {
    const map = new Map();
    orders.filter((o) => o.status !== "cancelled").forEach((order) => {
        (order.order_items || []).forEach((item) => {
            const cur = map.get(item.ProductID) || {
                ProductID: item.ProductID,
                product_name: item.product_name,
                total_sold: 0,
                total_revenue: 0
            };
            cur.total_sold += Number(item.quantity || 0);
            cur.total_revenue += Number(item.line_total || 0);
            map.set(item.ProductID, cur);
        });
    });
    return [...map.values()].sort((a, b) => b.total_sold - a.total_sold).slice(0, 5);
}

function renderCategoryAnalytics(productList, orders, contacts) {
    const barsEl = document.getElementById("category-bars");
    const donutsEl = document.getElementById("performance-donuts");
    if (!barsEl || !donutsEl) return;

    const countsByType = new Map();
    productList.forEach((p) => {
        const key = p.ProductType || "Khác";
        countsByType.set(key, (countsByType.get(key) || 0) + Number(p.Quantity || 0));
    });

    const topCats = [...countsByType.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);
    const totalUnits = Math.max(productList.reduce((s, p) => s + Number(p.Quantity || 0), 0), 1);
    const colors = ["#a855f7", "#10b981", "#38bdf8", "#f59e0b"];

    barsEl.innerHTML = topCats.map(([name, qty], i) => {
        const pct = Math.round((qty / totalUnits) * 100);
        return `
            <div class="analytics-bar-col">
                <div class="analytics-bar-label">
                    <span class="bar-dot" style="background: ${colors[i % colors.length]};"></span>
                    <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(name)}</span>
                </div>
                <div class="analytics-bar-val">${qty}<span>${pct}% kho</span></div>
                <div class="thin-track">
                    <div class="thin-fill" style="width: ${Math.max(8, pct)}%; background: ${colors[i % colors.length]};"></div>
                </div>
            </div>
        `;
    }).join("");

    const completedRate = orders.length
        ? (orders.filter((o) => o.status === "completed").length / orders.length) * 100
        : 0;
    const inStockRate = productList.length
        ? (productList.filter((p) => Number(p.Quantity || 0) > 0).length / productList.length) * 100
        : 100;
    const repliedRate = contacts.length
        ? (contacts.filter((c) => c.status === "replied").length / contacts.length) * 100
        : 100;

    donutsEl.innerHTML =
        renderDonutGauge(completedRate, "#f43f5e", "Đơn hoàn tất", "Tỷ lệ giao thành công") +
        renderDonutGauge(inStockRate, "#3b82f6", "Sẵn hàng trong kho", "Mã sản phẩm còn tồn > 0") +
        renderDonutGauge(repliedRate, "#f59e0b", "Phản hồi khách hàng", "Tin nhắn liên hệ đã xử lý");
}

document.addEventListener("DOMContentLoaded", async () => {
    if (!requireAdmin()) return;
    const stats = document.getElementById("stats");
    const lowStockEl = document.getElementById("low-stock-list");
    const topSellingEl = document.getElementById("top-selling-list");
    const todayLabel = document.getElementById("today-label");
    const welcomeName = document.getElementById("admin-welcome-name");
    const heroSummary = document.getElementById("admin-hero-summary");

    const user = currentUser();
    if (welcomeName && user && user.full_name) {
        welcomeName.textContent = user.full_name.split(" ").pop() || "Admin";
    }

    if (todayLabel) {
        todayLabel.textContent = new Date().toLocaleDateString("vi-VN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric"
        }).toUpperCase();
    }

    const results = await Promise.allSettled([
        api("/products?limit=100"),
        api("/categories"),
        api("/orders"),
        loadContacts(),
        api("/orders/stats")
    ]);

    const products = results[0].status === "fulfilled" ? results[0].value : null;
    const categories = results[1].status === "fulfilled" ? results[1].value : [];
    const orders = results[2].status === "fulfilled" ? results[2].value : [];
    const contacts = results[3].status === "fulfilled" ? results[3].value : [];
    const orderStats = results[4].status === "fulfilled" ? results[4].value : null;

    if (!products) {
        stats.innerHTML = `<div class="panel empty" style="grid-column: 1 / -1;">${escapeHtml(results[0].reason?.message || "Không tải được dữ liệu tổng quan")}</div>`;
        return;
    }

    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const shippingOrders = orders.filter((o) => o.status === "shipping").length;
    const revenue = validOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const newContacts = contacts.filter((c) => c.status === "new").length;
    const productList = products.products || [];

    const lowStock = orderStats
        ? (orderStats.lowStockProducts || [])
        : productList.filter((p) => Number(p.Quantity || 0) <= 15).sort((a, b) => a.Quantity - b.Quantity).slice(0, 8);

    if (heroSummary) {
        heroSummary.innerHTML = `Hệ thống đang vận hành <span class="highlight-green">${products.totalProducts} sản phẩm</span> thuộc ${categories.length} danh mục, có <span class="highlight-green">${pendingOrders} đơn chờ duyệt</span> và ${newContacts} tin nhắn liên hệ mới.`;
    }

    stats.innerHTML = `
        <article class="kpi-card">
            <div class="kpi-top">
                <div class="kpi-top-left">
                    <div class="kpi-icon kpi-emerald">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    </div>
                    <span class="kpi-label" style="margin: 0;">Doanh thu hợp lệ</span>
                </div>
                <span class="kpi-pill green">+${validOrders.length} đơn</span>
            </div>
            <div class="kpi-value" style="font-size: 22px;">${money(revenue)}</div>
            <div class="kpi-foot">Không tính các đơn đã hủy</div>
        </article>

        <article class="kpi-card">
            <div class="kpi-top">
                <div class="kpi-top-left">
                    <div class="kpi-icon kpi-blue">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
                    </div>
                    <span class="kpi-label" style="margin: 0;">Tổng đơn hàng</span>
                </div>
                <span class="kpi-pill blue">${pendingOrders} chờ duyệt</span>
            </div>
            <div class="kpi-value">${orders.length}</div>
            <div class="kpi-foot">Đang giao: <strong>${shippingOrders} đơn</strong></div>
        </article>

        <article class="kpi-card">
            <div class="kpi-top">
                <div class="kpi-top-left">
                    <div class="kpi-icon kpi-amber">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                    </div>
                    <span class="kpi-label" style="margin: 0;">Sản phẩm kho</span>
                </div>
                <span class="kpi-pill amber">${lowStock.length} sắp hết</span>
            </div>
            <div class="kpi-value">${products.totalProducts}</div>
            <div class="kpi-foot">Phân bổ trên <strong>${categories.length} danh mục</strong></div>
        </article>

        <article class="kpi-card">
            <div class="kpi-top">
                <div class="kpi-top-left">
                    <div class="kpi-icon kpi-purple">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    </div>
                    <span class="kpi-label" style="margin: 0;">Phản hồi khách</span>
                </div>
                <span class="kpi-pill purple">${newContacts} mới</span>
            </div>
            <div class="kpi-value">${contacts.length}</div>
            <div class="kpi-foot">${newContacts > 0 ? `Cần phản hồi <strong>${newContacts} tin</strong>` : "Đã xử lý toàn bộ"}</div>
        </article>
    `;

function buildTimeSeries(orders, mode, metric) {
    const valid = orders.filter((o) => o.status !== "cancelled");
    const buckets = [];
    const now = new Date();

    if (mode === "monthly") {
        for (let i = 5; i >= 0; i -= 1) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
            buckets.push({
                key,
                label: `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`,
                fullLabel: `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`,
                value: 0
            });
        }
        const map = new Map(buckets.map((b) => [b.key, b]));
        valid.forEach((o) => {
            const dt = new Date(o.created_at);
            const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
            const target = map.get(key);
            if (!target) return;
            target.value += metric === "revenue" ? Number(o.total_amount || 0) : 1;
        });
        return buckets;
    }

    // 10 ngày gần nhất
    for (let i = 9; i >= 0; i -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        buckets.push({
            key,
            label: `${dd}/${mm}`,
            fullLabel: `Ngày ${dd}/${mm}/${d.getFullYear()}`,
            value: 0
        });
    }
    const map = new Map(buckets.map((b) => [b.key, b]));
    valid.forEach((o) => {
        const dt = new Date(o.created_at);
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        const target = map.get(key);
        if (!target) return;
        target.value += metric === "revenue" ? Number(o.total_amount || 0) : 1;
    });
    return buckets;
}

function buildSmoothPath(points) {
    if (points.length === 0) return "";
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i += 1) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const midX = (p0.x + p1.x) / 2;
        d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
}

function renderLineAreaChart(containerId, series, { color, gradId, formatTick, formatTooltip }) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;

    const W = 540;
    const H = 230;
    const padL = 52;
    const padR = 18;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxVal = Math.max(...series.map((s) => s.value), 1);
    const niceMax = maxVal * 1.15;

    const points = series.map((item, idx) => {
        const x = padL + (series.length === 1 ? plotW / 2 : (idx / (series.length - 1)) * plotW);
        const y = padT + plotH - (item.value / niceMax) * plotH;
        return { ...item, x, y };
    });

    const linePath = buildSmoothPath(points);
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const gridSteps = 4;
    const gridLines = [];
    for (let i = 0; i <= gridSteps; i += 1) {
        const y = padT + (plotH / gridSteps) * i;
        const val = niceMax * (1 - i / gridSteps);
        gridLines.push(`
            <line class="chart-grid-line" x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}"></line>
            <text class="chart-axis-text" x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${escapeHtml(formatTick(val))}</text>
        `);
    }

    const xLabels = points.map((p) => `
        <text class="chart-axis-text" x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle">${escapeHtml(p.label)}</text>
    `).join("");

    const dots = points.map((p, idx) => `
        <circle class="chart-dot" data-idx="${idx}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#0b1120" stroke="${color}" stroke-width="2.5"></circle>
    `).join("");

    wrap.innerHTML = `
        <div class="chart-tooltip" id="${containerId}-tip"></div>
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
            <defs>
                <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${color}" stop-opacity="0.34"></stop>
                    <stop offset="100%" stop-color="${color}" stop-opacity="0.01"></stop>
                </linearGradient>
            </defs>
            ${gridLines.join("")}
            <path d="${areaPath}" fill="url(#${gradId})"></path>
            <path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round"></path>
            ${dots}
            ${xLabels}
        </svg>
    `;

    const tip = document.getElementById(`${containerId}-tip`);
    wrap.querySelectorAll(".chart-dot").forEach((dot) => {
        dot.addEventListener("mouseenter", () => {
            const p = points[Number(dot.dataset.idx)];
            const pctX = (p.x / W) * 100;
            const pctY = (p.y / H) * 100;
            tip.style.left = `${Math.min(86, Math.max(14, pctX))}%`;
            tip.style.top = `${Math.max(16, pctY)}%`;
            tip.innerHTML = `<span style="color:#94a3b8;font-size:11.5px;">${escapeHtml(p.fullLabel)}</span><strong>${escapeHtml(formatTooltip(p.value))}</strong>`;
            tip.classList.add("show");
        });
        dot.addEventListener("mouseleave", () => {
            tip.classList.remove("show");
        });
    });
}

function setupDashboardCharts(orders) {
    function drawRevenue(mode) {
        const series = buildTimeSeries(orders, mode, "revenue");
        renderLineAreaChart("revenue-line-chart", series, {
            color: "#38bdf8",
            gradId: "revAreaGrad",
            formatTick: (v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}Tr` : (v >= 1000 ? `${Math.round(v / 1000)}k` : "0")),
            formatTooltip: (v) => money(v)
        });
    }

    function drawOrders(mode) {
        const series = buildTimeSeries(orders, mode, "orders");
        renderLineAreaChart("orders-line-chart", series, {
            color: "#34d399",
            gradId: "ordAreaGrad",
            formatTick: (v) => `${Math.round(v)}`,
            formatTooltip: (v) => `${v} đơn hàng`
        });
    }

    drawRevenue("daily");
    drawOrders("daily");

    const revToggle = document.getElementById("rev-chart-toggle");
    if (revToggle) {
        revToggle.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-mode]");
            if (!btn) return;
            revToggle.querySelectorAll(".chart-toggle-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            drawRevenue(btn.dataset.mode);
        });
    }

    const ordToggle = document.getElementById("ord-chart-toggle");
    if (ordToggle) {
        ordToggle.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-mode]");
            if (!btn) return;
            ordToggle.querySelectorAll(".chart-toggle-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            drawOrders(btn.dataset.mode);
        });
    }
}

    setupDashboardCharts(orders);
    renderCategoryAnalytics(productList, orders, contacts);
    renderLowStock(lowStockEl, lowStock);

    const topSelling = orderStats
        ? (orderStats.topSellingProducts || [])
        : fallbackTopSellingFromOrders(orders);
    renderTopSelling(topSellingEl, topSelling);

    renderRecentOrders(orders);
});
