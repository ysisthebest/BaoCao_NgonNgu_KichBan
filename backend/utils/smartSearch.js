const STOP_WORDS = new Set([
    "toi", "minh", "em", "anh", "chi", "shop", "ad", "admin", "ban", "cho", "hoi",
    "tim", "muon", "mua", "can", "goi", "y", "tu", "van", "xem", "co", "khong",
    "nao", "gi", "bao", "nhieu", "gia", "tien", "duoi", "tren", "tu", "den", "tam",
    "khoang", "trieu", "tr", "nghin", "ngan", "k", "dong", "vnd", "d", "re", "nhat", "dat",
    "cao", "cap", "tot", "xin", "hay", "va", "hoac", "voi", "loai", "san", "pham",
    "do", "cong", "nghe", "phu", "hop", "choi", "lam", "viec", "hoc", "tap", "la",
    "duoc", "nhu", "the", "so", "sanh", "giup", "nhe", "a", "oi", "chinh", "sach",
    "hanh", "ma", "giam", "voucher", "coupon", "khuyen", "mai", "uu", "dai",
    "bang", "may", "cong", "tru", "nhan", "chia", "hom", "nay", "thoi", "tiet",
    "thu", "do", "viet", "nam", "ten", "tuoi", "ai", "dau", "sao", "tai", "vi",
    "nho", "lon", "moi", "cu", "nhanh", "manh", "dep", "ngon", "ok", "oke"
]);

const SYNONYMS = {
    laptop: ["macbook", "asus", "thinkpad", "lenovo", "may tinh"],
    "man hinh": ["monitor", "dell", "lg", "ultrasharp", "4k"],
    monitor: ["man hinh", "dell", "lg", "4k"],
    "tai nghe": ["airpods", "sony", "hyperx", "chong on", "am thanh", "bluetooth"],
    tainghe: ["tai nghe", "airpods", "sony", "hyperx"],
    chuot: ["mouse", "logitech", "razer", "ergonomic"],
    "ban phim": ["keyboard", "keychron", "akko", "wave keys"],
    banphim: ["ban phim", "keychron", "akko", "logitech"],
    "ban phim co": ["keychron", "akko", "ban phim"],
    "o cung": ["ssd", "luu tru", "samsung", "kingston", "sandisk", "the nho"],
    ssd: ["o cung", "luu tru", "samsung", "kingston"],
    sac: ["cu sac", "cap sac", "pin sac", "anker", "ugreen", "gan", "hub"],
    "pin du phong": ["pin sac", "anker", "20000mah"],
    "sac du phong": ["pin sac", "anker", "20000mah"],
    "dien thoai": ["iphone", "samsung", "galaxy", "smartphone"],
    ipad: ["may tinh bang", "tablet", "apple"],
    tablet: ["ipad", "may tinh bang"],
    "dong ho": ["smartwatch", "apple watch", "garmin", "huawei watch"],
    "chay bo": ["garmin", "forerunner", "the thao", "dong ho"],
    loa: ["marshall", "bluetooth", "am thanh"],
    webcam: ["logitech", "brio", "elgato", "streaming", "camera"],
    livestream: ["webcam", "micro", "elgato", "shure", "streaming"],
    stream: ["webcam", "micro", "elgato", "shure", "streaming"],
    micro: ["mic", "shure", "elgato", "thu am", "streaming"],
    mic: ["micro", "shure", "elgato", "thu am", "streaming"],
    wifi: ["router", "mesh", "tp-link", "deco", "asus", "mang"],
    router: ["wifi", "mesh", "tp-link", "asus", "mang"],
    mesh: ["wifi", "router", "tp-link", "deco"],
    balo: ["tomtoc", "tui", "chong nuoc"],
    "gia do": ["arm", "human motion", "ergonomic", "nhom"],
    "hoc tap": ["macbook", "ban phim", "chuot", "tai nghe", "ssd", "ipad"],
    "sinh vien": ["macbook", "ipad", "keychron", "logitech", "anker", "ssd"],
    "van phong": ["logitech", "dell", "macbook", "thinkpad", "wave keys"],
    "lap trinh": ["macbook", "thinkpad", "keychron", "mx master", "dell", "ssd"],
    gaming: ["rog", "zephyrus", "hyperx", "razer", "tuf", "kc3000", "akko"]
};

function stripAccents(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase();
}

function tokenize(value) {
    return stripAccents(value)
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter(Boolean);
}

function stripPriceExpressions(value) {
    return stripAccents(value)
        .replace(/(?:tu|khoang)?\s*\d+(?:[.,]\d+)?\s*(?:tr|trieu|k|nghin|ngan)?\s*(?:den|toi|-)\s*\d+(?:[.,]\d+)?\s*(?:tr|trieu|k|nghin|ngan|d|vnd|dong)?/g, " ")
        .replace(/(?:duoi|nho hon|toi da|khong qua|<|tren|lon hon|toi thieu|>|tam|khoang|quanh)\s*\d+(?:[.,]\d+)?\s*(?:tr|trieu|k|nghin|ngan|d|vnd|dong)?/g, " ")
        .replace(/\b\d+(?:[.,]\d+)?(?:tr|trieu|k|nghin|ngan|vnd|dong)\b/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function levenshtein(a, b) {
    if (a === b) return 0;
    const lenA = a.length;
    const lenB = b.length;
    if (!lenA) return lenB;
    if (!lenB) return lenA;
    if (Math.abs(lenA - lenB) > 2) return 99;

    const dp = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));
    for (let i = 0; i <= lenA; i += 1) dp[i][0] = i;
    for (let j = 0; j <= lenB; j += 1) dp[0][j] = j;

    for (let i = 1; i <= lenA; i += 1) {
        for (let j = 1; j <= lenB; j += 1) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
    return dp[lenA][lenB];
}

function expandTokens(tokens) {
    const expanded = new Set(tokens);
    const joined = tokens.join(" ");

    Object.entries(SYNONYMS).forEach(([phrase, targets]) => {
        if (joined.includes(phrase) || tokens.includes(phrase)) {
            targets.forEach((target) => {
                tokenize(target).forEach((t) => expanded.add(t));
            });
        }
    });

    return [...expanded];
}

function fieldMatchesToken(fieldNorm, fieldTokens, token) {
    // Với token ngắn (<= 2 ký tự hoặc chỉ là số như "6", "4", "bo", "ma"), khớp nguyên từ để tránh nhiễu
    if (token.length <= 2 || /^\d+$/.test(token)) {
        return fieldTokens.includes(token);
    }
    return fieldNorm.includes(token);
}

function scoreProduct(product, rawQuery, { useSynonyms = false, stripPrices = false } = {}) {
    const cleaned = stripPrices ? stripPriceExpressions(rawQuery) : stripAccents(rawQuery).trim();
    const normQuery = cleaned.trim();
    if (!normQuery) return 0;

    const rawTokens = tokenize(normQuery);
    const meaningfulTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));
    // Nếu câu hỏi chỉ toàn số hoặc ký hiệu toán học (VD: "1+1=?", "10 - 5", "2026") mà không có chữ cái sản phẩm -> bỏ qua
    const hasAlphaToken = meaningfulTokens.some((t) => /[a-z]/.test(t));
    if (stripPrices && (meaningfulTokens.length === 0 || !hasAlphaToken)) return 0;

    const baseTokens = meaningfulTokens.length ? meaningfulTokens : rawTokens;
    if (!baseTokens.some((t) => /[a-z]/.test(t))) return 0;
    const searchTokens = useSynonyms ? expandTokens(baseTokens) : baseTokens;

    const idNorm = stripAccents(product.ProductID);
    const nameNorm = stripAccents(product.ProductName);
    const typeNorm = stripAccents(product.ProductType);
    const descNorm = stripAccents(product.Description);

    const idTokens = tokenize(idNorm);
    const nameTokens = tokenize(nameNorm);
    const typeTokens = tokenize(typeNorm);
    const descTokens = tokenize(descNorm);
    const allFieldTokens = [...idTokens, ...nameTokens, ...typeTokens, ...descTokens];

    let score = 0;

    if (idNorm === normQuery) score += 150;
    else if (normQuery.length >= 3 && idNorm.includes(normQuery)) score += 90;

    if (normQuery.length >= 3 && nameNorm.includes(normQuery)) score += 80;
    if (normQuery.length >= 3 && typeNorm.includes(normQuery)) score += 45;
    if (normQuery.length >= 4 && descNorm.includes(normQuery)) score += 25;

    let matchedPrimary = 0;
    baseTokens.forEach((token) => {
        let hit = false;
        if (fieldMatchesToken(idNorm, idTokens, token)) {
            score += 35;
            hit = true;
        }
        if (fieldMatchesToken(nameNorm, nameTokens, token)) {
            score += 28;
            hit = true;
        }
        if (fieldMatchesToken(typeNorm, typeTokens, token)) {
            score += 18;
            hit = true;
        }
        if (fieldMatchesToken(descNorm, descTokens, token)) {
            score += 10;
            hit = true;
        }

        if (!hit && token.length >= 4) {
            const fuzzyHit = allFieldTokens.some((ft) => ft.length >= 4 && levenshtein(token, ft) <= 1);
            if (fuzzyHit) {
                score += 14;
                hit = true;
            }
        }

        if (hit) matchedPrimary += 1;
    });

    if (useSynonyms) {
        searchTokens.forEach((token) => {
            if (baseTokens.includes(token)) return;
            if (fieldMatchesToken(nameNorm, nameTokens, token)) score += 14;
            else if (fieldMatchesToken(typeNorm, typeTokens, token)) score += 9;
            else if (fieldMatchesToken(descNorm, descTokens, token)) score += 4;
        });
    }

    if (baseTokens.length > 1 && matchedPrimary === baseTokens.length) {
        score += 35;
    }

    return score;
}

function parseMoneyUnit(numStr, unitStr) {
    const value = Number(String(numStr).replace(",", "."));
    if (!Number.isFinite(value)) return null;
    const unit = stripAccents(unitStr || "");
    if (unit.startsWith("tr")) return Math.round(value * 1000000);
    if (unit === "k" || unit.startsWith("nghin") || unit.startsWith("ngan")) {
        return Math.round(value * 1000);
    }
    if (value < 1000) return Math.round(value * 1000000);
    return Math.round(value);
}

function parseNaturalQuery(message) {
    const norm = stripAccents(message).trim();
    let minPrice = null;
    let maxPrice = null;

    // Bắt buộc phải có đơn vị tiền tệ (tr, triệu, k, nghìn, đ, vnd...) để không nhầm với phép toán kiểu "10 - 5" hay "1 < 2"
    const rangeMatch = norm.match(/(?:tu|khoang)?\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|k|nghin|ngan)?\s*(?:den|toi|-)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|k|nghin|ngan|d|vnd|dong)\b/);
    if (rangeMatch) {
        const unitFallback = rangeMatch[2] || rangeMatch[4] || "tr";
        minPrice = parseMoneyUnit(rangeMatch[1], unitFallback);
        maxPrice = parseMoneyUnit(rangeMatch[3], rangeMatch[4] || unitFallback);
    } else {
        const underMatch = norm.match(/(?:duoi|nho hon|toi da|khong qua)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|k|nghin|ngan|d|vnd|dong)\b/);
        if (underMatch) {
            maxPrice = parseMoneyUnit(underMatch[1], underMatch[2]);
        }
        const overMatch = norm.match(/(?:tren|lon hon|toi thieu|tu)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|k|nghin|ngan|d|vnd|dong)\b/);
        if (overMatch) {
            minPrice = parseMoneyUnit(overMatch[1], overMatch[2]);
        }
        if (minPrice === null && maxPrice === null) {
            const aroundMatch = norm.match(/(?:tam|khoang|quanh)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|k|nghin|ngan)\b/);
            if (aroundMatch) {
                const target = parseMoneyUnit(aroundMatch[1], aroundMatch[2]);
                if (target) {
                    minPrice = Math.round(target * 0.7);
                    maxPrice = Math.round(target * 1.35);
                }
            }
        }
    }

    const intent = {
        minPrice,
        maxPrice,
        cheapest: /(re nhat|gia re|tiet kiem|thap nhat)/.test(norm),
        mostExpensive: /(dat nhat|cao cap nhat|xin nhat|tot nhat)/.test(norm),
        compare: /(so sanh|khac nhau|nen chon)/.test(norm),
        inStockOnly: /(con hang|san hang)/.test(norm),
        greeting: /^(xin chao|chao|hello|hi|hey|alo)\b/.test(norm) && norm.split(/\s+/).length <= 4,
        policy: /(bao hanh|giao hang|ship|thanh toan|doi tra|tra gop|lien he|dia chi|cua hang|hotline)/.test(norm),
        coupon: /(ma giam gia|voucher|khuyen mai|coupon|uu dai)/.test(norm)
    };

    return intent;
}

module.exports = {
    stripAccents,
    tokenize,
    stripPriceExpressions,
    scoreProduct,
    parseNaturalQuery
};
