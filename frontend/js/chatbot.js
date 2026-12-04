const CHAT_FALLBACK_IMG = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%23e6eee9'/%3E%3Cpath d='M25 28h30a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z' fill='none' stroke='%230f6e56' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

document.addEventListener("DOMContentLoaded", () => {
    const box = document.createElement("div");
    box.className = "chatbot";
    box.innerHTML = `
        <div class="chat-panel" id="chat-panel">
            <div class="chat-header">
                <div class="chat-header-title">
                    <span class="chat-dot"></span>
                    <span>Trợ lý AI TechStore</span>
                </div>
                <div class="chat-header-actions">
                    <button class="chat-icon-btn" type="button" id="chat-tts-btn" title="Bật/Tắt đọc câu trả lời bằng giọng nói">Đọc: Tắt</button>
                    <button class="chat-icon-btn" type="button" id="chat-clear-btn" title="Xóa lịch sử trò chuyện">Làm mới</button>
                    <button class="chat-icon-btn" type="button" id="chat-close-btn" title="Thu gọn">Đóng</button>
                </div>
            </div>
            <div class="chat-suggestions" id="chat-suggestions">
                <button class="chat-suggest-chip" type="button" data-q="Chuột dưới 3 triệu">Chuột dưới 3tr</button>
                <button class="chat-suggest-chip" type="button" data-q="Tai nghe chống ồn">Tai nghe chống ồn</button>
                <button class="chat-suggest-chip" type="button" data-q="So sánh bàn phím cơ">So sánh bàn phím</button>
                <button class="chat-suggest-chip" type="button" data-q="Laptop cho sinh viên">Laptop sinh viên</button>
                <button class="chat-suggest-chip" type="button" data-q="Chính sách bảo hành">Bảo hành</button>
            </div>
            <div class="chat-log" id="chat-log">
                <div class="bubble">Xin chào! Mình là Trợ lý AI của TechStore. Bạn có thể gõ hoặc bấm nút Nói để hỏi sản phẩm theo nhu cầu, ngân sách (VD: "tai nghe dưới 6 triệu") hoặc so sánh thiết bị.</div>
            </div>
            <form class="chat-form" id="chat-form">
                <input id="chat-input" maxlength="1000" placeholder="Hỏi AI (VD: chuột dưới 3tr)..." required autocomplete="off">
                <button class="btn-ai-tool" type="button" id="chat-voice-btn" title="Nói câu hỏi bằng giọng nói" style="padding: 7px 10px; border-radius: 999px;">Nói</button>
                <button class="btn btn-small btn-pill" type="submit">Gửi</button>
            </form>
        </div>
        <button class="btn btn-pill" type="button" id="chat-toggle" style="padding: 11px 20px; box-shadow: 0 8px 22px rgba(15, 110, 86, 0.35);">Trợ lý AI</button>
    `;
    document.body.appendChild(box);

    const panel = document.getElementById("chat-panel");
    const log = document.getElementById("chat-log");
    const input = document.getElementById("chat-input");
    const ttsBtn = document.getElementById("chat-tts-btn");
    const voiceBtn = document.getElementById("chat-voice-btn");
    let ttsEnabled = false;

    function speakText(text) {
        if (!ttsEnabled || !("speechSynthesis" in window)) return;
        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = "vi-VN";
            utter.rate = 1.05;
            window.speechSynthesis.speak(utter);
        } catch (err) {
            // Bỏ qua nếu trình duyệt chặn TTS
        }
    }

    document.getElementById("chat-toggle").addEventListener("click", () => {
        panel.classList.toggle("open");
        if (panel.classList.contains("open")) input.focus();
    });

    document.getElementById("chat-close-btn").addEventListener("click", () => {
        panel.classList.remove("open");
    });

    ttsBtn.addEventListener("click", () => {
        ttsEnabled = !ttsEnabled;
        ttsBtn.classList.toggle("active", ttsEnabled);
        ttsBtn.textContent = ttsEnabled ? "Đọc: Bật" : "Đọc: Tắt";
        if (!ttsEnabled && "speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    });

    document.getElementById("chat-clear-btn").addEventListener("click", () => {
        log.innerHTML = `<div class="bubble">Đã làm mới cuộc trò chuyện. Mình có thể hỗ trợ tìm đồ công nghệ gì cho bạn?</div>`;
    });

    async function sendChatMessage(message) {
        const text = String(message || "").trim();
        if (!text) return;

        const userBubble = document.createElement("div");
        userBubble.className = "bubble user";
        userBubble.textContent = text;
        log.appendChild(userBubble);
        log.scrollTop = log.scrollHeight;

        const typingBubble = document.createElement("div");
        typingBubble.className = "bubble muted";
        typingBubble.textContent = "Thinking...";
        log.appendChild(typingBubble);
        log.scrollTop = log.scrollHeight;

        const minDelay = new Promise((resolve) => setTimeout(resolve, 3000));

        try {
            const [data] = await Promise.all([
                api("/ai/chat", {
                    method: "POST",
                    body: { message: text }
                }),
                minDelay
            ]);
            typingBubble.remove();

            const replyBubble = document.createElement("div");
            replyBubble.className = "bubble";

            const textEl = document.createElement("div");
            textEl.style.lineHeight = "1.55";
            textEl.innerHTML = escapeHtml(data.reply || "")
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/\n/g, "<br>");
            replyBubble.appendChild(textEl);

            if (Array.isArray(data.products) && data.products.length > 0) {
                const listEl = document.createElement("div");
                listEl.className = "chat-products-list";
                listEl.innerHTML = data.products.slice(0, 4).map((item) => `
                    <a class="chat-prod-item" href="${appPath("product")}?id=${encodeURIComponent(item.ProductID)}">
                        <img src="${item.PathImage ? escapeHtml(item.PathImage) : CHAT_FALLBACK_IMG}" alt="${escapeHtml(item.ProductName)}" onerror="this.onerror=null; this.src='${CHAT_FALLBACK_IMG}';">
                        <div class="chat-prod-info">
                            <div class="chat-prod-name">${escapeHtml(item.ProductName)}</div>
                            <div class="chat-prod-price">${money(item.Price)}</div>
                        </div>
                    </a>
                `).join("");
                replyBubble.appendChild(listEl);
            }

            log.appendChild(replyBubble);
            speakText(data.reply);
        } catch (error) {
            typingBubble.remove();
            const errBubble = document.createElement("div");
            errBubble.className = "bubble";
            errBubble.textContent = error.message;
            log.appendChild(errBubble);
        }

        log.scrollTop = log.scrollHeight;
    }

    document.getElementById("chat-suggestions").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-q]");
        if (!chip) return;
        sendChatMessage(chip.dataset.q);
    });

    document.getElementById("chat-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        const message = input.value.trim();
        if (!message) return;
        input.value = "";
        await sendChatMessage(message);
    });

    // Hỗ trợ nhập giọng nói cho Chatbot
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        voiceBtn.addEventListener("click", () => {
            toast("Trình duyệt chưa hỗ trợ nhận diện giọng nói", "err");
        });
    } else {
        const recognition = new SpeechRecognition();
        recognition.lang = "vi-VN";
        recognition.interimResults = false;
        let listening = false;

        voiceBtn.addEventListener("click", () => {
            if (listening) {
                recognition.stop();
                return;
            }
            try {
                listening = true;
                voiceBtn.classList.add("recording");
                voiceBtn.textContent = "...";
                recognition.start();
            } catch (err) {
                listening = false;
                voiceBtn.classList.remove("recording");
                voiceBtn.textContent = "Nói";
            }
        });

        recognition.onresult = (event) => {
            const transcript = event.results?.[0]?.[0]?.transcript || "";
            if (transcript) {
                sendChatMessage(transcript.trim());
            }
        };

        recognition.onend = () => {
            listening = false;
            voiceBtn.classList.remove("recording");
            voiceBtn.textContent = "Nói";
        };
    }
});
