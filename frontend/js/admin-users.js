let allUsers = [];

function memberTierBadge(spent, role) {
    if (role === "admin") {
        return `<span class="status-badge status-shipping">Quản trị viên</span>`;
    }
    const val = Number(spent || 0);
    if (val >= 20000000) return `<span class="status-badge status-pending">VIP Kim Cương</span>`;
    if (val >= 5000000) return `<span class="status-badge status-completed">Thành viên Vàng</span>`;
    return `<span class="status-badge status-confirmed">Thành viên</span>`;
}

function renderUsers(keyword = "") {
    const wrap = document.getElementById("users-table");
    const badge = document.getElementById("user-total-badge");
    const kw = keyword.trim().toLowerCase();

    const rows = kw
        ? allUsers.filter((u) => `${u.full_name} ${u.email} ${u.phone || ""} ${u.address || ""}`.toLowerCase().includes(kw))
        : allUsers;

    if (badge) badge.textContent = `${rows.length} tài khoản`;

    wrap.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th style="text-align: left;">Họ và tên / Email</th>
                    <th>Số điện thoại</th>
                    <th style="text-align: left;">Địa chỉ</th>
                    <th>Số đơn</th>
                    <th>Tổng chi tiêu</th>
                    <th>Phân hạng</th>
                </tr>
            </thead>
            <tbody>
                ${rows.map((u) => `
                    <tr>
                        <td style="text-align: center;"><span class="badge-code">#${u.user_id}</span></td>
                        <td class="wrap">
                            <strong>${escapeHtml(u.full_name)}</strong><br>
                            <span class="muted" style="font-size: 12.5px;">${escapeHtml(u.email)}</span>
                        </td>
                        <td style="text-align: center;">${escapeHtml(u.phone || "—")}</td>
                        <td class="wrap" style="font-size: 13px;">${escapeHtml(u.address || "—")}</td>
                        <td style="text-align: center; font-weight: 700;">${u.order_count || 0}</td>
                        <td style="text-align: right;"><span class="price" style="font-size: 14.5px;">${money(u.total_spent)}</span></td>
                        <td style="text-align: center;">${memberTierBadge(u.total_spent, u.role)}</td>
                    </tr>
                `).join("") || `<tr><td colspan="7" class="empty">Không tìm thấy khách hàng phù hợp.</td></tr>`}
            </tbody>
        </table>
    `;
}

document.addEventListener("DOMContentLoaded", async () => {
    if (!requireAdmin()) return;

    try {
        const data = await api("/auth/users");
        allUsers = data.users || [];
        renderUsers();
    } catch (error) {
        const hint = error.status === 404
            ? "Hãy chạy docker compose up -d --build để kích hoạt API /api/auth/users trên Backend."
            : error.message;
        document.getElementById("users-table").innerHTML = `<div class="empty">${escapeHtml(hint)}</div>`;
    }

    const searchInput = document.getElementById("user-search");
    if (searchInput) {
        searchInput.addEventListener("input", () => renderUsers(searchInput.value));
    }
});
