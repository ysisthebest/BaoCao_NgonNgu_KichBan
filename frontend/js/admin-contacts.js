let allContacts = [];
let statusFilter = "";
let keywordFilter = "";

function renderContactsTable() {
    const wrap = document.getElementById("contacts-page-table");
    if (!wrap) return;

    const kw = keywordFilter.trim().toLowerCase();
    const rows = allContacts.filter((c) => {
        if (statusFilter && c.status !== statusFilter) return false;
        if (kw) {
            const hay = `${c.full_name} ${c.email} ${c.phone || ""} ${c.subject} ${c.message}`.toLowerCase();
            if (!hay.includes(kw)) return false;
        }
        return true;
    });

    wrap.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th style="text-align: left;">Khách hàng</th>
                    <th style="text-align: left;">Chủ đề &amp; Nội dung</th>
                    <th>Thời gian gửi</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${rows.map((c) => `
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
                        <td style="text-align: center; white-space: nowrap;">
                            <button class="btn btn-small ${c.status === "replied" ? "btn-ghost" : "btn-soft"}" type="button" data-toggle="${c.contact_id}" data-next="${c.status === "replied" ? "new" : "replied"}">
                                ${c.status === "replied" ? "Đánh dấu mới" : "Đã phản hồi"}
                            </button>
                        </td>
                    </tr>
                `).join("") || `<tr><td colspan="6" class="empty">Không có tin nhắn liên hệ nào phù hợp.</td></tr>`}
            </tbody>
        </table>
    `;

    wrap.querySelectorAll("[data-toggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            try {
                await api(`/contacts/${btn.dataset.toggle}/status`, {
                    method: "PATCH",
                    body: { status: btn.dataset.next }
                });
                const idx = allContacts.findIndex((c) => Number(c.contact_id) === Number(btn.dataset.toggle));
                if (idx >= 0) allContacts[idx].status = btn.dataset.next;
                toast("Đã cập nhật trạng thái tin nhắn");
                renderContactsTable();
            } catch (error) {
                toast(error.message, "err");
            }
        });
    });
}

async function loadAllContacts() {
    try {
        allContacts = await api("/contacts");
        renderContactsTable();
    } catch (error) {
        const hint = error.status === 404
            ? "Hãy chạy docker compose up -d --build để kích hoạt API /api/contacts trên Backend."
            : error.message;
        document.getElementById("contacts-page-table").innerHTML = `<div class="empty">${escapeHtml(hint)}</div>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAdmin()) return;

    const tabs = document.getElementById("contact-status-tabs");
    if (tabs) {
        tabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-filter]");
            if (!btn) return;
            statusFilter = btn.dataset.filter;
            tabs.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
            btn.classList.add("active");
            renderContactsTable();
        });
    }

    const search = document.getElementById("contact-search");
    if (search) {
        search.addEventListener("input", () => {
            keywordFilter = search.value;
            renderContactsTable();
        });
    }

    loadAllContacts();
});
