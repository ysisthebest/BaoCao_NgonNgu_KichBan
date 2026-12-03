document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");
    const successBox = document.getElementById("contact-success");
    const user = currentUser();

    if (user) {
        if (form.full_name) form.full_name.value = user.full_name || "";
        if (form.email) form.email.value = user.email || "";
        if (form.phone) form.phone.value = user.phone || "";
    }

    const openAi = document.getElementById("open-ai-contact");
    if (openAi) {
        openAi.addEventListener("click", () => {
            const panel = document.getElementById("chat-panel");
            const input = document.getElementById("chat-input");
            if (panel) panel.classList.add("open");
            if (input) input.focus();
        });
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        successBox.style.display = "none";

        const body = {
            full_name: form.full_name.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            subject: form.subject.value.trim(),
            message: form.message.value.trim()
        };

        try {
            const data = await api("/contacts", {
                method: "POST",
                body
            });
            toast(data.message);
            successBox.textContent = data.message;
            successBox.style.display = "block";
            form.subject.value = "";
            form.message.value = "";
        } catch (error) {
            toast(error.message, "err");
        }
    });
});
