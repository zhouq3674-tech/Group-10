export const ICONS = {
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 5.8a5.2 5.2 0 0 0-7.4 0L12 7.1l-1.3-1.3a5.2 5.2 0 0 0-7.4 7.4L12 22l8.7-8.8a5.2 5.2 0 0 0 0-7.4Z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19.5 6.8"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>`,
    truck: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1 12H6z"/><path d="M9 9V6.5a3 3 0 0 1 6 0V9"/></svg>`,
    return: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 8-4 4 4 4"/><path d="M4 12h10a6 6 0 0 1 0 12"/></svg>`,
    fabric: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM4 9h16M9 4v5M15 4v5M4 14h16M9 9v11M15 9v11"/></svg>`
};

export function escapeHtml(value = "") {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

export function money(value, currency = "AED") {
    const numeric = Number(value || 0);
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency,
        minimumFractionDigits: 2
    }).format(numeric);
}

export function safeImage(url) {
    return url || "/assets/images/placeholder.svg";
}

export function productCard(product, wishlist = [], preferredColor = "") {
    const liked = wishlist.some(item => item.id === product.id);
    const requestedColors = (Array.isArray(preferredColor) ? preferredColor : [preferredColor])
        .filter(Boolean)
        .map(color => String(color).toLowerCase());
    const preferred = product.colors?.find(color =>
        requestedColors.includes(color.name.toLowerCase()));
    const activeColorName = preferred?.name || product.colors?.[0]?.name || "";
    const primaryImage = preferred?.imageUrl || product.imageUrl;
    const alternateImage = preferred?.alternateImageUrl || product.alternateImageUrl;
    const productHref = `/product/${encodeURIComponent(product.id)}`
        + (preferred ? `?color=${encodeURIComponent(preferred.name)}` : "");
    const orderedColors = preferred
        ? [preferred, ...(product.colors || []).filter(color => color.name !== preferred.name)]
        : product.colors || [];
    const colors = orderedColors.slice(0, 5).map((color, index) => (
        `<button class="color-dot ${color.name === activeColorName ? "active" : ""}" type="button"
                 style="--dot:${escapeHtml(color.hex)}" title="${escapeHtml(color.name)}"
                 aria-label="Show ${escapeHtml(color.name)}"
                 data-action="card-color" data-color="${escapeHtml(color.name)}"
                 data-image="${escapeHtml(color.imageUrl || product.imageUrl)}"
                 data-alternate="${escapeHtml(color.alternateImageUrl || product.alternateImageUrl || "")}"
                 data-swatch-image="${escapeHtml(color.imageUrl || product.imageUrl)}"
                 data-swatch-target="${escapeHtml(color.hex)}"></button>`
    )).join("") || "";
    const remaining = orderedColors.length > 5
        ? `<span class="color-more">+${orderedColors.length - 5}</span>`
        : "";
    const badgeText = product.discountPercent > 0
        ? `${product.discountPercent}% off`
        : product.badges?.split(",")[0];
    const badge = badgeText
        ? `<span class="product-badge">${escapeHtml(badgeText)}</span>`
        : "";
    return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
            <a class="product-media" href="${productHref}" data-link aria-label="${escapeHtml(product.name)}">
                ${badge}
                <img class="primary" src="${escapeHtml(safeImage(primaryImage))}" alt="${escapeHtml(product.name)} in ${escapeHtml(activeColorName)}" loading="lazy"
                     onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
                ${alternateImage ? `<img class="alt" src="${escapeHtml(alternateImage)}" alt="" loading="lazy"
                     onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">` : ""}
                <button class="wish-button ${liked ? "active" : ""}" type="button"
                        data-action="toggle-wish" data-product="${escapeHtml(product.id)}"
                        aria-label="${liked ? "Remove from" : "Add to"} wish list">${ICONS.heart}</button>
            </a>
            <div class="product-details">
                <a href="${productHref}" data-link>
                    <h3 class="product-name">${escapeHtml(product.name)}</h3>
                    <p class="product-price">
                        <span>${money(product.price, product.currency)}</span>
                        ${product.compareAtPrice
                            ? `<s>${money(product.compareAtPrice, product.currency)}</s>`
                            : ""}
                    </p>
                </a>
                <div class="color-choice-row">
                    <div class="color-dots">${colors}${remaining}</div>
                    <span class="card-color-label">${escapeHtml(activeColorName)}</span>
                </div>
                <button class="quick-shop-button" type="button" data-action="quick-shop"
                        data-product="${escapeHtml(product.id)}" data-color="${escapeHtml(activeColorName)}">${ICONS.bag}<span>Quick Shop</span></button>
            </div>
        </article>
    `;
}

export function skeletonGrid(count = 8) {
    return `<div class="loading-grid">${Array.from({length: count}, () => `
        <div class="loading-card">
            <div class="skeleton image"></div>
            <div class="skeleton line"></div>
            <div class="skeleton line short"></div>
        </div>
    `).join("")}</div>`;
}

export function errorPage(error) {
    return `
        <section class="error-state container">
            <p class="eyebrow">Something went wrong</p>
            <h1>We hit a loose thread.</h1>
            <p>${escapeHtml(error.message || "Please try again.")}</p>
            <a class="button-outline" href="/" data-link>Return home</a>
        </section>
    `;
}

export function pageTitle(title) {
    document.title = `${title} | lululemon`;
}
