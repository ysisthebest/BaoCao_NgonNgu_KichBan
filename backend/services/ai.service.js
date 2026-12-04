const db = require("../models");
const couponService = require("./coupon.service");
const { scoreProduct, parseNaturalQuery, stripAccents } = require("../utils/smartSearch");

function formatVnd(value) {
    return `${Number(value || 0).toLocaleString("vi-VN")} đ`;
}

function smartRetrieveProducts(allProducts, message, intent) {
    // Nếu là câu hỏi thuần về chính sách hoặc mã giảm giá (không có ràng buộc giá/sản phẩm), không trả về sản phẩm nhiễu
    if ((intent.policy || intent.coupon) && intent.minPrice === null && intent.maxPrice === null && !intent.compare) {
        const cleanedNoPolicy = stripAccents(message)
            .replace(/(chinh sach|bao hanh|giao hang|ship|van chuyen|thanh toan|doi tra|tra gop|lien he|dia chi|cua hang|hotline|ma giam gia|voucher|khuyen mai|coupon|uu dai)/g, " ")
            .trim();
        const probeScore = allProducts.some((p) => scoreProduct(p, cleanedNoPolicy, { useSynonyms: false, stripPrices: true }) >= 28);
        if (!probeScore) return [];
    }

    let pool = allProducts.slice();

    if (intent.inStockOnly) {
        pool = pool.filter((item) => Number(item.Quantity) > 0);
    }
    if (intent.minPrice !== null) {
        pool = pool.filter((item) => Number(item.Price) >= intent.minPrice);
    }
    if (intent.maxPrice !== null) {
        pool = pool.filter((item) => Number(item.Price) <= intent.maxPrice);
    }

    const scored = pool.map((item) => ({
        product: item,
        score: scoreProduct(item, message, { useSynonyms: true, stripPrices: true })
    }));

    // Yêu cầu ngưỡng điểm tối thiểu >= 18 (khớp tên, loại sản phẩm hoặc từ đồng nghĩa công nghệ) để tránh gợi ý nhầm khi hỏi ngoài lề
    const matched = scored.filter((entry) => entry.score >= 18);

    if (matched.length > 0) {
        matched.sort((a, b) => {
            if (intent.cheapest) return Number(a.product.Price) - Number(b.product.Price);
            if (intent.mostExpensive) return Number(b.product.Price) - Number(a.product.Price);
            if (b.score !== a.score) return b.score - a.score;
            return Number(b.product.Quantity) - Number(a.product.Quantity);
        });
        return matched.slice(0, 6).map((entry) => entry.product);
    }

    if (intent.minPrice !== null || intent.maxPrice !== null || intent.cheapest || intent.mostExpensive) {
        const sortedPool = pool.slice().sort((a, b) => {
            if (intent.cheapest) return Number(a.Price) - Number(b.Price);
            if (intent.mostExpensive) return Number(b.Price) - Number(a.Price);
            return Number(a.Price) - Number(b.Price);
        });
        return sortedPool.slice(0, 5);
    }

    return [];
}

function buildPolicyReply(norm) {
    if (/(bao hanh|doi tra)/.test(norm)) {
        return "Chính sách TechStore: Sản phẩm chính hãng bảo hành từ 12–24 tháng theo tiêu chuẩn nhà sản xuất, hỗ trợ 1 đổi 1 trong 15 ngày nếu có lỗi phần cứng.";
    }
    if (/(tra gop)/.test(norm)) {
        return "TechStore hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng kỳ hạn 3–12 tháng cho các đơn hàng từ 3.000.000 đ trở lên.";
    }
    if (/(giao hang|ship|van chuyen)/.test(norm)) {
        return "TechStore giao hàng toàn quốc từ 1–3 ngày làm việc, miễn phí vận chuyển với đơn hàng công nghệ và cho phép kiểm tra hàng trước khi nhận.";
    }
    if (/(thanh toan|dat hang)/.test(norm)) {
        return "Bạn có thể thêm sản phẩm vào Giỏ hàng -> Thanh toán (hỗ trợ COD khi nhận hàng hoặc chuyển khoản). Đặt hàng xong bạn có thể theo dõi hóa đơn ngay ở mục Đơn hàng.";
    }
    if (/(lien he|dia chi|cua hang|hotline)/.test(norm)) {
        return "Bạn có thể ghé trang Liên hệ trên menu để gửi tin nhắn trực tiếp cho shop, hoặc liên hệ Hotline 1900 8866 (8:00 - 21:00 hàng ngày).";
    }
    return "";
}

function buildCouponReply(activeCoupons) {
    if (!activeCoupons || activeCoupons.length === 0) {
        return "Hiện tại TechStore chưa có mã giảm giá công khai nào đang hoạt động. Bạn hãy theo dõi trang chủ để cập nhật ưu đãi mới nhất nhé!";
    }
    const lines = activeCoupons.slice(0, 4).map((c) => {
        const val = c.discount_type === "percent"
            ? `Giảm ${c.discount_value}%${c.max_discount ? ` (tối đa ${formatVnd(c.max_discount)})` : ""}`
            : `Giảm ${formatVnd(c.discount_value)}`;
        const min = Number(c.min_order_amount || 0) > 0
            ? ` cho đơn từ ${formatVnd(c.min_order_amount)}`
            : "";
        return `• ${c.code}: ${val}${min}`;
    });
    return `TechStore hiện đang có các mã giảm giá hoạt động:\n${lines.join("\n")}\nBạn chỉ cần nhập mã ở bước Thanh toán để được giảm trực tiếp!`;
}

function buildSmartReply(message, products, intent, allProducts, activeCoupons = []) {
    const norm = stripAccents(message);

    if (intent.greeting) {
        return "Xin chào! Mình là trợ lý AI của TechStore. Bạn đang cần tìm thiết bị công nghệ nào (tai nghe, chuột, bàn phím, laptop, webcam, Wi-Fi...) hoặc ngân sách khoảng bao nhiêu để mình gợi ý nhé?";
    }

    if (intent.coupon && products.length === 0) {
        return buildCouponReply(activeCoupons);
    }

    if (intent.policy && products.length === 0) {
        const policyMsg = buildPolicyReply(norm);
        if (policyMsg) return policyMsg;
    }

    if (products.length === 0) {
        const priceNote = intent.maxPrice || intent.minPrice
            ? " trong tầm giá bạn yêu cầu"
            : "";
        const popular = allProducts.slice(0, 3).map((p) => `${p.ProductName} (${formatVnd(p.Price)})`).join(", ");
        return `Mình chưa tìm thấy sản phẩm khớp chính xác với "${message}"${priceNote}. Bạn thử từ khóa ngắn hơn (ví dụ: "tai nghe", "chuột dưới 3 triệu", "bàn phím cơ", "laptop", "mã giảm giá") hoặc xem qua vài món nổi bật: ${popular}.`;
    }

    if (intent.compare && products.length >= 2) {
        const [a, b] = products;
        const diff = Math.abs(Number(a.Price) - Number(b.Price));
        return [
            `So sánh nhanh 2 lựa chọn phù hợp nhất cho bạn:`,
            `1) ${a.ProductName} — ${formatVnd(a.Price)} (${a.Quantity > 0 ? `Còn ${a.Quantity}` : "Hết hàng"}): ${a.Description || a.ProductType || ""}`,
            `2) ${b.ProductName} — ${formatVnd(b.Price)} (${b.Quantity > 0 ? `Còn ${b.Quantity}` : "Hết hàng"}): ${b.Description || b.ProductType || ""}`,
            `Chênh lệch giá ${formatVnd(diff)}. Bạn bấm vào thẻ sản phẩm bên dưới để xem thông số chi tiết hoặc thêm vào giỏ nhé!`
        ].join("\n");
    }

    const introParts = [];
    if (intent.cheapest) introParts.push("giá tốt nhất");
    else if (intent.mostExpensive) introParts.push("cao cấp nhất");
    if (intent.minPrice !== null && intent.maxPrice !== null) {
        introParts.push(`từ ${formatVnd(intent.minPrice)} đến ${formatVnd(intent.maxPrice)}`);
    } else if (intent.maxPrice !== null) {
        introParts.push(`dưới ${formatVnd(intent.maxPrice)}`);
    } else if (intent.minPrice !== null) {
        introParts.push(`từ ${formatVnd(intent.minPrice)} trở lên`);
    }

    const header = introParts.length
        ? `Gợi ý sản phẩm ${introParts.join(", ")} phù hợp nhất với nhu cầu của bạn:`
        : `Mình tìm được ${products.length} sản phẩm công nghệ phù hợp cho bạn:`;

    const lines = products.slice(0, 4).map((item, idx) => {
        const stockText = item.Quantity > 0 ? `Còn ${item.Quantity} ${item.Unit || "sp"}` : "Tạm hết hàng";
        return `${idx + 1}. ${item.ProductName} (${formatVnd(item.Price)} · ${stockText})`;
    });

    const extras = [];
    if (intent.policy) {
        const pMsg = buildPolicyReply(norm);
        if (pMsg) extras.push(pMsg);
    }
    if (intent.coupon) {
        extras.push(buildCouponReply(activeCoupons));
    }

    return `${header}\n${lines.join("\n")}${extras.length ? `\n\n${extras.join("\n")}` : ""}`;
}

async function askModel(message, products, activeCoupons = []) {
    const catalog = products.slice(0, 8).map((item) => ({
        ProductID: item.ProductID,
        ProductName: item.ProductName,
        ProductType: item.ProductType,
        Price: item.Price,
        Quantity: item.Quantity,
        Description: item.Description
    }));

    const couponsInfo = (activeCoupons || []).slice(0, 5).map((c) => ({
        code: c.code,
        discount_type: c.discount_type,
        discount_value: c.discount_value,
        min_order_amount: c.min_order_amount,
        max_discount: c.max_discount
    }));

    const apiUrl = String(process.env.AI_API_URL || "https://text.pollinations.ai/openai").trim();
    const apiKey = String(process.env.AI_API_KEY || "").trim();
    const headers = { "Content-Type": "application/json" };
    if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
    }

    const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
            model: process.env.AI_MODEL || "openai",
            temperature: 0.4,
            messages: [
                {
                    role: "system",
                    content: [
                        "Bạn là Trợ lý AI tư vấn bán hàng của cửa hàng đồ công nghệ TechStore.",
                        "Quy tắc 1: Nếu câu hỏi của khách KHÔNG liên quan đến đồ công nghệ, mua sắm, giá cả, mã giảm giá hay chính sách cửa hàng (ví dụ: hỏi toán '1+1=?', thời tiết, kiến thức chung, tán gẫu...), hãy trả lời ngắn gọn 1–2 câu tự nhiên, thân thiện rồi khéo léo nhắc bạn sẵn sàng hỗ trợ tư vấn thiết bị công nghệ tại TechStore; TUYỆT ĐỐI KHÔNG tự liệt kê hay gợi ý sản phẩm nào.",
                        "Quy tắc 2: Khi khách hỏi tư vấn mua sắm công nghệ, trả lời tiếng Việt ngắn gọn súc tích (3–6 câu) và CHỈ gợi ý đúng tên, giá sản phẩm hoặc mã giảm giá có trong dữ liệu được cung cấp.",
                        "Chính sách TechStore: Bảo hành chính hãng 12–24 tháng, 1 đổi 1 trong 15 ngày nếu lỗi phần cứng, trả góp 0% cho đơn từ 3.000.000 đ, giao hàng toàn quốc 1–3 ngày (COD/chuyển khoản), Hotline 1900 8866."
                    ].join(" ")
                },
                {
                    role: "user",
                    content: products.length > 0
                        ? `Câu hỏi của khách: ${message}\nDanh sách sản phẩm phù hợp trong kho TechStore: ${JSON.stringify(catalog)}\nMã giảm giá đang hoạt động: ${JSON.stringify(couponsInfo)}`
                        : `Câu hỏi của khách: ${message}\n(Không có sản phẩm công nghệ nào khớp trực tiếp với câu hỏi này. Mã giảm giá hiện có nếu khách hỏi ưu đãi: ${JSON.stringify(couponsInfo)})`
                }
            ]
        })
    });

    if (!response.ok) {
        const errText = await response.text().catch(() => "");
        throw new Error(`AI API lỗi HTTP ${response.status}: ${errText.slice(0, 180)}`);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new Error("AI API không có nội dung trả lời");
    return reply.trim();
}

async function chat(message) {
    const text = String(message || "").trim();
    if (!text) {
        const error = new Error("Vui lòng nhập nội dung cần hỏi");
        error.statusCode = 400;
        throw error;
    }

    if (text.length > 1000) {
        const error = new Error("Nội dung tối đa 1000 ký tự");
        error.statusCode = 400;
        throw error;
    }

    const [allRows, activeCoupons] = await Promise.all([
        db.product.findAll({ order: [["CreateDate", "DESC"]] }),
        couponService.listPublic().catch(() => [])
    ]);
    const allProducts = allRows.map((item) => item.toJSON());
    const intent = parseNaturalQuery(text);
    const products = smartRetrieveProducts(allProducts, text, intent);

    let reply = buildSmartReply(text, products, intent, allProducts, activeCoupons);
    let source = "local";

    const rawUrl = String(process.env.AI_API_URL || "https://text.pollinations.ai/openai").trim();
    if (rawUrl && rawUrl.toLowerCase() !== "off" && rawUrl.toLowerCase() !== "local") {
        try {
            reply = await askModel(text, products, activeCoupons);
            source = "llm";
        } catch (error) {
            console.warn("[AI Fallback] Chuyển sang AI nội bộ:", error.message);
            reply = buildSmartReply(text, products, intent, allProducts, activeCoupons);
        }
    }

    return {
        reply,
        source,
        products: products.map((item) => ({
            ProductID: item.ProductID,
            ProductName: item.ProductName,
            ProductType: item.ProductType,
            Price: item.Price,
            Quantity: item.Quantity,
            PathImage: item.PathImage
        }))
    };
}

module.exports = { chat, smartRetrieveProducts, buildSmartReply };
