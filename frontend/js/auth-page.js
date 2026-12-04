document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("auth-form");
    const mode = form.dataset.mode;
    const params = new URLSearchParams(location.search);
    const nextUrl = params.get("next");

    // Tạo hộp báo lỗi trực tiếp ngay trong khung form Đăng nhập / Đăng ký
    const errBox = document.createElement("div");
    errBox.className = "auth-inline-error";
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
        form.insertBefore(errBox, submitBtn);
    } else {
        form.appendChild(errBox);
    }

    function showAuthError(msg) {
        errBox.textContent = msg;
        errBox.classList.add("show");
        toast(msg, "err");
    }

    function clearAuthError() {
        errBox.textContent = "";
        errBox.classList.remove("show");
    }

    form.addEventListener("input", clearAuthError);

    async function submitAuth(body) {
        clearAuthError();
        if (body.password.length < 6) {
            showAuthError("Mật khẩu tối thiểu 6 ký tự");
            return;
        }
        try {
            const data = await api(mode === "register" ? "/auth/register" : "/auth/login", {
                method: "POST",
                body
            });
            saveSession(data);
            toast(data.message);
            if (nextUrl) {
                location.href = nextUrl;
            } else {
                location.href = data.user.role === "admin" ? "../admin/index.html" : "../index.html";
            }
        } catch (error) {
            showAuthError(error.message);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const body = {
            email: form.email.value.trim(),
            password: form.password.value
        };

        if (mode === "register") {
            body.full_name = form.full_name.value.trim();
            body.phone = form.phone.value.trim();
            body.address = form.address.value.trim();
            if (body.full_name.length < 2) {
                showAuthError("Họ tên quá ngắn");
                return;
            }
        }

        await submitAuth(body);
    });

    const fillAdminBtn = document.getElementById("fill-admin-btn");
    if (fillAdminBtn) {
        fillAdminBtn.addEventListener("click", async () => {
            form.email.value = "admin@techstore.local";
            form.password.value = "admin123";
            await submitAuth({ email: form.email.value, password: form.password.value });
        });
    }

    const fillCustomerBtn = document.getElementById("fill-customer-btn");
    if (fillCustomerBtn) {
        fillCustomerBtn.addEventListener("click", async () => {
            form.email.value = "khachhang1@gmail.com";
            form.password.value = "123456";
            await submitAuth({ email: form.email.value, password: form.password.value });
        });
    }
});
