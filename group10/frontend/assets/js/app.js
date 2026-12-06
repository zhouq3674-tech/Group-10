import {api, clearAuthSession, getAuthSession} from "./api.js?v=20261206content";
import {
    ICONS,
    escapeHtml,
    errorPage,
    money,
    pageTitle,
    productCard,
    safeImage,
    skeletonGrid
} from "./ui.js?v=20261206content";

const WISHLIST_KEY = "lululemon-clone-wishlist";
const MARKETING_DISMISSED_KEY = "lululemon-demo-marketing-dismissed-v2";
const ANNOUNCEMENTS = [
    "Free Delivery on Orders Above AED 500",
    "Get 10% Off Your First Online Order | Code: HELLO10. T&Cs Apply.",
    "Click & Collect from lululemon Mall of the Emirates & Dubai Mall Stores"
];
const STORES = [
    {
        id: "dubai-mall",
        name: "Dubai Mall",
        address: "Financial Center Road, Dubai",
        hours: "Daily, 10:00-24:00",
        directions: "https://www.google.com/maps/search/?api=1&query=lululemon+Dubai+Mall"
    },
    {
        id: "mall-of-the-emirates",
        name: "Mall of the Emirates",
        address: "Al Barsha 1, Dubai",
        hours: "Daily, 10:00-22:00",
        directions: "https://www.google.com/maps/search/?api=1&query=lululemon+Mall+of+the+Emirates"
    },
    {
        id: "yas-mall",
        name: "Yas Mall",
        address: "Yas Island, Abu Dhabi",
        hours: "Daily, 10:00-22:00",
        directions: "https://www.google.com/maps/search/?api=1&query=lululemon+Yas+Mall"
    }
];
const INFO_PAGES = {
    sustainability: {
        eyebrow: "Our impact",
        title: "Sustainability",
        intro: "This course replica presents the kind of information a customer would expect from lululemon's sustainability pages.",
        sections: [
            ["Materials", "Technical apparel can use recycled or lower-impact materials. Check each product's fabric details before making an environmental claim."],
            ["Longer product life", "Wash less often, follow the care label and repair small issues where possible."],
            ["Project scope", "This is an educational storefront and does not represent a verified sustainability report for lululemon athletica."]
        ]
    },
    careers: {
        eyebrow: "Careers",
        title: "Search for open positions.",
        intro: "Explore representative retail, corporate and technology roles. Apply opens the official lululemon careers site.",
        sections: [
            ["Demo roles only", "These listings demonstrate search and filtering for the course project. They are not live vacancies."]
        ],
        cta: ["View official careers", "https://careers.lululemon.com/"]
    },
    inclusion: {
        eyebrow: "People and culture",
        title: "Inclusion, Diversity, Equity and Action",
        intro: "Inclusion work should be visible through who has access, whose needs are considered and how decisions are made.",
        sections: [
            ["Accessible shopping", "The replica includes keyboard navigation, visible focus states and responsive layouts for smaller screens."],
            ["Respectful product language", "Colour, size and fit information should help customers make decisions without stereotypes."],
            ["Project note", "This educational project does not claim to describe lululemon's confidential internal programmes."]
        ]
    },
    privacy: {
        eyebrow: "Project information",
        title: "Privacy Policy",
        intro: "This course project stores only the information needed to demonstrate account, cart and order flows.",
        sections: [
            ["Account and order data", "Demonstration email addresses, delivery details, saved items and order records are stored in the project's local H2 database."],
            ["Email verification", "Verification codes expire and are single-use. Development mode may display the code on screen instead of sending email."],
            ["Payments", "No card number, bank credential or real payment is collected. Visa, Alipay and WeChat Pay screens are simulations."],
            ["Contact", "Privacy questions about this course project can be sent to IEMSGroup10@gmail.com."]
        ]
    },
    returns: {
        eyebrow: "Help",
        title: "Returns",
        intro: "Unworn items with their original tags can normally be returned within 30 days.",
        sections: [
            ["Eligibility", "Items should be unworn, unwashed and accompanied by proof of purchase."],
            ["Exceptions", "Final-sale products, gift cards and selected personal-care items may not be eligible."],
            ["Course demo", "The replica does not create a real return label or refund a real payment."]
        ]
    },
    "ordering-payment": {
        eyebrow: "Help",
        title: "Ordering and Payment",
        intro: "The ordering flow uses fictional account and checkout data.",
        sections: [
            ["Payment methods", "Visa, Alipay and WeChat Pay are labelled as classroom simulations and never contact a payment provider."],
            ["QR tracking demo", "The QR page shows a delivery timeline and ends with an explicit anti-phishing explanation."],
            ["Order lookup", "Use the order number from the confirmation page to review a completed demonstration order."]
        ]
    },
    delivery: {
        eyebrow: "Help",
        title: "Delivery",
        intro: "Standard delivery is complimentary on qualifying demonstration orders over AED 500.",
        sections: [
            ["Estimated timing", "The storefront displays a 2-4 business-day estimate for standard delivery."],
            ["Tracking", "Completed demo orders provide a tracking view with payment, packing, shipping, delivery and final safety states."],
            ["Inventory", "Available size quantities are shown before selection and checked again by the backend during checkout."]
        ]
    },
    "anti-fraud": {
        eyebrow: "Safety education",
        title: "Anti-fraud Demo",
        intro: "The simulated payment and delivery journey is designed to show how a convincing fake storefront can manipulate trust.",
        sections: [
            ["Check the destination", "Open stores from a bookmark or type the address directly instead of trusting a link in a message."],
            ["Do not trust one success screen", "A payment confirmation or tracking page can be fabricated by the same website."],
            ["Protect payment details", "Never enter card information into a storefront you have not independently verified."]
        ],
        cta: ["Open the interactive simulation", "/demo-payment?order=ANTI-FRAUD-DEMO&method=demo"]
    }
};
const FAQ_PAGES = {
    returns: {
        title: "Returns",
        intro: "Returns are accepted for unworn items with their original tags. This course demo does not create a real return label or refund.",
        questions: [
            ["What can I return?", "Unworn, unwashed items accompanied by proof of purchase are normally eligible within 30 days."],
            ["What is not eligible?", "Final-sale products, gift cards and selected personal-care items may not be eligible."],
            ["Can I return a course-demo order?", "The order flow is simulated. You can use it to demonstrate the policy, but no courier or refund is triggered."]
        ]
    },
    "ordering-payment": {
        title: "Ordering",
        intro: "Find answers about placing an order, supported payment demonstrations, tracking and order history.",
        questions: [
            ["How can I place an order?", "Choose a colour and available size, add the item to your bag and continue through delivery and payment."],
            ["Which payment methods are shown?", "Visa, Alipay and WeChat Pay are classroom simulations. No real card or wallet transaction is created."],
            ["Where can I find an order?", "Signed-in members can open Order History. Guest orders can be found with the order number and checkout email."],
            ["Can I cancel an order?", "Cancellation is outside this course demonstration. The payment and tracking journey is intended for presentation only."]
        ]
    },
    delivery: {
        title: "Delivery",
        intro: "Review the demonstration delivery rules, tracking stages and inventory checks used at checkout.",
        questions: [
            ["What is the delivery threshold?", "Standard delivery is complimentary for qualifying demonstration orders over AED 500. Otherwise AED 25 is shown."],
            ["How long does delivery take?", "The simulated estimate is 2–4 business days. No live carrier connection is used."],
            ["How does tracking work?", "The demo advances through payment confirmed, packed, shipped, out for delivery and delivered stages."],
            ["Is inventory reserved in the bag?", "No. Stock is rechecked transactionally when the order is submitted."]
        ]
    }
};
const CAREER_ROLES = [
    {
        title: "Educator | Dubai Mall",
        location: "Dubai",
        businessUnit: "Retail",
        area: "Guest Experience",
        description: "Support product education, guest experience and day-to-day store operations."
    },
    {
        title: "Key Leader | Mall of the Emirates",
        location: "Dubai",
        businessUnit: "Retail",
        area: "People Leadership",
        description: "Help lead a store team and create an inclusive, high-performance guest environment."
    },
    {
        title: "Product Operations Specialist",
        location: "Dubai",
        businessUnit: "Corporate",
        area: "Product Operations",
        description: "Coordinate product information, launch readiness and cross-functional operations."
    },
    {
        title: "Digital Product Analyst",
        location: "Abu Dhabi",
        businessUnit: "Technology",
        area: "Technology",
        description: "Translate customer behaviour into clear requirements for digital commerce experiences."
    }
];
const main = document.querySelector("#main-content");
const overlay = document.querySelector("#overlay");
const bagDrawer = document.querySelector("#bag-drawer");
const quickShopDrawer = document.querySelector("#quick-shop-drawer");
const paymentDrawer = document.querySelector("#payment-drawer");
const mobileMenu = document.querySelector("#mobile-menu");
const searchPanel = document.querySelector("#search-panel");
const filtersPanel = document.querySelector(".filters-panel");
const productIndex = new Map();

const state = {
    cart: {
        lines: [],
        itemCount: 0,
        subtotal: 0,
        shipping: 0,
        total: 0,
        freeShippingRemaining: 500
    },
    cartMutation: false,
    wishlist: readWishlist(),
    addresses: [],
    auth: getAuthSession(),
    verificationEmail: null,
    paymentMethod: null,
    checkoutStep: 1,
    checkoutDraft: null,
    newsletterIndex: 0,
    newsletterTimer: null,
    currentProduct: null,
    selectedColor: null,
    selectedSize: null,
    productQuantity: 1,
    quickProduct: null,
    quickColor: null,
    quickSize: null,
    galleryRequest: 0,
    routeVersion: 0,
    quickShopRequest: 0,
    searchTimer: null,
    routeToken: 0,
    demoTrackingRun: 0,
    demoNotificationTimer: null
};

const swatchImageCache = new Map();
const swatchQueue = [];
const queuedSwatches = new WeakSet();
let activeSwatchJobs = 0;

const swatchObserver = typeof IntersectionObserver === "function"
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }
            swatchObserver.unobserve(entry.target);
            queueImageSwatch(entry.target);
        });
    }, {rootMargin: "180px"})
    : null;

function registerImageSwatches(root = document) {
    root.querySelectorAll("[data-swatch-image]").forEach(swatch => {
        if (swatch.dataset.swatchSampled === "true" || queuedSwatches.has(swatch)) {
            return;
        }
        queuedSwatches.add(swatch);
        if (swatchObserver) {
            swatchObserver.observe(swatch);
        } else {
            queueImageSwatch(swatch);
        }
    });
}

function queueImageSwatch(swatch) {
    if (!swatch.isConnected || swatch.dataset.swatchSampled === "true") {
        return;
    }
    swatchQueue.push(swatch);
    drainSwatchQueue();
}

function drainSwatchQueue() {
    while (activeSwatchJobs < 4 && swatchQueue.length) {
        const swatch = swatchQueue.shift();
        activeSwatchJobs += 1;
        sampleImageSwatch(swatch).finally(() => {
            activeSwatchJobs -= 1;
            drainSwatchQueue();
        });
    }
}

async function sampleImageSwatch(swatch) {
    const imageUrl = swatch.dataset.swatchImage;
    const target = swatch.dataset.swatchTarget || "#888888";
    if (!imageUrl) {
        return;
    }
    const cacheKey = `${imageUrl}|${target}`;
    const cached = swatchImageCache.get(cacheKey);
    if (cached) {
        applySampledSwatch(swatch, cached);
        return;
    }
    try {
        const sampled = await extractGarmentColor(imageUrl, target);
        if (!sampled) {
            return;
        }
        swatchImageCache.set(cacheKey, sampled);
        if (swatch.isConnected) {
            applySampledSwatch(swatch, sampled);
        }
    } catch {
        // Keep the name-derived swatch when an image cannot be sampled.
    }
}

function applySampledSwatch(swatch, rgb) {
    const property = swatch.classList.contains("color-dot")
        ? "--dot"
        : swatch.classList.contains("filter-swatch") ? "--filter-swatch" : "--swatch";
    swatch.style.setProperty(property, `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`);
    swatch.dataset.swatchSampled = "true";
}

async function extractGarmentColor(imageUrl, targetCss) {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.src = imageUrl
        .replace(/wid=\d+/, "wid=180")
        .replace(/hei=\d+/, "hei=220");
    await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 90;
    canvas.height = 110;
    const context = canvas.getContext("2d", {willReadFrequently: true});
    if (!context) {
        return null;
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const corners = [[0, 0], [89, 0], [0, 109], [89, 109]].map(([x, y]) => {
        const offset = (y * canvas.width + x) * 4;
        return [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
    });
    const background = [0, 1, 2].map(channel =>
        corners.reduce((sum, color) => sum + color[channel], 0) / corners.length);
    const targetHex = targetCss.match(/#[0-9a-f]{6}/i)?.[0] || "#888888";
    const target = hexToRgb(targetHex);
    const bins = new Map();

    for (let y = 28; y < 94; y += 1) {
        for (let x = 18; x < 72; x += 1) {
            const offset = (y * canvas.width + x) * 4;
            const red = pixels[offset];
            const green = pixels[offset + 1];
            const blue = pixels[offset + 2];
            const maximum = Math.max(red, green, blue);
            const minimum = Math.min(red, green, blue);
            if (maximum > 240 && maximum - minimum < 18) {
                continue;
            }
            if (colorDistance([red, green, blue], background) < 32 && maximum > 165) {
                continue;
            }
            const key = `${Math.floor(red / 24)},${Math.floor(green / 24)},${Math.floor(blue / 24)}`;
            const bucket = bins.get(key) || {count: 0, red: 0, green: 0, blue: 0};
            bucket.count += 1;
            bucket.red += red;
            bucket.green += green;
            bucket.blue += blue;
            bins.set(key, bucket);
        }
    }

    const clusters = [...bins.values()]
        .filter(bucket => bucket.count >= 12)
        .map(bucket => [
            Math.round(bucket.red / bucket.count),
            Math.round(bucket.green / bucket.count),
            Math.round(bucket.blue / bucket.count),
            bucket.count
        ]);
    clusters.sort((left, right) => {
        const leftScore = left[3] / Math.pow(1 + colorDistance(left, target) / 18, 3);
        const rightScore = right[3] / Math.pow(1 + colorDistance(right, target) / 18, 3);
        return rightScore - leftScore;
    });
    return clusters[0]?.slice(0, 3) || null;
}

function hexToRgb(hex) {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function colorDistance(left, right) {
    return Math.hypot(
        left[0] - right[0],
        left[1] - right[1],
        left[2] - right[2]
    );
}

function readWishlist() {
    try {
        const value = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function persistWishlist() {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(state.wishlist));
}

function rememberProducts(products = []) {
    products.forEach(product => productIndex.set(product.id, product));
}

function setMain(html) {
    main.innerHTML = html;
    main.removeAttribute("aria-busy");
    window.requestAnimationFrame(() => registerImageSwatches(main));
}

function setLoading() {
    setMain(skeletonGrid(8));
}

function pageBackLink(fallback = "/") {
    return `<button class="page-back" type="button" data-action="page-back"
                    data-fallback="${escapeHtml(fallback)}">&larr; Back</button>`;
}

function showToast(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(showToast.timeout);
    showToast.timeout = setTimeout(() => toast.classList.remove("visible"), 2600);
}

function removePhoneNotification() {
    window.clearTimeout(state.demoNotificationTimer);
    state.demoNotificationTimer = null;
    document.querySelector("#phone-scam-notification")?.remove();
}

function showPhoneScamNotification(orderNumber) {
    removePhoneNotification();
    const notification = document.createElement("aside");
    notification.id = "phone-scam-notification";
    notification.className = "phone-scam-notification";
    notification.setAttribute("role", "alert");
    notification.setAttribute("aria-live", "assertive");
    notification.innerHTML = `
        <button class="phone-notification-close" type="button" aria-label="Dismiss notification"
                data-action="dismiss-phone-notification">&times;</button>
        <button class="phone-notification-main" type="button" data-action="reveal-scam"
                data-order="${escapeHtml(orderNumber)}">
            <span class="phone-notification-icon" aria-hidden="true">!</span>
            <span class="phone-notification-copy">
                <span class="phone-notification-meta">
                    <strong>Delivery update</strong><span>now</span>
                </span>
                <strong class="phone-notification-title">You Are Scammed!</strong>
                <span>Your order ${escapeHtml(orderNumber)} was a controlled phishing simulation. Tap to see how the scam worked.</span>
            </span>
        </button>
    `;
    document.body.append(notification);
    window.requestAnimationFrame(() => notification.classList.add("visible"));
    if (typeof navigator.vibrate === "function") {
        navigator.vibrate([180, 90, 220]);
    }
}

function setNewsletterSlide(index, {restart = true} = {}) {
    const slides = [...document.querySelectorAll("[data-newsletter-slide]")];
    const dots = [...document.querySelectorAll("[data-action='newsletter-slide']")];
    if (!slides.length) {
        return;
    }
    state.newsletterIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
        const active = slideIndex === state.newsletterIndex;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, dotIndex) => {
        const active = dotIndex === state.newsletterIndex;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-selected", String(active));
    });
    if (restart && !newsletterCarousel.matches(":hover")
            && !newsletterCarousel.contains(document.activeElement)) {
        startNewsletterCarousel();
    }
}

function startNewsletterCarousel() {
    stopNewsletterCarousel();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }
    state.newsletterTimer = window.setInterval(() => {
        setNewsletterSlide(state.newsletterIndex + 1, {restart: false});
    }, 5000);
}

function stopNewsletterCarousel() {
    if (state.newsletterTimer) {
        window.clearInterval(state.newsletterTimer);
        state.newsletterTimer = null;
    }
}

function showMarketingToast() {
    if (localStorage.getItem(MARKETING_DISMISSED_KEY) === "true") {
        return;
    }
    const toast = document.querySelector("#marketing-toast");
    window.setTimeout(() => toast?.classList.add("visible"), 7000);
}

function dismissMarketingToast(remember = true) {
    document.querySelector("#marketing-toast")?.classList.remove("visible");
    if (remember) {
        localStorage.setItem(MARKETING_DISMISSED_KEY, "true");
    }
}

function closeOverlays() {
    overlay.classList.remove("visible");
    bagDrawer.classList.remove("open");
    quickShopDrawer.classList.remove("open");
    paymentDrawer.classList.remove("open");
    mobileMenu.classList.remove("open");
    searchPanel.classList.remove("open");
    document.querySelector(".filters-panel")?.classList.remove("open");
    bagDrawer.setAttribute("aria-hidden", "true");
    quickShopDrawer.setAttribute("aria-hidden", "true");
    paymentDrawer.setAttribute("aria-hidden", "true");
    mobileMenu.setAttribute("aria-hidden", "true");
    searchPanel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("overlay-open");
}

function openOverlay(element) {
    closeOverlays();
    overlay.classList.add("visible");
    element.classList.add("open");
    element.setAttribute("aria-hidden", "false");
    document.body.classList.add("overlay-open");
}

function openSearch() {
    openOverlay(searchPanel);
    document.querySelector("#search-input").focus();
}

function setActiveNavigation() {
    const path = location.pathname;
    document.querySelectorAll(".primary-nav .nav-link").forEach(link => {
        const href = new URL(link.href).pathname;
        const active = path === href || (href !== "/" && path.startsWith(href));
        link.setAttribute("aria-current", active ? "page" : "false");
    });
}

function updateBagCount() {
    document.querySelector("#bag-count").textContent = state.cart.itemCount || "";
    document.querySelector("#bag-count").dataset.count = String(state.cart.itemCount || 0);
}

function updateHeaderAccount() {
    const label = document.querySelector("#header-account-label");
    if (label) {
        label.textContent = state.auth?.member?.firstName || (state.auth ? "Account" : "Sign in");
    }
}

async function loadCart() {
    try {
        state.cart = await api.cart();
    } catch (error) {
        showToast(error.message);
    }
    updateBagCount();
    renderBag();
    return state.cart;
}

async function loadWishlist() {
    if (!state.auth) {
        state.wishlist = readWishlist();
        return;
    }
    try {
        const guestWishlist = readWishlist();
        let items = await api.wishlist();
        const savedIds = new Set(items.map(item => item.productId));
        for (const product of guestWishlist) {
            if (!savedIds.has(product.id)) {
                try {
                    await api.addWishlist(product.id);
                } catch {
                    // A product may no longer exist; continue migrating the rest.
                }
            }
        }
        items = await api.wishlist();
        state.wishlist = items.map(item => item.product);
        persistWishlist();
    } catch (error) {
        if (error.status === 401) {
            state.auth = null;
            updateHeaderAccount();
            state.wishlist = readWishlist();
        } else {
            showToast(error.message);
        }
    }
}

function bagLine(line) {
    const stockReached = line.quantity >= line.stockQuantity;
    return `
        <article class="bag-line">
            <a href="/product/${encodeURIComponent(line.productId)}?color=${encodeURIComponent(line.colorName)}"
               data-link data-action="close-overlays">
                <img src="${escapeHtml(safeImage(line.imageUrl))}" alt="${escapeHtml(line.productName)}"
                     onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
            </a>
            <div>
                <h3>${escapeHtml(line.productName)}</h3>
                <p>${escapeHtml(line.colorName)} / ${escapeHtml(line.size)}</p>
                <p class="sale-price-line">
                    <strong>${money(line.unitPrice)}</strong>
                    ${line.compareAtPrice ? `<s>${money(line.compareAtPrice)}</s><em>-${line.discountPercent}%</em>` : ""}
                </p>
                <div class="bag-line-footer">
                    <div class="quantity-control">
                        <button type="button" data-action="cart-quantity" data-item="${line.id}" data-delta="-1" aria-label="Decrease quantity">-</button>
                        <span>${line.quantity}</span>
                        <button type="button" data-action="cart-quantity" data-item="${line.id}" data-delta="1"
                                aria-label="Increase quantity" ${stockReached ? "disabled" : ""}
                                title="${stockReached ? `Only ${line.stockQuantity} available` : "Increase quantity"}">+</button>
                    </div>
                    <button class="bag-line-remove" type="button" data-action="remove-cart-line" data-item="${line.id}">Remove</button>
                </div>
            </div>
        </article>
    `;
}

function renderBag({added = false} = {}) {
    const bagLines = document.querySelector("#bag-lines");
    const footer = document.querySelector("#drawer-footer");
    const title = document.querySelector("#bag-drawer-title");
    const message = document.querySelector("#shipping-message");
    const progress = document.querySelector("#shipping-progress");
    const lines = state.cart.lines || [];
    if (title) {
        title.textContent = added ? "Added to your bag" : "Your bag";
    }

    if (!lines.length) {
        bagLines.innerHTML = `
            <div class="empty-state" style="padding:70px 0">
                <h2 style="font-size:24px">Your bag is empty</h2>
                <p>Find something made for movement.</p>
                <a class="button-outline" href="/shop" data-link data-action="close-overlays">Shop new arrivals</a>
            </div>
        `;
        footer.innerHTML = "";
    } else {
        bagLines.innerHTML = lines.map(bagLine).join("");
        footer.innerHTML = `
            <p class="drawer-item-count">${state.cart.itemCount} ${state.cart.itemCount === 1 ? "item" : "items"} in your bag</p>
            <div class="drawer-total">
                <span>Subtotal</span>
                <span>${money(state.cart.subtotal)}</span>
            </div>
            <a class="button-dark button-checkout button-wide" href="/cart" data-link data-action="close-overlays">View bag &amp; checkout</a>
            <button class="button-outline button-wide" style="margin-top:8px" type="button" data-action="close-overlays">Continue shopping</button>
        `;
    }

    const remaining = Number(state.cart.freeShippingRemaining || 0);
    message.textContent = remaining > 0
        ? `Spend ${money(remaining)} more for complimentary delivery`
        : "You have unlocked complimentary delivery";
    const threshold = 500;
    const percent = Math.min(100, Math.max(0, (Number(state.cart.subtotal || 0) / threshold) * 100));
    progress.style.width = `${percent}%`;
}

async function toggleWish(productId) {
    const existing = state.wishlist.find(product => product.id === productId);
    try {
        if (state.auth) {
            if (existing) {
                await api.removeWishlist(productId);
                showToast("Removed from your wish list");
            } else {
                await api.addWishlist(productId);
                showToast("Saved to your wish list");
            }
            await loadWishlist();
        } else if (existing) {
            state.wishlist = state.wishlist.filter(product => product.id !== productId);
            showToast("Removed from your wish list");
        } else {
            const product = productIndex.get(productId);
            if (!product) {
                return;
            }
            state.wishlist.push(product);
            showToast("Saved to your wish list");
        }
        persistWishlist();
        syncWishButtons();
        if (location.pathname === "/wishlist") {
            renderWishlist();
        }
    } catch (error) {
        showToast(error.message);
    }
}

function syncWishButtons() {
    document.querySelectorAll('[data-action="toggle-wish"]').forEach(button => {
        const active = state.wishlist.some(product => product.id === button.dataset.product);
        button.classList.toggle("active", active);
        button.setAttribute("aria-label", `${active ? "Remove from" : "Add to"} wish list`);
    });
}

async function homePage() {
    pageTitle("Technical athletic apparel");
    setLoading();
    const [women, men, features, all, womenSale, menSale] = await Promise.all([
        api.products({gender: "women", sort: "newest", pageSize: 8}),
        api.products({gender: "men", sort: "featured", pageSize: 8}),
        api.products({category: "womens-leggings", sort: "featured", pageSize: 4}),
        api.products({sort: "newest", pageSize: 4}),
        api.products({gender: "women", sale: true, sort: "featured", pageSize: 4}),
        api.products({gender: "men", sale: true, sort: "featured", pageSize: 4})
    ]);
    rememberProducts([
        ...women.products,
        ...men.products,
        ...features.products,
        ...all.products,
        ...womenSale.products,
        ...menSale.products
    ]);

    setMain(`
        <section class="mobile-home-tools" aria-label="Mobile shopping shortcuts">
            <form class="mobile-home-search" id="mobile-header-search-form" role="search">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></svg>
                <label class="sr-only" for="mobile-header-search-input">Search products</label>
                <input id="mobile-header-search-input" name="q" type="search" autocomplete="off" placeholder="Search">
            </form>
            <nav class="mobile-quick-links" aria-label="Featured shops">
                <a href="/shop?gender=women&sort=newest" data-link>Women's What's New</a>
                <a href="/shop?gender=men&sort=newest" data-link>Men's What's New</a>
                <a href="/shop?category=bags" data-link>Bags</a>
                <a href="/shop?category=shoes" data-link>Shoes</a>
            </nav>
        </section>

        <section class="home-editorial">
            <div class="home-hero-layout">
                <aside class="home-hero-shopnav" aria-label="Featured collections">
                    <p class="home-hero-wordmark">lululemon</p>
                    <nav>
                        <a href="/shop?gender=women&sort=newest" data-link>Women's What's New</a>
                        <a href="/shop?gender=men&sort=newest" data-link>Men's What's New</a>
                        <a href="/shop?category=bags" data-link>Bags</a>
                        <a href="/shop?category=shoes" data-link>Shoes</a>
                    </nav>
                </aside>
                <div class="home-hero-visual">
                    <img src="/assets/images/official-home-hero.webp" alt="Drive fall forward campaign">
                    <div class="home-hero-actions">
                        <a class="home-hero-action" href="/shop?gender=women&sort=newest" data-link>SHOP WOMEN'S FALL EDIT</a>
                        <a class="home-hero-action" href="/shop?gender=men&sort=newest" data-link>SHOP MEN'S FALL EDIT</a>
                    </div>
                </div>
            </div>
            <div class="home-hero-caption">
                <h1>Drive fall forward.</h1>
                <p>High-performing layers outsmart every twist and weather turn.</p>
            </div>
        </section>

        <section class="home-finds">
            <h2>Finds worth moving for.</h2>
            <div class="home-product-tabs" role="tablist" aria-label="Sale edits">
                <button class="active" type="button" role="tab" aria-selected="true"
                        data-action="home-product-tab" data-tab="women">WOMEN'S STYLES FOR LESS</button>
                <button type="button" role="tab" aria-selected="false"
                        data-action="home-product-tab" data-tab="men">MEN'S STYLES FOR LESS</button>
            </div>
            <div class="home-product-panel" data-home-panel="women">
                <div class="product-grid">${womenSale.products.map(product => productCard(product, state.wishlist)).join("")}</div>
            </div>
            <div class="home-product-panel" data-home-panel="men" hidden>
                <div class="product-grid">${menSale.products.map(product => productCard(product, state.wishlist)).join("")}</div>
            </div>
            <a class="button-outline home-shop-now" href="/sale" data-link>SHOP NOW</a>
        </section>

        <section class="home-category-section">
            <h2>Shop by categories</h2>
            <div class="home-category-grid">
                ${homeCategoryCard("Women's", "/women", "/assets/images/official-category-women.jpg")}
                ${homeCategoryCard("Men's", "/men", "/assets/images/official-category-men.jpg")}
                ${homeCategoryCard("Bags", "/shop?category=bags", "/assets/images/official-category-bags.jpg")}
                ${homeCategoryCard("Bottles", "/shop?category=water-bottles", "/assets/images/official-category-bottles.jpg")}
            </div>
        </section>

        <section class="home-run-section">
            <a class="home-run-card" href="/shop?gender=women&activity=running" data-link>
                <img src="/assets/images/official-run-women.jpg" alt="Women's running collection">
                <div>
                    <h2>Chase your boldest ambitions.</h2>
                    <p>Our running gear leads the pack with airy construction and standout designs.</p>
                    <span class="button-outline">SHOP WOMEN'S RUN</span>
                </div>
            </a>
            <a class="home-run-card" href="/shop?gender=men&activity=running" data-link>
                <img src="/assets/images/official-run-men.jpg" alt="Men's running collection">
                <div>
                    <h2>Ready for the long run.</h2>
                    <p>Designed to feel light and stay secure—Our gear keeps you moving without distraction.</p>
                    <span class="button-outline">SHOP MEN'S RUN</span>
                </div>
            </a>
        </section>

        <section class="home-icons">
            <h2>Meet the icons.</h2>
            <div class="home-icon-carousel">
                <button class="home-carousel-arrow previous" type="button" aria-label="Previous products"
                        data-action="home-carousel-scroll" data-direction="-1">&#8249;</button>
                <div class="product-grid" data-home-carousel>
                    ${features.products.map(product => productCard(product, state.wishlist)).join("")}
                </div>
                <button class="home-carousel-arrow next" type="button" aria-label="Next products"
                        data-action="home-carousel-scroll" data-direction="1">&#8250;</button>
            </div>
        </section>
    `);
    syncWishButtons();
}

function homeCategoryCard(title, href, image) {
    return `
        <a class="home-category-card" href="${href}" data-link>
            <img src="${escapeHtml(safeImage(image))}" alt="${escapeHtml(title)} collection"
                 onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
            <h3>${escapeHtml(title)}</h3>
        </a>
    `;
}

function switchHomeProductTab(tab) {
    document.querySelectorAll("[data-action='home-product-tab']").forEach(button => {
        const active = button.dataset.tab === tab;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-home-panel]").forEach(panel => {
        panel.hidden = panel.dataset.homePanel !== tab;
    });
}

function scrollHomeCarousel(button) {
    const track = button.closest(".home-icon-carousel")?.querySelector("[data-home-carousel]");
    if (!track) {
        return;
    }
    const direction = Number(button.dataset.direction || 1);
    track.scrollBy({
        left: direction * Math.max(280, track.clientWidth * 0.72),
        behavior: "smooth"
    });
}

function productSection(title, subtitle, href, products, columns = "four") {
    return `
        <section class="section">
            <div class="section-heading">
                <div>
                    <h2>${escapeHtml(title)}</h2>
                    <p style="margin:7px 0 0;color:var(--muted)">${escapeHtml(subtitle)}</p>
                </div>
                <a href="${href}" data-link>View all</a>
            </div>
            <div class="product-grid ${columns === "three" ? "three" : ""}">
                ${products.slice(0, 4).map(product => productCard(product, state.wishlist)).join("")}
            </div>
        </section>
    `;
}

async function listingPage(defaultGender = "", forcedCategory = "") {
    const token = ++state.routeToken;
    const query = new URLSearchParams(location.search);
    const gender = query.get("gender") || defaultGender;
    const categories = query.getAll("category");
    if (forcedCategory && !categories.includes(forcedCategory)) {
        categories.push(forcedCategory);
    }
    const activities = query.getAll("activity");
    const colors = query.getAll("color");
    const sizes = query.getAll("size");
    const minPrice = query.get("minPrice") || "";
    const maxPrice = query.get("maxPrice") || "";
    const sort = query.get("sort") || "featured";
    const q = query.get("q") || "";
    const page = Number(query.get("page") || 0);
    const title = categories.length > 1
        ? `${titleCase(gender || "all")} collection`
        : listingTitle(gender, categories[0] || "", activities[0] || "", q);
    pageTitle(title);
    setLoading();

    const params = {
        gender,
        category: categories,
        activity: activities,
        color: colors,
        size: sizes,
        minPrice,
        maxPrice,
        sort,
        q,
        page,
        pageSize: 24
    };
    const [catalog, filters] = await Promise.all([
        api.products(params),
        api.filters({
            gender,
            category: categories,
            activity: activities,
            color: colors,
            size: sizes,
            minPrice,
            maxPrice,
            q
        })
    ]);
    if (token !== state.routeToken) {
        return;
    }
    rememberProducts(catalog.products);
    const checked = {category: categories, activity: activities, color: colors, size: sizes};
    const activeFilterCount = categories.length + activities.length + colors.length + sizes.length
        + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0);
    setMain(`
        <div class="container listing-page-shell">
            ${pageBackLink("/")}
            <nav class="breadcrumbs" aria-label="Breadcrumb">
                <a href="/" data-link>Home</a><span>/</span>
                <span>${escapeHtml(title)}</span>
            </nav>
            <h1 class="listing-title">${escapeHtml(title)}</h1>
            <div class="listing-layout">
                <aside class="filters-panel" aria-label="Product filters">
                    <div class="filter-panel-heading">
                        <strong>Filters</strong>
                        <span>−</span>
                    </div>
                    <p class="filter-state">${activeFilterCount ? `${activeFilterCount} filters applied` : "No filters applied"}</p>
                    ${activeFilterCount
                        ? `<button class="clear-filters" type="button" data-action="clear-filters">Clear all</button>`
                        : ""}
                    ${filters.map(group => filterGroup(group, checked[group.key])).join("")}
                    <details class="filter-group" ${minPrice || maxPrice ? "open" : ""}>
                        <summary>Price</summary>
                        <form class="listing-price-form" id="listing-price-form">
                            <label>Min <input name="minPrice" type="number" min="0" step="1" value="${escapeHtml(minPrice)}" placeholder="AED"></label>
                            <label>Max <input name="maxPrice" type="number" min="0" step="1" value="${escapeHtml(maxPrice)}" placeholder="AED"></label>
                            <button class="button-outline" type="submit">Apply price</button>
                        </form>
                    </details>
                    <button class="button-dark button-wide" type="button" data-action="close-overlays">View ${catalog.total} results</button>
                </aside>
                <div>
                    <p class="listing-intro">Shop technical apparel designed to support the way you move, train and recover.</p>
                    <div class="listing-toolbar">
                        <button class="filter-mobile-button" type="button" data-action="open-filters">${ICONS.sliders} Filter</button>
                        <strong class="listing-product-count">${catalog.total} products</strong>
                        <div class="listing-sort">
                            <span>Sort By</span>
                            <label class="sr-only" for="sort-list">Sort products</label>
                            <select class="sort-select" id="sort-list" data-action="sort-products">
                                ${sortOption("featured", "Featured", sort)}
                                ${sortOption("newest", "Newest", sort)}
                                ${sortOption("price-asc", "Price: low to high", sort)}
                                ${sortOption("price-desc", "Price: high to low", sort)}
                                ${sortOption("name", "Name", sort)}
                            </select>
                        </div>
                    </div>
                    ${activeFilterChips({...checked, minPrice: [minPrice], maxPrice: [maxPrice]})}
                    ${catalog.products.length
                        ? `<div class="product-grid">${catalog.products.map(product => productCard(product, state.wishlist, colors)).join("")}</div>`
                        : `<div class="empty-state"><h2>No products found</h2><p>Try a different filter or search term.</p><button class="button-outline" data-action="clear-filters">Clear filters</button></div>`}
                    ${pagination(catalog, query)}
                </div>
            </div>
        </div>
    `);
    syncWishButtons();
}

async function salePage() {
    const token = ++state.routeToken;
    const query = new URLSearchParams(location.search);
    const gender = query.get("gender") || "";
    const categories = query.getAll("category");
    const activities = query.getAll("activity");
    const colors = query.getAll("color");
    const sizes = query.getAll("size");
    const minPrice = query.get("minPrice") || "";
    const maxPrice = query.get("maxPrice") || "";
    const sort = query.get("sort") || "featured";
    const page = Number(query.get("page") || 0);
    pageTitle("Feel-Good Friday");
    setLoading();

    const [catalog, filters, promotion] = await Promise.all([
        api.products({
            sale: true,
            gender,
            category: categories,
            activity: activities,
            color: colors,
            size: sizes,
            minPrice,
            maxPrice,
            sort,
            page,
            pageSize: 24
        }),
        api.filters({
            sale: "true",
            gender,
            category: categories,
            activity: activities,
            color: colors,
            size: sizes,
            minPrice,
            maxPrice
        }),
        api.promotion()
    ]);
    if (token !== state.routeToken) {
        return;
    }
    rememberProducts(catalog.products);
    const checked = {category: categories, activity: activities, color: colors, size: sizes};
    const activeCount = categories.length + activities.length + colors.length + sizes.length
        + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0) + (gender ? 1 : 0);
    const [campaignLead, ...campaignRest] = promotion.name.trim().split(/\s+/);
    setMain(`
        <section class="sale-page">
            <aside class="sale-sidebar filters-panel" aria-label="Sale filters">
                <h1>${escapeHtml(promotion.name)} <span>Up to ${promotion.discountPercent}% Off</span></h1>
                <div class="sale-filter-heading">
                    <strong>Filters</strong>
                    <button class="clear-filters" type="button" data-action="clear-filters">Clear all</button>
                </div>
                <p class="sale-filter-state">${activeCount ? `${activeCount} active ${activeCount === 1 ? "filter" : "filters"}` : "No filters applied"}</p>
                <details class="sale-filter-group" open>
                    <summary>Gender</summary>
                    <div class="sale-gender-options">
                        ${saleGenderLink("All", "", query)}
                        ${saleGenderLink("Women", "women", query)}
                        ${saleGenderLink("Men", "men", query)}
                    </div>
                </details>
                ${filters.map((group, index) => saleFilterGroup(group, checked[group.key], index === 1)).join("")}
                <details class="sale-filter-group">
                    <summary>Price</summary>
                    <form class="sale-price-form" id="sale-price-form">
                        <label>Min <input name="minPrice" type="number" min="0" step="1" value="${escapeHtml(minPrice)}" placeholder="AED"></label>
                        <label>Max <input name="maxPrice" type="number" min="0" step="1" value="${escapeHtml(maxPrice)}" placeholder="AED"></label>
                        <button class="button-outline" type="submit">Apply price</button>
                    </form>
                </details>
                <button class="button-dark button-wide sale-mobile-apply" type="button" data-action="close-overlays">View ${catalog.total} results</button>
            </aside>
            <div class="sale-content">
                ${pageBackLink("/")}
                <section class="sale-hero" aria-label="Feel-Good Friday promotion">
                    <p>${escapeHtml(campaignLead)}</p>
                    ${campaignRest.length ? `<strong>${escapeHtml(campaignRest.join(" "))}</strong>` : ""}
                    <span>Make your move.</span>
                </section>
                <p class="sale-intro">It's here and so are hundreds of iconic styles, for up to ${promotion.discountPercent}% off — don't miss your moment.</p>
                <div class="sale-toolbar">
                    <button class="filter-mobile-button" type="button" data-action="open-filters">${ICONS.sliders} Filter</button>
                    <strong>${catalog.total} products</strong>
                    <label class="sale-sort-label" for="sale-sort">Sort By</label>
                    <select class="sort-select" id="sale-sort" data-action="sort-products">
                        ${sortOption("featured", "Relevance", sort)}
                        ${sortOption("newest", "Newest", sort)}
                        ${sortOption("price-asc", "Price: low to high", sort)}
                        ${sortOption("price-desc", "Price: high to low", sort)}
                    </select>
                </div>
                ${activeFilterChips({...checked, minPrice: [minPrice], maxPrice: [maxPrice]})}
                ${catalog.products.length
                    ? `<div class="sale-product-grid">${catalog.products.map(product => productCard(product, state.wishlist, colors)).join("")}</div>`
                    : `<div class="empty-state"><h2>No sale products found</h2><p>Try removing a filter.</p><button class="button-outline" data-action="clear-filters">Clear filters</button></div>`}
                ${pagination(catalog, query)}
            </div>
        </section>
    `);
    syncWishButtons();
}

function saleGenderLink(label, gender, query) {
    const params = new URLSearchParams(query);
    if (gender) {
        params.set("gender", gender);
    } else {
        params.delete("gender");
    }
    params.delete("page");
    const active = (query.get("gender") || "") === gender;
    return `<a class="${active ? "active" : ""}" href="${location.pathname}?${params}" data-link>${label}</a>`;
}

function saleFilterGroup(group, selected = [], open = false) {
    const selectedValues = new Set(Array.isArray(selected) ? selected : [selected]);
    const labels = {
        Category: "Collection",
        Colour: "Color",
        Size: "US Size"
    };
    return `
        <details class="sale-filter-group" ${open ? "open" : ""}>
            <summary>${escapeHtml(labels[group.label] || group.label)}</summary>
            <div class="filter-options">
                ${group.options.map(option => `
                    <label class="filter-option">
                        <input type="checkbox" name="${escapeHtml(group.key)}" value="${escapeHtml(option.value)}"
                               ${selectedValues.has(option.value) ? "checked" : ""} data-filter>
                        ${group.key === "color" && option.swatch
                            ? `<span class="filter-swatch" style="--filter-swatch:${escapeHtml(option.swatch)}"
                                     data-swatch-image="${escapeHtml(option.imageUrl || "")}"
                                     data-swatch-target="${escapeHtml(option.swatch)}"></span>`
                            : ""}
                        <span>${escapeHtml(option.label)}</span>
                        <span class="count">${option.count}</span>
                    </label>
                `).join("")}
            </div>
        </details>
    `;
}

function listingTitle(gender, category, activity, query) {
    if (query) {
        return `Search: ${query}`;
    }
    if (category) {
        const cleaned = category
            .replaceAll("-", " ")
            .replace(/\bwomens\b/gi, "women's")
            .replace(/\bmens\b/gi, "men's");
        return titleCase(cleaned);
    }
    if (activity) {
        return `${titleCase(activity)} collection`;
    }
    if (gender) {
        return `${titleCase(gender)}'s collection`;
    }
    return "Shop all";
}

function titleCase(value) {
    return (value || "")
        .replace(/\b\w/g, letter => letter.toUpperCase())
        .replace(/'S\b/g, "'s");
}

function filterGroup(group, selected = []) {
    const selectedValues = new Set(Array.isArray(selected) ? selected : [selected]);
    return `
        <details class="filter-group" ${selectedValues.size ? "open" : ""}>
            <summary>${escapeHtml(group.label)}</summary>
            <div class="filter-options">
                ${group.options.map(option => `
                    <label class="filter-option">
                        <input type="checkbox" name="${escapeHtml(group.key)}" value="${escapeHtml(option.value)}"
                               ${selectedValues.has(option.value) ? "checked" : ""} data-filter>
                    ${group.key === "color" && option.swatch
                        ? `<span class="filter-swatch" style="--filter-swatch:${escapeHtml(option.swatch)}"
                                 data-swatch-image="${escapeHtml(option.imageUrl || "")}"
                                 data-swatch-target="${escapeHtml(option.swatch)}"></span>`
                        : ""}
                        <span>${escapeHtml(option.label)}</span>
                        <span class="count">${option.count}</span>
                    </label>
                `).join("")}
            </div>
        </details>
    `;
}

function activeFilterChips(filters) {
    const entries = Object.entries(filters).flatMap(([key, values]) =>
        (Array.isArray(values) ? values : [values])
            .filter(value => value)
            .map(value => [key, value])
    );
    if (!entries.length) {
        return "";
    }
    return `<div class="active-filters">${entries.map(([key, value]) => `
        <button class="filter-chip" type="button" data-action="remove-filter" data-filter-key="${key}"
                data-filter-value="${escapeHtml(value)}">
            ${escapeHtml(filterChipLabel(key, value))}
        </button>
    `).join("")}</div>`;
}

function filterChipLabel(key, value) {
    if (key === "minPrice") {
        return `Min AED ${value}`;
    }
    if (key === "maxPrice") {
        return `Max AED ${value}`;
    }
    if (key === "category") {
        return titleCase(value
            .replaceAll("-", " ")
            .replace(/\bwomens\b/gi, "women's")
            .replace(/\bmens\b/gi, "men's"));
    }
    if (key === "activity") {
        return titleCase(value.replaceAll("-", " "));
    }
    return value;
}

function sortOption(value, label, selected) {
    return `<option value="${value}" ${value === selected ? "selected" : ""}>${label}</option>`;
}

function pagination(catalog, query) {
    if (catalog.totalPages <= 1) {
        return "";
    }
    const current = catalog.page;
    const start = Math.max(0, current - 2);
    const end = Math.min(catalog.totalPages, start + 5);
    const pages = [];
    for (let index = start; index < end; index += 1) {
        const params = new URLSearchParams(query);
        params.set("page", String(index));
        pages.push(`
            <a class="page-button ${index === current ? "active" : ""}" href="${location.pathname}?${params}" data-link
               aria-label="Page ${index + 1}">${index + 1}</a>
        `);
    }
    const nextParams = new URLSearchParams(query);
    nextParams.set("page", String(Math.min(current + 1, catalog.totalPages - 1)));
    return `
        <nav class="pagination" aria-label="Pagination">
            ${pages.join("")}
            ${current < catalog.totalPages - 1
                ? `<a class="page-button" href="${location.pathname}?${nextParams}" data-link aria-label="Next page">${ICONS.arrow}</a>`
                : ""}
        </nav>
    `;
}

function updateListingFilter(name, value, checked) {
    const params = new URLSearchParams(location.search);
    const values = params.getAll(name).filter(item => item !== value);
    if (checked) {
        values.push(value);
    }
    params.delete(name);
    values.forEach(item => params.append(name, item));
    params.delete("page");
    navigate(`${location.pathname}?${params}`);
}

async function productPage(id) {
    pageTitle("Product");
    setLoading();
    const product = await api.product(decodeURIComponent(id));
    rememberProducts(product.related);
    state.currentProduct = product;
    const requestedColor = new URLSearchParams(location.search).get("color");
    state.selectedColor = product.variants.some(variant => variant.colorName === requestedColor)
        ? requestedColor
        : product.variants[0]?.colorName || null;
    state.selectedSize = null;
    state.productQuantity = 1;
    pageTitle(product.name);

    const colors = uniqueColors(product.variants);
    setMain(`
        <div class="product-mobile-top">${pageBackLink("/")}</div>
        <section class="product-page">
            <div class="product-gallery" id="product-gallery">${productGallery(product, state.selectedColor)}</div>
            <aside class="product-info">
                <div class="product-info-nav">
                    ${pageBackLink("/")}
                    <nav class="breadcrumbs" aria-label="Breadcrumb">
                        <a href="/" data-link>Home</a><span>/</span>
                        <a href="/shop?gender=${encodeURIComponent(product.gender)}" data-link>${escapeHtml(titleCase(product.gender))}</a>
                        <span>/</span><span>${escapeHtml(filterChipLabel("category", product.category || "shop"))}</span>
                    </nav>
                </div>
                <button class="wish-button ${state.wishlist.some(item => item.id === product.id) ? "active" : ""}"
                        type="button" data-action="toggle-current-wish" aria-label="Add to wish list">${ICONS.heart}</button>
                ${product.discountPercent > 0
                    ? `<p class="eyebrow sale-eyebrow">${product.discountPercent}% off</p>`
                    : product.badges ? `<p class="eyebrow">${escapeHtml(product.badges.split(",")[0])}</p>` : ""}
                <h1>${escapeHtml(product.name)}</h1>
                <p class="price" id="product-price">
                    <strong>${money(product.price, product.currency)}</strong>
                    ${product.compareAtPrice ? `<s>${money(product.compareAtPrice, product.currency)}</s>` : ""}
                </p>
                <div id="variant-selectors">
                    ${variantSelectors(product, colors)}
                </div>
                <button class="add-button" id="add-to-bag" type="button" data-action="add-to-cart" disabled>
                    Select a size
                </button>
                <p class="fulfilment-note">${ICONS.truck} Free delivery over AED 500. Free returns.</p>
                <div class="product-feature-row">
                    <div class="product-feature">${ICONS.fabric}<span>Technical fabric</span></div>
                    <div class="product-feature">${ICONS.truck}<span>Fast delivery</span></div>
                    <div class="product-feature">${ICONS.return}<span>Easy returns</span></div>
                </div>
                <div class="accordions">
                    <details class="accordion" open>
                        <summary>Why we made this</summary>
                        <div class="accordion-body">${escapeHtml(product.description)}</div>
                    </details>
                    <details class="accordion">
                        <summary>Fabric and care</summary>
                        <div class="accordion-body">Engineered for movement with sweat-wicking comfort. Machine wash cold and lay flat to dry.</div>
                    </details>
                    <details class="accordion">
                        <summary>Fit and sizing</summary>
                        <div class="accordion-body">Designed for a close, movement-ready fit. If you prefer more room, consider sizing up. Model measurements vary by style.</div>
                    </details>
                    <details class="accordion">
                        <summary>Delivery and returns</summary>
                        <div class="accordion-body">Standard delivery is complimentary on orders over AED 500. Unworn items can be returned within 30 days.</div>
                    </details>
                </div>
            </aside>
        </section>
        <section class="section">
            <div class="section-heading"><h2>You may also like</h2><a href="/shop" data-link>Shop all</a></div>
            <div class="product-grid related">
                ${product.related.map(item => productCard(item, state.wishlist)).join("")}
            </div>
        </section>
    `);
    syncWishButtons();
    preloadProductColorImages(product);
}

function uniqueColors(variants) {
    const map = new Map();
    variants.forEach(variant => {
        if (!map.has(variant.colorName)) {
            map.set(variant.colorName, variant);
        }
    });
    return [...map.values()];
}

function productGallery(product, colorName) {
    const colorVariants = product.variants.filter(variant => variant.colorName === colorName);
    const images = [...new Set(colorVariants.flatMap(variant => [
        variant.imageUrl,
        variant.alternateImageUrl
    ]).filter(Boolean))];
    const fallback = images.length ? images : product.imageUrls;
    return fallback.map((image, index) => `
        <figure>
            <img src="${escapeHtml(safeImage(image))}" alt="${escapeHtml(product.name)} in ${escapeHtml(colorName || "selected colour")}, view ${index + 1}"
                 onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
        </figure>
    `).join("");
}

function preloadImage(url) {
    if (!url) {
        return Promise.resolve();
    }
    return new Promise(resolve => {
        const image = new Image();
        image.onload = resolve;
        image.onerror = resolve;
        image.src = url;
    });
}

function colorGalleryImages(product, colorName) {
    const colorVariants = product.variants.filter(variant => variant.colorName === colorName);
    const images = [...new Set(colorVariants.flatMap(variant => [
        variant.imageUrl,
        variant.alternateImageUrl
    ]).filter(Boolean))];
    return images.length ? images : product.imageUrls;
}

function preloadProductColorImages(product) {
    const urls = [...new Set(product.variants.flatMap(variant => [
        variant.imageUrl,
        variant.alternateImageUrl
    ]).filter(Boolean))];
    urls.forEach(url => preloadImage(url));
}

async function selectProductColor(color, swatch) {
    const product = state.currentProduct;
    const gallery = document.querySelector("#product-gallery");
    if (!gallery || !product) {
        return;
    }
    const request = ++state.galleryRequest;
    const images = colorGalleryImages(product, color);
    document.querySelectorAll(".swatch.loading").forEach(item => item.classList.remove("loading"));
    swatch.classList.add("loading");
    gallery.classList.add("switching");
    gallery.setAttribute("aria-busy", "true");
    await Promise.all(images.map(preloadImage));
    if (request !== state.galleryRequest) {
        return;
    }
    state.selectedColor = color;
    state.selectedSize = null;
    state.productQuantity = 1;
    refreshVariants();
    gallery.innerHTML = productGallery(product, color);
    swatch.classList.remove("loading");
    gallery.classList.remove("switching");
    gallery.removeAttribute("aria-busy");
}

function variantSelectors(product, colors) {
    const colorVariants = product.variants.filter(variant => variant.colorName === state.selectedColor);
    const sizes = [...new Set(colorVariants.map(variant => variant.size))];
    const selectedVariant = colorVariants.find(variant => variant.size === state.selectedSize);
    const maxQuantity = Math.min(selectedVariant?.stockQuantity || 10, 10);
    const stockMessage = !selectedVariant
        ? "Select a size to see availability"
        : selectedVariant.stockQuantity <= 5
            ? `Only ${selectedVariant.stockQuantity} left - order soon`
            : "In stock and ready to ship";
    return `
        <p class="option-label">Colour: <span>${escapeHtml(state.selectedColor || "Select")}</span></p>
        <div class="swatches">
            ${colors.map(variant => `
                <button class="swatch ${variant.colorName === state.selectedColor ? "active" : ""}" type="button"
                        data-action="select-color" data-color="${escapeHtml(variant.colorName)}"
                        aria-label="${escapeHtml(variant.colorName)}" title="${escapeHtml(variant.colorName)}">
                    <span style="--swatch:${escapeHtml(variant.colorHex)}"
                          data-swatch-image="${escapeHtml(variant.imageUrl || "")}"
                          data-swatch-target="${escapeHtml(variant.colorHex)}"></span>
                </button>
            `).join("")}
        </div>
        <p class="option-label">Size: <span>${escapeHtml(state.selectedSize || "Select")}</span></p>
        <div class="sizes">
            ${sizes.map(size => {
                const variant = colorVariants.find(item => item.size === size && item.sellable && item.stockQuantity > 0);
                return `
                    <button class="size-button ${size === state.selectedSize ? "active" : ""}" type="button"
                            data-action="select-size" data-size="${escapeHtml(size)}" ${variant ? "" : "disabled"}
                            title="${variant ? `${variant.stockQuantity} in stock` : "Out of stock"}">
                        <span class="size-value">${escapeHtml(size)}</span>
                        <span class="size-stock">${variant ? `${variant.stockQuantity} left` : "Sold out"}</span>
                    </button>
                `;
            }).join("")}
        </div>
        <button class="size-guide" type="button" data-action="show-size-guide">Size guide</button>
        <p class="stock-note ${selectedVariant && selectedVariant.stockQuantity <= 5 ? "low" : ""}">${escapeHtml(stockMessage)}</p>
        <label class="product-quantity" for="product-quantity">
            <span>Quantity</span>
            <select id="product-quantity" data-product-quantity>
                ${Array.from({length: maxQuantity}, (_, index) => index + 1).map(quantity => `
                    <option value="${quantity}" ${quantity === state.productQuantity ? "selected" : ""}>${quantity}</option>
                `).join("")}
            </select>
        </label>
    `;
}

function refreshVariants() {
    const product = state.currentProduct;
    if (!product) {
        return;
    }
    const colors = uniqueColors(product.variants);
    const selectors = document.querySelector("#variant-selectors");
    selectors.innerHTML = variantSelectors(product, colors);
    registerImageSwatches(selectors);
    const button = document.querySelector("#add-to-bag");
    button.disabled = !state.selectedSize;
    button.textContent = state.selectedSize
        ? `ADD TO BAG - ${money(product.price, product.currency)}`
        : "Select a size";
}

async function openQuickShop(productId, preferredColor = "") {
    const routeVersion = state.routeVersion;
    const request = ++state.quickShopRequest;
    try {
        const product = await api.product(productId);
        if (routeVersion !== state.routeVersion || request !== state.quickShopRequest) {
            return;
        }
        state.quickProduct = product;
        state.quickColor = product.variants.some(variant => variant.colorName === preferredColor)
            ? preferredColor
            : product.variants[0]?.colorName || null;
        state.quickSize = null;
        preloadProductColorImages(product);
        renderQuickShop();
        openOverlay(quickShopDrawer);
    } catch (error) {
        showToast(error.message);
    }
}

function renderQuickShop() {
    const product = state.quickProduct;
    const container = document.querySelector("#quick-shop-content");
    if (!product || !container) {
        return;
    }
    const colors = uniqueColors(product.variants);
    const colorVariants = product.variants.filter(variant => variant.colorName === state.quickColor);
    const sizes = [...new Set(colorVariants.map(variant => variant.size))];
    const selectedVariant = colorVariants.find(variant => (
        variant.size === state.quickSize && variant.sellable && variant.stockQuantity > 0
    ));
    const previewImage = colorGalleryImages(product, state.quickColor)[0]
        || product.imageUrls?.[0]
        || product.imageUrl;
    container.innerHTML = `
        <div class="quick-shop-product">
            <img src="${escapeHtml(safeImage(previewImage))}" alt="${escapeHtml(product.name)} in ${escapeHtml(state.quickColor || "selected colour")}"
                 onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
            <div>
                <p class="eyebrow ${product.discountPercent > 0 ? "sale-eyebrow" : ""}">
                    ${product.discountPercent > 0
                        ? `${product.discountPercent}% off`
                        : escapeHtml(product.badges?.split(",")[0] || "lululemon")}
                </p>
                <h3>${escapeHtml(product.name)}</h3>
                <p class="quick-shop-price">
                    <strong>${money(product.price, product.currency)}</strong>
                    ${product.compareAtPrice ? `<s>${money(product.compareAtPrice, product.currency)}</s>` : ""}
                </p>
            </div>
        </div>
        <div class="quick-shop-options">
            <p class="option-label">Colour: <span>${escapeHtml(state.quickColor || "Select")}</span></p>
            <div class="swatches">
                ${colors.map(variant => `
                    <button class="swatch ${variant.colorName === state.quickColor ? "active" : ""}" type="button"
                            data-action="quick-shop-color" data-color="${escapeHtml(variant.colorName)}"
                            aria-label="${escapeHtml(variant.colorName)}" title="${escapeHtml(variant.colorName)}">
                        <span style="--swatch:${escapeHtml(variant.colorHex)}"
                              data-swatch-image="${escapeHtml(variant.imageUrl || "")}"
                              data-swatch-target="${escapeHtml(variant.colorHex)}"></span>
                    </button>
                `).join("")}
            </div>
            <p class="option-label">Size: <span>${escapeHtml(state.quickSize || "Select")}</span></p>
            <div class="sizes">
                ${sizes.map(size => {
                    const stockVariant = colorVariants.find(variant => (
                        variant.size === size && variant.sellable && variant.stockQuantity > 0
                    ));
                    const available = Boolean(stockVariant);
                    return `<button class="size-button ${size === state.quickSize ? "active" : ""}" type="button"
                                    data-action="quick-shop-size" data-size="${escapeHtml(size)}" ${available ? "" : "disabled"}>
                        <span class="size-value">${escapeHtml(size)}</span>
                        <span class="size-stock">${available ? `${stockVariant.stockQuantity} left` : "Sold out"}</span>
                    </button>`;
                }).join("")}
            </div>
            <button class="add-button" type="button" data-action="add-quick-shop" ${selectedVariant ? "" : "disabled"}>
                ${selectedVariant ? `ADD TO BAG - ${money(product.price, product.currency)}` : "Select a size"}
            </button>
            <a class="quick-shop-details"
               href="/product/${encodeURIComponent(product.id)}${state.quickColor
                   ? `?color=${encodeURIComponent(state.quickColor)}` : ""}"
               data-link data-action="close-overlays">
                View full product details
            </a>
        </div>
    `;
    registerImageSwatches(container);
}

async function addQuickShopProduct() {
    const product = state.quickProduct;
    const variant = product?.variants.find(item => (
        item.colorName === state.quickColor
        && item.size === state.quickSize
        && item.sellable
        && item.stockQuantity > 0
    ));
    if (!product || !variant) {
        showToast("Select an available size first");
        return;
    }
    try {
        state.cart = await api.addToCart({
            productId: product.id,
            variantId: variant.id,
            quantity: 1
        });
        updateBagCount();
        renderBag({added: true});
        closeOverlays();
        openOverlay(bagDrawer);
    } catch (error) {
        showToast(error.message);
    }
}

async function addCurrentProduct() {
    if (!state.currentProduct || !state.selectedSize) {
        showToast("Select a size first");
        return;
    }
    const variant = state.currentProduct.variants.find(item => (
        item.colorName === state.selectedColor
        && item.size === state.selectedSize
        && item.sellable
        && item.stockQuantity > 0
    ));
    if (!variant) {
        showToast("This option is unavailable");
        return;
    }
    try {
        state.cart = await api.addToCart({
            productId: state.currentProduct.id,
            variantId: variant.id,
            quantity: state.productQuantity
        });
        updateBagCount();
        renderBag({added: true});
        openOverlay(bagDrawer);
    } catch (error) {
        showToast(error.message);
    }
}

async function changeCartQuantity(itemId, delta) {
    if (state.cartMutation) {
        return;
    }
    const line = state.cart.lines.find(item => String(item.id) === String(itemId));
    if (!line) {
        return;
    }
    const next = line.quantity + Number(delta);
    if (delta > 0 && next > line.stockQuantity) {
        showToast(`Only ${line.stockQuantity} available in this size`);
        return;
    }
    state.cartMutation = true;
    try {
        state.cart = next <= 0
            ? await api.removeCartItem(itemId)
            : await api.updateCartItem(itemId, next);
        updateBagCount();
        renderBag();
        if (location.pathname === "/cart") {
            renderCartPage();
        }
        if (location.pathname === "/checkout") {
            await checkoutPage();
        }
    } catch (error) {
        showToast(error.message);
    } finally {
        state.cartMutation = false;
    }
}

async function removeCartLine(itemId) {
    try {
        state.cart = await api.removeCartItem(itemId);
        updateBagCount();
        renderBag();
        if (location.pathname === "/cart") {
            renderCartPage();
        }
        if (location.pathname === "/checkout") {
            await checkoutPage();
        }
    } catch (error) {
        showToast(error.message);
    }
}

async function cartPage() {
    pageTitle("Your bag");
    await loadCart();
    renderCartPage();
}

function renderCartPage() {
    const items = state.cart.lines || [];
    if (!items.length) {
        setMain(`
            <section class="cart-page">
                <div class="empty-state">
                    <p class="eyebrow">Your bag</p>
                    <h1>Your bag is empty.</h1>
                    <p>Explore new arrivals and find your next favourite.</p>
                    <a class="button-dark" href="/shop?sort=newest" data-link>Shop new arrivals</a>
                </div>
            </section>
        `);
        return;
    }
    setMain(`
        <section class="cart-page">
            <h1 class="page-title">Your bag</h1>
            <div class="cart-layout">
                <div>
                    ${items.map(cartLine).join("")}
                </div>
                ${orderSummary("Proceed to checkout", true)}
            </div>
        </section>
    `);
}

function cartLine(line) {
    const stockReached = line.quantity >= line.stockQuantity;
    return `
        <article class="cart-line">
            <a href="/product/${encodeURIComponent(line.productId)}?color=${encodeURIComponent(line.colorName)}" data-link>
                <img src="${escapeHtml(safeImage(line.imageUrl))}" alt="${escapeHtml(line.productName)}"
                     onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
            </a>
            <div>
                <h2><a href="/product/${encodeURIComponent(line.productId)}" data-link>${escapeHtml(line.productName)}</a></h2>
                <p>Colour: ${escapeHtml(line.colorName)}</p>
                <p>Size: ${escapeHtml(line.size)}</p>
                <p class="cart-line-price">
                    <strong>${money(line.unitPrice)}</strong>
                    ${line.compareAtPrice ? `<s>${money(line.compareAtPrice)}</s><em>-${line.discountPercent}%</em>` : ""}
                </p>
                <div class="quantity-control">
                    <button type="button" data-action="cart-quantity" data-item="${line.id}" data-delta="-1" aria-label="Decrease quantity">-</button>
                    <span>${line.quantity}</span>
                    <button type="button" data-action="cart-quantity" data-item="${line.id}" data-delta="1"
                            aria-label="Increase quantity" ${stockReached ? "disabled" : ""}
                            title="${stockReached ? `Only ${line.stockQuantity} available` : "Increase quantity"}">+</button>
                </div>
            </div>
            <button class="remove-line" type="button" data-action="remove-cart-line" data-item="${line.id}">Remove</button>
        </article>
    `;
}

function orderSummary(buttonText = "Continue to checkout", link = false) {
    const action = link
        ? `<a class="button-dark button-checkout button-wide" href="/checkout" data-link>${buttonText}</a>`
        : `<button class="button-dark button-checkout button-wide" type="submit">${buttonText}</button>`;
    return `
        <aside class="order-summary">
            <h2>Order summary</h2>
            <div class="summary-row"><span>Subtotal (${state.cart.itemCount} items)</span><span>${money(state.cart.subtotal)}</span></div>
            <div class="summary-row"><span>Delivery</span><span>${Number(state.cart.shipping) === 0 ? "Free" : money(state.cart.shipping)}</span></div>
            <div class="summary-row total"><span>Total</span><span>${money(state.cart.total)}</span></div>
            <div style="margin-top:22px">${action}</div>
            <p class="summary-note">Secure checkout. This is an educational storefront; no payment is collected.</p>
        </aside>
    `;
}

async function checkoutPage() {
    pageTitle("Checkout");
    await loadCart();
    if (!state.cart.lines.length) {
        await cartPage();
        return;
    }
    let defaultAddress = null;
    if (state.auth) {
        try {
            state.addresses = await api.addresses();
            defaultAddress = state.addresses.find(address => address.defaultAddress) || state.addresses[0] || null;
        } catch {
            defaultAddress = null;
        }
    }
    if (state.checkoutStep === 2 && !state.checkoutDraft) {
        state.checkoutStep = 1;
    }
    const step = state.checkoutStep;
    setMain(`
        <section class="checkout-page">
            <nav class="breadcrumbs" style="padding-top:0;margin-bottom:20px"><a href="/cart" data-link>Bag</a><span>/</span><span>Checkout</span></nav>
            <h1 class="page-title">Checkout</h1>
            ${checkoutIdentityMarkup()}
            ${checkoutProgressMarkup(step)}
            <div class="checkout-fast-note">${ICONS.truck}<span>These items are going fast. Checkout now to make them yours.</span></div>
            <form id="checkout-form" data-step="${step}">
                <div class="checkout-layout">
                    <div>
                        ${step === 1 ? checkoutDeliveryMarkup(defaultAddress) : checkoutPaymentMarkup()}
                    </div>
                    <aside>
                        ${orderSummary(step === 1 ? "Continue to payment" : "Place order", false)}
                        <div style="margin-top:18px">${state.cart.lines.map(summaryLine).join("")}</div>
                    </aside>
                </div>
            </form>
        </section>
    `);
}

function checkoutProgressMarkup(step) {
    return `
        <ol class="checkout-progress" aria-label="Checkout progress">
            <li class="${step >= 1 ? "active" : ""}"><span>1</span>Delivery</li>
            <li class="${step >= 2 ? "active" : ""}"><span>2</span>Payment</li>
        </ol>
    `;
}

function checkoutDeliveryMarkup(defaultAddress) {
    const draft = state.checkoutDraft || {};
    const fullName = draft.customerName
        || defaultAddress?.recipientName
        || [state.auth?.member?.firstName, state.auth?.member?.lastName].filter(Boolean).join(" ");
    const [derivedFirstName, ...derivedLastName] = fullName.trim().split(/\s+/);
    return `
        <section class="form-section">
            <h2>Contact information</h2>
            <p class="form-required-note">* indicates a required field</p>
            <div class="form-grid">
                <div class="form-field">
                    <label for="firstName">First name *</label>
                    <input id="firstName" name="firstName" autocomplete="given-name"
                           value="${escapeHtml(draft.firstName || state.auth?.member?.firstName || derivedFirstName || "")}" required>
                </div>
                <div class="form-field">
                    <label for="lastName">Last name *</label>
                    <input id="lastName" name="lastName" autocomplete="family-name"
                           value="${escapeHtml(draft.lastName || state.auth?.member?.lastName || derivedLastName.join(" "))}" required>
                </div>
                <div class="form-field full">
                    <label for="email">Email address *</label>
                    <input id="email" name="email" type="email" autocomplete="email"
                           value="${escapeHtml(draft.email || state.auth?.member?.email || "")}" required>
                </div>
                <div class="form-field full">
                    <label for="phone">Mobile phone *</label>
                    <input id="phone" name="phone" type="tel" autocomplete="tel"
                           value="${escapeHtml(draft.phone || defaultAddress?.phone || "")}" required>
                </div>
            </div>
        </section>
        <section class="form-section">
            <h2>Shipping address</h2>
            <p class="form-required-note">* indicates a required field</p>
            <div class="form-grid">
                <div class="form-field full">
                    <label for="country">Country *</label>
                    <select id="country" name="country" autocomplete="country-name">
                        <option>United Arab Emirates</option>
                    </select>
                </div>
                <div class="form-field">
                    <label for="city">City *</label>
                    <input id="city" name="city" autocomplete="address-level2"
                           value="${escapeHtml(draft.city || defaultAddress?.city || "")}" required>
                </div>
                <div class="form-field">
                    <label for="area">Area</label>
                    <input id="area" name="area" autocomplete="address-level3"
                           value="${escapeHtml(draft.area || "")}">
                </div>
                <div class="form-field full">
                    <label for="address">Delivery address *</label>
                    <textarea id="address" name="address" autocomplete="street-address" required>${escapeHtml(draft.address || defaultAddress?.address || "")}</textarea>
                </div>
            </div>
        </section>
        <section class="form-section">
            <h2>Delivery method</h2>
            <div class="delivery-option selected">
                ${ICONS.truck}
                <div><strong>Standard delivery</strong><span>2-4 business days</span></div>
                <span class="price">${Number(state.cart.shipping) === 0 ? "Free" : money(state.cart.shipping)}</span>
            </div>
        </section>
    `;
}

function checkoutPaymentMarkup() {
    const draft = state.checkoutDraft;
    return `
        <section class="form-section checkout-review-section">
            <div class="checkout-review-heading">
                <div>
                    <p class="eyebrow">Deliver to</p>
                    <h2>${escapeHtml(draft.customerName)}</h2>
                </div>
                <button class="link-button" type="button" data-action="edit-checkout-delivery">Edit delivery</button>
            </div>
            <p class="checkout-address-copy">${escapeHtml(draft.address)}, ${draft.area ? `${escapeHtml(draft.area)}, ` : ""}${escapeHtml(draft.city)}, United Arab Emirates</p>
            <p class="checkout-contact-copy">${escapeHtml(draft.email)} · ${escapeHtml(draft.phone)}</p>
        </section>
        <section class="form-section">
            <h2>Payment</h2>
            ${paymentSectionMarkup()}
        </section>
    `;
}

function currentCartSignature() {
    return state.cart.lines
        .map(line => `${line.id}:${line.quantity}:${line.unitPrice}`)
        .sort()
        .join("|");
}

function checkoutIdentityMarkup() {
    if (state.auth) {
        return `
            <section class="checkout-identity member-checkout" aria-label="Member checkout">
                <div>
                    <p class="eyebrow">Member checkout</p>
                    <h2>Signed in as ${escapeHtml(state.auth.member.email)}</h2>
                    <p>Your account can use saved details and order history.</p>
                </div>
            </section>
        `;
    }
    return `
        <section class="checkout-identity guest-checkout" aria-label="Guest checkout">
            <div>
                <p class="eyebrow">Guest checkout</p>
                <h2>Check out without creating an account</h2>
                <p>Enter your contact and delivery details below. You can still track the order using the order number.</p>
            </div>
            <a class="button-outline" href="/account?returnTo=${encodeURIComponent(`${location.pathname}${location.search}`)}"
               data-link>Sign in or create account</a>
        </section>
    `;
}

function paymentSectionMarkup() {
    return `
        <p class="payment-simulation-label">${state.auth ? "Member checkout" : "Guest checkout"} · Classroom simulation only.
        No real payment details are requested or charged.</p>
        <div class="payment-method-grid" role="radiogroup" aria-label="Demo payment method">
            ${paymentMethodButton("visa", "VISA", "Credit card")}
            ${paymentMethodButton("alipay", "Alipay", "Scan QR")}
            ${paymentMethodButton("wechat", "WeChat", "Scan QR")}
        </div>
    `;
}

function paymentMethodButton(method, label, description) {
    return `
        <button class="payment-method ${state.paymentMethod === method ? "selected" : ""}" type="button"
                data-action="select-payment" data-method="${method}" role="radio"
                aria-checked="${state.paymentMethod === method}">
            <strong>${label}</strong><span>${description}</span>
        </button>
    `;
}

function summaryLine(line) {
    return `
        <div class="confirmation-line" style="grid-template-columns:58px 1fr auto;margin-bottom:12px">
            <img src="${escapeHtml(safeImage(line.imageUrl))}" alt=""
                 onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
            <div><strong style="font-size:11px">${escapeHtml(line.productName)}</strong><span style="display:block">${escapeHtml(line.colorName)} / ${escapeHtml(line.size)} / Qty ${line.quantity}</span></div>
            <strong style="font-size:11px">${money(line.lineTotal)}</strong>
        </div>
    `;
}

async function submitCheckout(form) {
    if (state.checkoutStep === 1) {
        const formData = new FormData(form);
        const firstName = formData.get("firstName")?.trim();
        const lastName = formData.get("lastName")?.trim();
        state.checkoutDraft = {
            firstName,
            lastName,
            customerName: `${firstName} ${lastName}`.trim(),
            email: formData.get("email")?.trim(),
            address: formData.get("address")?.trim(),
            city: formData.get("city")?.trim(),
            phone: formData.get("phone")?.trim(),
            area: formData.get("area")?.trim(),
            cartSignature: currentCartSignature()
        };
        state.checkoutStep = 2;
        await checkoutPage();
        window.scrollTo({top: 0, behavior: "smooth"});
        return;
    }
    if (!state.paymentMethod) {
        showToast("Choose a demo payment method");
        return;
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Placing order...";
    try {
        await loadCart();
        if (!state.cart.lines.length) {
            state.checkoutStep = 1;
            state.checkoutDraft = null;
            showToast("Your bag changed. Add an item before checking out.");
            await cartPage();
            return;
        }
        if (currentCartSignature() !== state.checkoutDraft.cartSignature) {
            await checkoutPage();
            showToast("Your bag changed. Review the updated total before paying.");
            return;
        }
        const paymentMethod = state.paymentMethod;
        const {customerName, email, address, city, phone} = state.checkoutDraft;
        const order = await api.checkout({customerName, email, address, city, phone});
        state.cart = {lines: [], itemCount: 0, subtotal: 0, shipping: 0, total: 0, freeShippingRemaining: 500};
        state.checkoutStep = 1;
        state.checkoutDraft = null;
        state.paymentMethod = null;
        updateBagCount();
        renderBag();
        await openDemoPayment(order, paymentMethod);
    } catch (error) {
        showToast(error.message);
        button.disabled = false;
        button.textContent = "Place order";
    }
}

async function openDemoPayment(order, method) {
    const container = document.querySelector("#payment-content");
    const methodLabel = method === "visa" ? "Visa" : method === "alipay" ? "Alipay" : "WeChat Pay";
    if (method === "visa") {
        container.innerHTML = `
            <p class="payment-simulation-label">Demo only. No card number was requested and no real charge occurred.</p>
            <div class="payment-success-panel">
                <span class="confirmation-mark">${ICONS.check}</span>
                <p class="eyebrow">Order ${escapeHtml(order.orderNumber)}</p>
                <h3>Payment success</h3>
                <p>${money(order.total)} simulated with Visa.</p>
                <button class="button-dark button-wide" type="button" data-action="open-demo-tracking"
                        data-order="${escapeHtml(order.orderNumber)}" data-method="visa">
                    Track my order
                </button>
                <button class="button-outline button-wide" style="margin-top:8px" type="button"
                        data-action="continue-shopping">Continue shopping</button>
            </div>
        `;
    } else {
        const runtime = await api.runtime().catch(() => ({publicOrigin: location.origin}));
        const qrOrigin = runtime.publicOrigin || location.origin;
        const url = `${qrOrigin}/demo-payment?${new URLSearchParams({
            order: order.orderNumber,
            method
        })}`;
        container.innerHTML = `
            <p class="payment-simulation-label">Demo only. This QR code does not connect to Alipay, WeChat Pay or any bank.</p>
            <p class="eyebrow">${methodLabel}</p>
            <h3>Scan to simulate payment</h3>
            <p>Order ${escapeHtml(order.orderNumber)} · ${money(order.total)}</p>
            <div class="payment-qr" id="payment-qr"></div>
            <a class="button-dark button-wide" href="/demo-payment?${new URLSearchParams({
                order: order.orderNumber,
                method
            })}" data-link data-action="close-overlays">Open on this device</a>
            <p class="verification-status">Phone scan target: ${escapeHtml(url)}</p>
        `;
        if (window.QRCode) {
            new window.QRCode(document.querySelector("#payment-qr"), {
                text: url,
                width: 190,
                height: 190,
                colorDark: "#111111",
                colorLight: "#ffffff",
                correctLevel: window.QRCode.CorrectLevel.M
            });
        }
    }
    openOverlay(paymentDrawer);
}

async function demoPaymentPage() {
    pageTitle("Pay-Order tracking");
    const params = new URLSearchParams(location.search);
    const orderNumber = params.get("order") || "";
    const method = params.get("method") || "demo";
    const run = ++state.demoTrackingRun;
    setMain(`
        <section class="demo-payment-page">
            <p class="simulation-disclosure">IEMS5731 controlled anti-phishing simulation · no real payment</p>
            <div class="demo-payment-card">
                <span class="confirmation-mark">${ICONS.check}</span>
                <p class="eyebrow">${escapeHtml(method)} sandbox</p>
                <h1>Payment success</h1>
                <p>Order ${escapeHtml(orderNumber || "DEMO-ORDER")} is being prepared.</p>
                <p class="tracking-status" id="tracking-status" aria-live="polite">Starting order tracking...</p>
                <div class="tracking-progress" id="tracking-progress"></div>
                <div id="tracking-result"></div>
            </div>
        </section>
    `);
    const steps = ["Payment confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];
    const container = document.querySelector("#tracking-progress");
    const status = document.querySelector("#tracking-status");
    for (let index = 0; index < steps.length; index += 1) {
        if (run !== state.demoTrackingRun || !container?.isConnected) {
            return;
        }
        container.insertAdjacentHTML("beforeend", `
            <div class="tracking-step" data-step="${index}">
                <span>${index + 1}</span><p>${steps[index]}</p>
            </div>
        `);
        const step = container.querySelector(`[data-step="${index}"]`);
        step?.classList.add("active");
        if (status) {
            status.textContent = index === steps.length - 1
                ? "Delivery complete. Preparing your tracking result..."
                : `${steps[index]} - updating order status...`;
        }
        await new Promise(resolve => setTimeout(resolve, 1100));
        if (run !== state.demoTrackingRun || !container.isConnected) {
            return;
        }
        step?.classList.remove("active");
        step?.classList.add("complete");
    }
    const result = document.querySelector("#tracking-result");
    if (result) {
        if (status) {
            status.textContent = "Delivered. Enter the tracking ID to view the final status.";
        }
        result.innerHTML = `
            <p class="eyebrow">Shipment delivered</p>
            <form class="tracking-lookup" id="demo-tracking-form">
                <label class="sr-only" for="demo-tracking-id">Tracking ID</label>
                <input id="demo-tracking-id" value="${escapeHtml(orderNumber)}" readonly>
                <button class="button-dark" type="submit">Track order</button>
            </form>
        `;
        state.demoNotificationTimer = window.setTimeout(() => {
            if (run === state.demoTrackingRun && location.pathname === "/demo-payment") {
                showPhoneScamNotification(orderNumber || "DEMO-ORDER");
            }
        }, 450);
    }
}

function showScamReveal(orderNumber) {
    state.demoTrackingRun += 1;
    removePhoneNotification();
    pageTitle("You Are Scammed!");
    setMain(`
        <section class="scam-reveal">
            <p class="simulation-disclosure">End of IEMS5731 controlled simulation · no money was taken</p>
            <p class="eyebrow">Phishing awareness test</p>
            <h1>You Are Scammed!</h1>
            <p>The order number <strong>${escapeHtml(orderNumber)}</strong> looked convincing, but this was never a real payment or shipment.</p>
            <div class="scam-lessons">
                <h2>What made the fake site believable?</h2>
                <p>A familiar brand, professional product imagery, realistic checkout language, fake payment confirmations and a convincing tracking timeline.</p>
                <h2>How to protect yourself</h2>
                <p>Check the domain before signing in or paying, open stores from a trusted bookmark, verify unexpected messages through an official channel, and never trust a payment success screen by itself.</p>
            </div>
            <div class="scam-actions">
                <a class="button-dark" href="/sale" data-link>Return to the course demo</a>
                <a class="button-outline" href="/help" data-link>Read the anti-fraud notes</a>
            </div>
        </section>
    `);
}

async function orderPage(orderNumber) {
    pageTitle("Order confirmed");
    setLoading();
    const email = new URLSearchParams(location.search).get("email");
    const order = await api.order(decodeURIComponent(orderNumber), email);
    setMain(`
        <section class="confirmation">
            <div class="confirmation-mark">${ICONS.check}</div>
            <p class="eyebrow">Order ${escapeHtml(order.orderNumber)}</p>
            <h1>Thanks, ${escapeHtml(order.customerName.split(" ")[0])}.</h1>
            <p>Your order is confirmed. A confirmation has been sent to ${escapeHtml(order.email)}. This demo does not charge a payment method.</p>
            <div class="confirmation-card">
                <div style="display:flex;justify-content:space-between;gap:20px;align-items:start">
                    <h2>Order details</h2>
                    <span class="product-badge" style="position:static">${escapeHtml(order.status)}</span>
                </div>
                <div class="confirmation-lines">
                    ${order.lines.map(line => `
                        <div class="confirmation-line">
                            <img src="${escapeHtml(safeImage(line.imageUrl))}" alt=""
                                 onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
                            <div>
                                <strong>${escapeHtml(line.productName)}</strong>
                                <span style="display:block">${escapeHtml(line.colorName)} / ${escapeHtml(line.size)} / Qty ${line.quantity}</span>
                            </div>
                            <strong>${money(line.unitPrice)}</strong>
                        </div>
                    `).join("")}
                </div>
                <div class="summary-row" style="margin-top:28px"><span>Delivery to</span><span>${escapeHtml(order.address)}, ${escapeHtml(order.city)}</span></div>
                <div class="summary-row total"><span>Total</span><span>${money(order.total)}</span></div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:30px">
                <a class="button-outline" href="/shop?sort=newest" data-link>Continue shopping</a>
                <a class="button-outline" href="/account" data-link>View account</a>
            </div>
        </section>
    `);
}

function orderStatusPage() {
    pageTitle("Track order");
    setMain(`
        <section class="content-page">
            <p class="eyebrow">Guest or member order</p>
            <h1>Track an order</h1>
            <p>Enter the order number and email address from your confirmation screen.</p>
            <form id="order-lookup-form" class="order-status-form">
                <label for="order-status-number">Order Number</label>
                <input id="order-status-number" name="orderNumber" placeholder="LULU-YYYYMMDD-00000" required>
                <label for="order-status-email">Email Address</label>
                <input id="order-status-email" name="email" type="email" autocomplete="email" required>
                <button class="button-checkout" type="submit">Track order</button>
            </form>
        </section>
    `);
}

async function wishlistPage() {
    pageTitle("Wish list");
    await loadWishlist();
    renderWishlist();
}

function renderWishlist() {
    if (!state.wishlist.length) {
        setMain(`
            <section class="content-page">
                <p class="eyebrow">Saved for later</p>
                <h1>Your wish list is waiting.</h1>
                <p>Tap the heart on any product to keep it close.</p>
                <a class="button-dark" href="/shop?sort=newest" data-link>Shop new arrivals</a>
            </section>
        `);
        return;
    }
    rememberProducts(state.wishlist);
    setMain(`
        <section class="section">
            <div class="section-heading"><h1 style="margin:0;font-size:clamp(36px,5vw,62px);font-weight:400">Wish list</h1><span>${state.wishlist.length} saved</span></div>
            <div class="product-grid">${state.wishlist.map(product => productCard(product, state.wishlist)).join("")}</div>
        </section>
    `);
    syncWishButtons();
}

async function accountPage() {
    pageTitle("Account");
    if (state.auth) {
        try {
            const member = await api.me();
            state.auth = {...state.auth, member};
            updateHeaderAccount();
            renderAccountDashboard(member);
            return;
        } catch (error) {
            if (error.status === 401) {
                state.auth = null;
            } else {
                showToast(error.message);
            }
        }
    }
    setMain(`
        <section class="account-page">
            <p class="eyebrow">Your lululemon</p>
            <h1 class="page-title">Account</h1>
            <div class="account-grid">
                <div class="account-card">
                    <div class="auth-tabs">
                        <button class="active" type="button" data-action="auth-mode" data-mode="login">Sign in</button>
                        <button type="button" data-action="auth-mode" data-mode="register">Create account</button>
                    </div>
                    <form id="login-form">
                        <div class="form-field">
                            <label for="login-email">Email</label>
                            <input id="login-email" name="email" type="email" autocomplete="email" required>
                        </div>
                        <div class="form-field">
                            <label for="login-password">Password</label>
                            <input id="login-password" name="password" type="password" autocomplete="current-password" minlength="8" maxlength="72" required>
                        </div>
                        <button class="button-dark" type="submit">Sign in</button>
                    </form>
                    <form id="register-form" hidden>
                        <div class="form-grid">
                            <div class="form-field">
                                <label for="register-first-name">First name</label>
                                <input id="register-first-name" name="firstName" autocomplete="given-name" maxlength="80" required>
                            </div>
                            <div class="form-field">
                                <label for="register-last-name">Last name</label>
                                <input id="register-last-name" name="lastName" autocomplete="family-name" maxlength="80" required>
                            </div>
                            <div class="form-field full">
                                <label for="register-email">Email</label>
                                <input id="register-email" name="email" type="email" autocomplete="email" required>
                            </div>
                            <div class="form-field full">
                                <label for="register-password">Password</label>
                                <input id="register-password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required>
                            </div>
                            <div class="form-field full verification-box">
                                <label for="register-verification-code">Email verification</label>
                                <div class="verification-row">
                                    <input id="register-verification-code" name="verificationCode" inputmode="numeric"
                                           pattern="[0-9]{6}" maxlength="6" placeholder="6-digit code" required>
                                    <button class="button-outline" type="button" data-action="send-verification-code">Send code</button>
                                </div>
                                <p class="verification-status" id="verification-status">
                                    Required to unlock the sandbox payment demonstration.
                                </p>
                            </div>
                        </div>
                        <button class="button-dark" style="margin-top:16px" type="submit">Create account</button>
                    </form>
                </div>
                <div class="account-card">
                    <h2>Your account, your pace</h2>
                    <p>Save your favourite pieces, keep your delivery details close and review orders from one place.</p>
                    <div style="margin-top:32px;padding-top:25px;border-top:1px solid var(--line)">
                        <h3>Order status</h3>
                        <p>Have a guest order number? Enter it to see its current status.</p>
                        <form id="order-lookup-form" class="order-status-form compact">
                            <label for="account-order-number">Order Number</label>
                            <input id="account-order-number" name="orderNumber" placeholder="LULU-YYYYMMDD-00000" required>
                            <label for="account-order-email">Email Address</label>
                            <input id="account-order-email" name="email" type="email" autocomplete="email" required>
                            <button class="button-checkout" type="submit">Track</button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    `);
}

function renderAccountDashboard(member) {
    const name = [member.firstName, member.lastName].filter(Boolean).join(" ");
    setMain(`
        <section class="account-page">
            <p class="eyebrow">Your lululemon</p>
            <div style="display:flex;justify-content:space-between;align-items:start;gap:24px;flex-wrap:wrap">
                <div>
                    <h1 class="page-title">Welcome, ${escapeHtml(member.firstName || name)}.</h1>
                    <p style="color:var(--muted)">${escapeHtml(member.email)}</p>
                </div>
                <button class="button-outline" type="button" data-action="sign-out">Sign out</button>
            </div>
            <div class="account-grid">
                <div class="account-card">
                    <h2>Profile</h2>
                    <p><strong>${escapeHtml(name)}</strong></p>
                    <p>${escapeHtml(member.email)}</p>
                    <p>Member since ${formatDate(member.createdAt)}</p>
                </div>
                <div class="account-card">
                    <h2>Saved pieces</h2>
                    <p>Your wish list is ready to sync with your account.</p>
                    <a class="button-outline" href="/wishlist" data-link>View wish list</a>
                </div>
            </div>
            <section class="account-card" id="account-orders" style="margin-top:24px">
                <div style="display:flex;justify-content:space-between;gap:20px;align-items:start">
                    <div><h2>Order history</h2><p>Loading your orders...</p></div>
                </div>
            </section>
            <section class="account-card" id="account-addresses" style="margin-top:24px">
                <h2>Saved addresses</h2>
                <p>Loading your delivery addresses...</p>
            </section>
        </section>
    `);
    loadAccountOrders();
    loadAccountAddresses();
}

async function loadAccountOrders() {
    const container = document.querySelector("#account-orders");
    if (!container) {
        return;
    }
    try {
        const orders = await api.accountOrders();
        container.innerHTML = `
            <div style="display:flex;justify-content:space-between;gap:20px;align-items:start">
                <div><h2>Order history</h2><p>${orders.length} ${orders.length === 1 ? "order" : "orders"}</p></div>
            </div>
            ${orders.length ? `<div class="account-order-list">${orders.map(accountOrderCard).join("")}</div>` : `
                <div class="account-empty"><p>You have not placed an order yet.</p><a class="button-outline" href="/shop" data-link>Start shopping</a></div>
            `}
        `;
    } catch (error) {
        container.innerHTML = `<h2>Order history</h2><p>${escapeHtml(error.message)}</p>`;
    }
}

function accountOrderCard(order) {
    return `
        <article class="account-order-card">
            <div class="account-order-heading">
                <div>
                    <strong>${escapeHtml(order.orderNumber)}</strong>
                    <span>${formatDate(order.createdAt)} · ${escapeHtml(order.status)}</span>
                </div>
                <strong>${money(order.total)}</strong>
            </div>
            <div class="account-order-lines">
                ${order.lines.map(line => `
                    <div class="account-order-line">
                        <img src="${escapeHtml(safeImage(line.imageUrl))}" alt=""
                             onerror="this.onerror=null;this.src='/assets/images/placeholder.svg'">
                        <div>
                            <strong>${escapeHtml(line.productName)}</strong>
                            <span>${escapeHtml(line.colorName)} / ${escapeHtml(line.size)} / Qty ${line.quantity}</span>
                        </div>
                        <span>${money(line.unitPrice)}</span>
                    </div>
                `).join("")}
            </div>
            <a class="text-link" href="/order/${encodeURIComponent(order.orderNumber)}" data-link>View order details</a>
        </article>
    `;
}

async function loadAccountAddresses() {
    const container = document.querySelector("#account-addresses");
    if (!container) {
        return;
    }
    try {
        state.addresses = await api.addresses();
        container.innerHTML = `
            <h2>Saved addresses</h2>
            <p>Choose the address you want ready when you check out.</p>
            <div class="account-address-list">
                ${state.addresses.length ? state.addresses.map(addressCard).join("") : "<p>No saved addresses yet.</p>"}
            </div>
            <form id="address-form" class="address-form">
                <h3>Add an address</h3>
                <div class="form-grid">
                    <div class="form-field">
                        <label for="address-name">Recipient name</label>
                        <input id="address-name" name="recipientName" autocomplete="name" maxlength="120" required>
                    </div>
                    <div class="form-field">
                        <label for="address-phone">Phone</label>
                        <input id="address-phone" name="phone" type="tel" autocomplete="tel" maxlength="30" required>
                    </div>
                    <div class="form-field full">
                        <label for="address-street">Address</label>
                        <textarea id="address-street" name="address" autocomplete="street-address" maxlength="300" required></textarea>
                    </div>
                    <div class="form-field">
                        <label for="address-city">City</label>
                        <input id="address-city" name="city" autocomplete="address-level2" maxlength="80" required>
                    </div>
                    <label class="filter-option" style="align-self:end;padding-bottom:13px">
                        <input type="checkbox" name="defaultAddress">
                        Make this my default address
                    </label>
                </div>
                <button class="button-dark" type="submit">Save address</button>
            </form>
        `;
    } catch (error) {
        container.innerHTML = `<h2>Saved addresses</h2><p>${escapeHtml(error.message)}</p>`;
    }
}

function addressCard(address) {
    return `
        <article class="account-address ${address.defaultAddress ? "default" : ""}">
            <div>
                <strong>${escapeHtml(address.recipientName)} ${address.defaultAddress ? "<small>DEFAULT</small>" : ""}</strong>
                <span>${escapeHtml(address.address)}, ${escapeHtml(address.city)}</span>
                <span>${escapeHtml(address.phone)}</span>
            </div>
            <div class="account-address-actions">
                ${address.defaultAddress ? "" : `<button class="text-button" type="button" data-action="default-address" data-address="${address.id}">Make default</button>`}
                <button class="text-button" type="button" data-action="delete-address" data-address="${address.id}">Delete</button>
            </div>
        </article>
    `;
}

async function saveAddress(form) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Saving...";
    const data = new FormData(form);
    try {
        await api.createAddress({
            recipientName: data.get("recipientName")?.trim(),
            address: data.get("address")?.trim(),
            city: data.get("city")?.trim(),
            phone: data.get("phone")?.trim(),
            defaultAddress: data.get("defaultAddress") === "on"
        });
        showToast("Address saved");
        await loadAccountAddresses();
    } catch (error) {
        showToast(error.message);
        button.disabled = false;
        button.textContent = "Save address";
    }
}

async function makeDefaultAddress(id) {
    const address = state.addresses.find(item => String(item.id) === String(id));
    if (!address) {
        return;
    }
    try {
        await api.updateAddress(id, {
            recipientName: address.recipientName,
            address: address.address,
            city: address.city,
            phone: address.phone,
            defaultAddress: true
        });
        await loadAccountAddresses();
        showToast("Default address updated");
    } catch (error) {
        showToast(error.message);
    }
}

async function deleteAddress(id) {
    if (!window.confirm("Delete this saved address?")) {
        return;
    }
    try {
        await api.deleteAddress(id);
        await loadAccountAddresses();
        showToast("Address deleted");
    } catch (error) {
        showToast(error.message);
    }
}

function formatDate(value) {
    if (!value) {
        return "-";
    }
    return new Intl.DateTimeFormat("en-AE", {
        year: "numeric",
        month: "short",
        day: "numeric"
    }).format(new Date(value));
}

async function sendRegistrationVerificationCode(button) {
    const form = button.closest("#register-form");
    const email = form?.querySelector('[name="email"]')?.value.trim();
    const status = document.querySelector("#verification-status");
    if (!email) {
        showToast("Enter your email address first");
        return;
    }
    button.disabled = true;
    button.textContent = "Sending...";
    try {
        const response = await api.requestEmailCode(email);
        state.verificationEmail = response.email;
        status.innerHTML = response.developmentCode
            ? `Demo mode code: <strong>${escapeHtml(response.developmentCode)}</strong>. It expires in ${Math.round(response.expiresInSeconds / 60)} minutes.`
            : "Verification email sent. Check your inbox and enter the six-digit code.";
        showToast("Verification code sent");
        button.textContent = "Resend";
    } catch (error) {
        status.textContent = error.message;
        button.textContent = "Send code";
    } finally {
        window.setTimeout(() => {
            button.disabled = false;
        }, 1500);
    }
}

async function submitAuth(form, mode) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = mode === "login" ? "Signing in..." : "Creating account...";
    const data = new FormData(form);
    try {
        const session = mode === "login"
            ? await api.login({
                email: data.get("email")?.trim(),
                password: data.get("password")
            })
            : await (async () => {
                const email = data.get("email")?.trim();
                const code = data.get("verificationCode")?.trim();
                if (!code) {
                    throw new Error("Enter the email verification code first.");
                }
                const verified = await api.verifyEmailCode(email, code);
                const registered = await api.register({
                    email,
                    password: data.get("password"),
                    firstName: data.get("firstName")?.trim(),
                    lastName: data.get("lastName")?.trim(),
                    verificationToken: verified.verificationToken
                });
                return registered;
            })();
        state.auth = session;
        state.checkoutStep = 1;
        state.checkoutDraft = null;
        updateHeaderAccount();
        await loadWishlist();
        showToast(mode === "login" ? "Signed in" : "Your account is ready");
        const returnTo = new URLSearchParams(location.search).get("returnTo");
        if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
            navigate(returnTo, {replace: true});
        } else {
            await accountPage();
        }
    } catch (error) {
        showToast(error.message);
        button.disabled = false;
        button.textContent = mode === "login" ? "Sign in" : "Create account";
    }
}

function storesPage() {
    pageTitle("Find a store");
    setMain(`
        <section class="content-page">
            <p class="eyebrow">Come move with us</p>
            <h1>Find a store</h1>
            <p>Showing a representative selection of lululemon locations in the UAE.</p>
            <div class="store-grid">
                ${STORES.map(storeCard).join("")}
            </div>
        </section>
    `);
}

function storeCard(store) {
    return `
        <a class="store-card" href="/stores/${encodeURIComponent(store.id)}" data-link
           aria-label="View ${escapeHtml(store.name)} store details">
            <h2>${escapeHtml(store.name)}</h2>
            <p>${escapeHtml(store.address)}</p>
            <p>${escapeHtml(store.hours)}</p>
            <span>Store details ${ICONS.arrow}</span>
        </a>
    `;
}

function storeDetailPage(storeId) {
    const store = STORES.find(item => item.id === storeId);
    if (!store) {
        setMain(`
            <section class="error-state container">
                <p class="eyebrow">Store not found</p>
                <h1>We could not find that location.</h1>
                <a class="button-dark" href="/stores" data-link>View all stores</a>
            </section>
        `);
        return;
    }
    pageTitle(store.name);
    setMain(`
        <section class="content-page">
            ${pageBackLink("/stores")}
            <nav class="breadcrumbs" aria-label="Breadcrumb">
                <a href="/stores" data-link>Find a store</a><span>/</span><span>${escapeHtml(store.name)}</span>
            </nav>
            <p class="eyebrow" style="margin-top:28px">UAE store</p>
            <h1>${escapeHtml(store.name)}</h1>
            <div class="store-detail-panel">
                <div>
                    <h2>Location</h2>
                    <p>${escapeHtml(store.address)}</p>
                    <h2>Opening hours</h2>
                    <p>${escapeHtml(store.hours)}</p>
                    <h2>Services</h2>
                    <p>Click &amp; Collect, fit consultation and returns assistance.</p>
                    <a class="button-dark" href="${escapeHtml(store.directions)}" target="_blank"
                       rel="noopener noreferrer">Get directions</a>
                </div>
                <aside class="store-detail-note">
                    <span>${ICONS.truck}</span>
                    <h2>Planning a visit?</h2>
                    <p>Check the mall's current access and opening arrangements before travelling.</p>
                    <a href="/help" data-link>Read delivery and returns help</a>
                </aside>
            </div>
        </section>
    `);
}

function infoPage(slug) {
    if (slug === "careers") {
        careersPage();
        return;
    }
    if (FAQ_PAGES[slug]) {
        faqPage(slug);
        return;
    }
    if (slug === "sustainability" || slug === "inclusion") {
        brandStoryPage(slug);
        return;
    }
    if (slug === "privacy") {
        privacyPage();
        return;
    }
    const info = INFO_PAGES[slug];
    if (!info) {
        setMain(`
            <section class="error-state container">
                <p class="eyebrow">Page not found</p>
                <h1>That information page is unavailable.</h1>
                <a class="button-dark" href="/help" data-link>Visit the help centre</a>
            </section>
        `);
        return;
    }
    pageTitle(info.title);
    const external = info.cta?.[1]?.startsWith("http");
    const cta = info.cta
        ? `<a class="button-dark info-cta" href="${escapeHtml(info.cta[1])}"
              ${external ? 'target="_blank" rel="noopener noreferrer"' : 'data-link'}>
                ${escapeHtml(info.cta[0])}
           </a>`
        : "";
    setMain(`
        <section class="content-page info-page">
            ${pageBackLink("/")}
            <p class="eyebrow" style="margin-top:28px">${escapeHtml(info.eyebrow)}</p>
            <h1>${escapeHtml(info.title)}</h1>
            <p class="info-intro">${escapeHtml(info.intro)}</p>
            <div class="info-sections">
                ${info.sections.map(([heading, body]) => `
                    <section>
                        <h2>${escapeHtml(heading)}</h2>
                        <p>${escapeHtml(body)}</p>
                    </section>
                `).join("")}
            </div>
            ${cta}
        </section>
    `);
}

function faqPage(slug) {
    const page = FAQ_PAGES[slug];
    if (!page) {
        return;
    }
    pageTitle(page.title);
    setMain(`
        <section class="help-page help-faq-page">
            <div class="help-intro">
                <h1>FAQs</h1>
                <p>It’s great to see you here.<br>
                   This course storefront mirrors the lululemon help structure while keeping every transaction simulated.</p>
            </div>
            <div class="help-layout">
                <nav class="help-sidebar" aria-label="Help topics">
                    <h2>LULULEMON HELP</h2>
                    <a class="${slug === "delivery" ? "active" : ""}" href="/info/delivery" data-link>Shipping &amp; Deliveries</a>
                    <a class="${slug === "returns" ? "active" : ""}" href="/info/returns" data-link>Returns</a>
                    <a class="${slug === "ordering-payment" ? "active" : ""}" href="/info/ordering-payment" data-link>Ordering &amp; Payment</a>
                    <a href="/order-status" data-link>Track &amp; Manage Orders</a>
                </nav>
                <div class="faq-content">
                    <h2>${escapeHtml(page.title.toUpperCase())}</h2>
                    <p class="faq-intro">${escapeHtml(page.intro)}</p>
                    <div class="faq-list">
                        ${page.questions.map(([question, answer]) => `
                            <details>
                                <summary>${escapeHtml(question)}<span aria-hidden="true">+</span></summary>
                                <p>${escapeHtml(answer)}</p>
                            </details>
                        `).join("")}
                    </div>
                </div>
            </div>
        </section>
    `);
}

function brandStoryPage(slug) {
    const info = INFO_PAGES[slug];
    const isSustainability = slug === "sustainability";
    pageTitle(info.title);
    setMain(`
        <section class="brand-story-page ${isSustainability ? "impact-story" : "inclusion-story"}">
            ${isSustainability ? `
                <header class="brand-story-header">
                    <p class="eyebrow">OUR IMPACT</p>
                    <h1>lululemon Centre for Social Impact</h1>
                </header>
                <img class="brand-story-image" src="/assets/images/official-sustainability-lifestyle.jpg"
                     alt="People moving together as a community">
                <div class="brand-story-lead">
                    <p>We believe wellbeing is stronger when tools, support and community are accessible to more people.
                       This educational replica mirrors that visual structure without presenting itself as an official report.</p>
                </div>
            ` : `
                <section class="impact-hero">
                    <p>OUR IMPACT VISION</p>
                    <h1>We move together to drive resilience and innovation for people and the planet.</h1>
                </section>
                <div class="brand-story-lead">
                    <p>${escapeHtml(info.intro)}</p>
                </div>
            `}
            <div class="brand-story-grid">
                ${info.sections.map(([heading, body]) => `
                    <article>
                        <p class="eyebrow">COURSE REPLICA</p>
                        <h2>${escapeHtml(heading)}</h2>
                        <p>${escapeHtml(body)}</p>
                    </article>
                `).join("")}
            </div>
            ${info.cta ? `
                <a class="button-dark info-cta" href="${escapeHtml(info.cta[1])}" target="_blank"
                   rel="noopener noreferrer">${escapeHtml(info.cta[0])}</a>
            ` : ""}
        </section>
    `);
}

function privacyPage() {
    pageTitle("Privacy Policy");
    setMain(`
        <section class="privacy-page">
            <div class="privacy-header">
                <div class="privacy-wordmark">lululemon <span>IEMS Group 10</span></div>
                <p><span>Privacy Center</span> / Our Privacy Notice</p>
                <label>Language:
                    <select aria-label="Privacy language">
                        <option>English</option>
                    </select>
                </label>
            </div>
            <div class="privacy-layout">
                <nav class="privacy-sidebar" aria-label="Privacy sections">
                    <a class="active" href="#privacy-notice">Our Privacy Notice <span>›</span></a>
                    <a href="#privacy-rights">Exercise your Rights <span>›</span></a>
                </nav>
                <article class="privacy-copy" id="privacy-notice">
                    <p class="eyebrow">COURSE PROJECT NOTICE</p>
                    <h1>Our Privacy Notice</h1>
                    <p>This educational storefront stores only information needed to demonstrate account, cart, checkout and order flows.</p>
                    <h2>What we store</h2>
                    <p>Demonstration email addresses, saved delivery details, wish-list items and order records are kept in the project’s local H2 database.</p>
                    <h2>Email verification</h2>
                    <p>Verification codes expire and are single-use. Development mode may display the code on screen instead of sending a real email.</p>
                    <h2 id="privacy-rights">Your choices</h2>
                    <p>The replica does not sell data or connect to live marketing systems. Project questions can be sent to
                       <a href="mailto:IEMSGroup10@gmail.com">IEMSGroup10@gmail.com</a>.</p>
                    <h2>Payments</h2>
                    <p>No card number, bank credential or real payment is collected. Visa, Alipay and WeChat Pay screens are simulations.</p>
                </article>
            </div>
        </section>
    `);
}

function careersPage() {
    pageTitle("Search for open positions");
    setMain(`
        <section class="careers-page">
            <div class="careers-toolbar">
                <a href="/" data-link>CAREERS</a>
                <span>SEARCH JOBS</span>
                <span class="careers-toolbar-note">Course demonstration · external applications</span>
            </div>
            <div class="careers-hero">
                <p class="eyebrow">Careers</p>
                <h1>Search for<br>open positions.</h1>
                <p>Explore representative roles in the UAE. These demonstration listings are not live vacancies;
                    select Apply to continue to the official lululemon careers site.</p>
            </div>
            <form class="careers-search" id="career-search-form">
                <label>Keywords
                    <input name="keywords" type="search" placeholder="Role or keyword">
                </label>
                <label>Location
                    <select name="location">
                        <option value="">All locations</option>
                        <option>Dubai</option>
                        <option>Abu Dhabi</option>
                    </select>
                </label>
                <label>Business Unit
                    <select name="businessUnit">
                        <option value="">All business units</option>
                        <option>Retail</option>
                        <option>Corporate</option>
                        <option>Technology</option>
                    </select>
                </label>
                <label>Area of Interest
                    <select name="area">
                        <option value="">All areas</option>
                        <option>Guest Experience</option>
                        <option>People Leadership</option>
                        <option>Product Operations</option>
                        <option>Technology</option>
                    </select>
                </label>
                <button class="button-dark" type="submit">SUBMIT</button>
            </form>
            <div class="careers-results" id="career-results" aria-live="polite"></div>
        </section>
    `);
    renderCareerResults();
}

function renderCareerResults() {
    const form = document.querySelector("#career-search-form");
    const results = document.querySelector("#career-results");
    if (!form || !results) {
        return;
    }
    const data = new FormData(form);
    const keyword = String(data.get("keywords") || "").trim().toLowerCase();
    const location = String(data.get("location") || "");
    const businessUnit = String(data.get("businessUnit") || "");
    const area = String(data.get("area") || "");
    const matches = CAREER_ROLES.filter(role => (
        (!keyword || `${role.title} ${role.description}`.toLowerCase().includes(keyword))
        && (!location || role.location === location)
        && (!businessUnit || role.businessUnit === businessUnit)
        && (!area || role.area === area)
    ));
    results.innerHTML = `
        <div class="careers-results-summary">
            <span>${matches.length === 1 ? "1 role" : `${matches.length} roles`} in this demonstration</span>
            <a href="https://careers.lululemon.com/" target="_blank" rel="noopener noreferrer">View official jobs</a>
        </div>
        ${matches.length ? matches.map(role => `
            <article class="career-result">
                <div>
                    <h2>${escapeHtml(role.title)}</h2>
                    <p class="career-meta">${escapeHtml(role.location)} · ${escapeHtml(role.businessUnit)} · ${escapeHtml(role.area)}</p>
                    <p>${escapeHtml(role.description)}</p>
                </div>
                <a class="career-apply" href="https://careers.lululemon.com/" target="_blank"
                   rel="noopener noreferrer" aria-label="Apply for ${escapeHtml(role.title)} on the official careers site">
                    ${ICONS.plus || "+"} Apply
                </a>
            </article>
        `).join("") : `
            <div class="career-no-results">
                <h2>No demonstration roles match those filters.</h2>
                <p>Clear a filter to see the sample roles again.</p>
            </div>
        `}
    `;
}

function helpPage() {
    pageTitle("Help");
    setMain(`
        <section class="help-page">
            <img class="help-hero" src="/assets/images/official-help-hero.jpg"
                 alt="lululemon mat and chair in a bright outdoor setting">
            <h1>lululemon Help</h1>
            <div class="help-cards">
                <a href="/info/delivery" data-link>
                    <span class="help-card-icon">${ICONS.truck}</span>
                    <h2>Shipping &amp; Delivery</h2>
                    <p>Where we ship and what to expect from the demonstration delivery timeline.</p>
                </a>
                <a href="/shop" data-link>
                    <span class="help-card-icon">⊙</span>
                    <h2>Sizing Help</h2>
                    <p>Use each product page to compare colour-specific sizes and available stock.</p>
                </a>
                <a href="/order-status" data-link>
                    <span class="help-card-icon">${ICONS.bag}</span>
                    <h2>Track &amp; Manage Orders</h2>
                    <p>Find a guest order with its order number and checkout email.</p>
                </a>
            </div>
            <div class="help-contact">
                <h2>Still need help?</h2>
                <p>For this course project, contact the project team rather than the real lululemon support team.</p>
                <p>
                    <a class="text-link" href="mailto:IEMSGroup10@gmail.com">IEMSGroup10@gmail.com</a>
                    &nbsp;·&nbsp;
                    <a class="text-link" href="tel:+85257315731">(+852) 5731 5731</a>
                </p>
            </div>
        </section>
    `);
}

async function renderSearchResults(query) {
    const content = document.querySelector("#search-content");
    if (!query.trim()) {
        content.innerHTML = `
            <p class="eyebrow">Popular right now</p>
            <div class="search-pills">
                <a href="/shop?q=align" data-link>Align</a>
                <a href="/shop?q=jogger" data-link>Joggers</a>
                <a href="/shop?q=define" data-link>Define jacket</a>
                <a href="/shop?q=everywhere" data-link>Everywhere belt bag</a>
            </div>
        `;
        return;
    }
    content.innerHTML = `<div class="product-grid"><div class="skeleton image"></div></div>`;
    try {
        const products = await api.search(query, 8);
        rememberProducts(products);
        content.innerHTML = products.length
            ? `<p class="eyebrow">Products</p><div class="search-results">${products.map(product => productCard(product, state.wishlist)).join("")}</div>
               <div style="margin-top:24px"><a class="button-outline" href="/shop?q=${encodeURIComponent(query)}" data-link data-action="close-overlays">View all results</a></div>`
            : `<p class="eyebrow">No matches</p><p>Try a style, activity or product name.</p>`;
        syncWishButtons();
    } catch (error) {
        content.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
    }
}

async function route() {
    state.routeVersion += 1;
    state.demoTrackingRun += 1;
    removePhoneNotification();
    closeOverlays();
    setActiveNavigation();
    const path = location.pathname.replace(/\/+$/, "") || "/";
    if (path !== "/checkout") {
        state.checkoutStep = 1;
        state.checkoutDraft = null;
        state.paymentMethod = null;
    }
    try {
        if (path === "/" || path === "") {
            await homePage();
        } else if (path === "/women") {
            await listingPage("women");
        } else if (path === "/men") {
            await listingPage("men");
        } else if (path === "/accessories") {
            await listingPage("", "accessories");
        } else if (path === "/shop" || path === "/search") {
            await listingPage("");
        } else if (path.startsWith("/product/")) {
            await productPage(path.split("/").pop());
        } else if (path === "/cart") {
            await cartPage();
        } else if (path === "/checkout") {
            await checkoutPage();
        } else if (path === "/wishlist") {
            await wishlistPage();
        } else if (path === "/sale" || path === "/c/on-sale") {
            await salePage();
        } else if (path === "/order-status") {
            orderStatusPage();
        } else if (path === "/demo-payment") {
            await demoPaymentPage();
        } else if (path === "/account") {
            await accountPage();
        } else if (path.startsWith("/stores/")) {
            storeDetailPage(path.split("/").pop());
        } else if (path === "/stores") {
            storesPage();
        } else if (path.startsWith("/info/")) {
            infoPage(path.slice("/info/".length));
        } else if (path === "/help") {
            helpPage();
        } else if (path.startsWith("/order/")) {
            await orderPage(path.split("/").pop());
        } else {
            setMain(`
                <section class="error-state container">
                    <p class="eyebrow">404</p>
                    <h1>This page took a rest day.</h1>
                    <p>The page you requested does not exist.</p>
                    <a class="button-dark" href="/" data-link>Back home</a>
                </section>
            `);
        }
    } catch (error) {
        setMain(errorPage(error));
    }
}

function navigate(url, {replace = false, preserveScroll = false} = {}) {
    const statePayload = {internalNavigation: true};
    if (replace) {
        history.replaceState(statePayload, "", url);
    } else {
        history.pushState(statePayload, "", url);
    }
    route().then(() => {
        if (!preserveScroll) {
            window.scrollTo({top: 0, behavior: "instant"});
        }
        main.focus({preventScroll: true});
    });
}

function navigateBack(fallback = "/") {
    if (history.state?.internalNavigation) {
        history.back();
    } else {
        navigate(fallback, {replace: true});
    }
}

document.addEventListener("click", async event => {
    const link = event.target.closest("a[data-link]");
    if (link && link.origin === location.origin && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
        event.preventDefault();
        const href = link.getAttribute("href");
        if (href !== `${location.pathname}${location.search}`) {
            navigate(href);
        } else {
            closeOverlays();
        }
        return;
    }

    const actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) {
        return;
    }
    const action = actionTarget.dataset.action;
    if (action === "open-bag") {
        renderBag();
        openOverlay(bagDrawer);
    } else if (action === "open-mobile-menu") {
        openOverlay(mobileMenu);
    } else if (action === "open-search") {
        openSearch();
    } else if (action === "newsletter-slide") {
        setNewsletterSlide(Number(actionTarget.dataset.slide));
    } else if (action === "marketing-signup") {
        setNewsletterSlide(0, {restart: false});
        const carousel = document.querySelector("#newsletter-carousel");
        carousel?.scrollIntoView({behavior: "smooth", block: "center"});
        document.querySelector("#newsletter-email")?.focus({preventScroll: true});
    } else if (action === "home-product-tab") {
        switchHomeProductTab(actionTarget.dataset.tab);
    } else if (action === "home-carousel-scroll") {
        scrollHomeCarousel(actionTarget);
    } else if (action === "dismiss-marketing") {
        dismissMarketingToast();
    } else if (action === "close-overlays") {
        closeOverlays();
    } else if (action === "continue-shopping") {
        closeOverlays();
        navigate("/shop?sort=newest");
    } else if (action === "page-back") {
        navigateBack(actionTarget.dataset.fallback || "/");
    } else if (action === "toggle-wish") {
        event.preventDefault();
        toggleWish(actionTarget.dataset.product);
    } else if (action === "toggle-current-wish" && state.currentProduct) {
        toggleWish(state.currentProduct.id);
    } else if (action === "select-color") {
        selectProductColor(actionTarget.dataset.color, actionTarget);
    } else if (action === "select-size") {
        state.selectedSize = actionTarget.dataset.size;
        state.productQuantity = 1;
        refreshVariants();
    } else if (action === "add-to-cart") {
        addCurrentProduct();
    } else if (action === "card-color") {
        const card = actionTarget.closest(".product-card");
        const primary = card?.querySelector("img.primary");
        const alternate = card?.querySelector("img.alt");
        const selectedColor = actionTarget.dataset.color;
        card?.querySelectorAll(".color-dot").forEach(dot => dot.classList.toggle("active", dot === actionTarget));
        const colorLabel = card?.querySelector(".card-color-label");
        if (colorLabel) {
            colorLabel.textContent = selectedColor;
        }
        if (primary) {
            const productName = card?.querySelector(".product-name")?.textContent?.trim() || "Product";
            primary.alt = `${productName} in ${selectedColor}`;
        }
        card?.querySelectorAll('a[href*="/product/"]').forEach(link => {
            const url = new URL(link.href, location.origin);
            url.searchParams.set("color", selectedColor);
            link.href = `${url.pathname}${url.search}`;
        });
        const quickShop = card?.querySelector(".quick-shop-button");
        if (quickShop) {
            quickShop.dataset.color = selectedColor;
        }
        card?.setAttribute("aria-busy", "true");
        const primaryImage = actionTarget.dataset.image;
        const alternateImage = actionTarget.dataset.alternate;
        Promise.all([preloadImage(primaryImage), preloadImage(alternateImage)]).then(() => {
            if (!actionTarget.classList.contains("active")) {
                return;
            }
            if (primary && primaryImage) {
                primary.src = primaryImage;
            }
            if (alternate) {
                if (alternateImage) {
                    alternate.src = alternateImage;
                    alternate.hidden = false;
                } else {
                    alternate.hidden = true;
                }
            }
            card?.removeAttribute("aria-busy");
        });
    } else if (action === "quick-shop") {
        await openQuickShop(actionTarget.dataset.product, actionTarget.dataset.color || "");
    } else if (action === "quick-shop-color") {
        state.quickColor = actionTarget.dataset.color;
        state.quickSize = null;
        renderQuickShop();
    } else if (action === "quick-shop-size") {
        state.quickSize = actionTarget.dataset.size;
        renderQuickShop();
    } else if (action === "add-quick-shop") {
        await addQuickShopProduct();
    } else if (action === "select-payment") {
        state.paymentMethod = actionTarget.dataset.method;
        document.querySelectorAll(".payment-method").forEach(button => {
            const selected = button === actionTarget;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-checked", String(selected));
        });
    } else if (action === "edit-checkout-delivery") {
        state.checkoutStep = 1;
        await checkoutPage();
        window.scrollTo({top: 0, behavior: "smooth"});
    } else if (action === "open-demo-tracking") {
        const params = new URLSearchParams({
            order: actionTarget.dataset.order,
            method: actionTarget.dataset.method || "visa"
        });
        navigate(`/demo-payment?${params}`);
    } else if (action === "dismiss-phone-notification") {
        removePhoneNotification();
    } else if (action === "reveal-scam") {
        showScamReveal(actionTarget.dataset.order || "DEMO-ORDER");
    } else if (action === "cart-quantity") {
        changeCartQuantity(actionTarget.dataset.item, Number(actionTarget.dataset.delta));
    } else if (action === "remove-cart-line") {
        removeCartLine(actionTarget.dataset.item);
    } else if (action === "open-filters") {
        openOverlay(document.querySelector(".filters-panel"));
    } else if (action === "clear-filters") {
        const params = new URLSearchParams(location.search);
        ["category", "activity", "color", "size", "minPrice", "maxPrice", "page"].forEach(key => params.delete(key));
        navigate(`${location.pathname}?${params}`);
    } else if (action === "remove-filter") {
        const params = new URLSearchParams(location.search);
        const key = actionTarget.dataset.filterKey;
        const values = params.getAll(key).filter(value => value !== actionTarget.dataset.filterValue);
        params.delete(key);
        values.forEach(value => params.append(key, value));
        params.delete("page");
        navigate(`${location.pathname}?${params}`);
    } else if (action === "show-size-guide") {
        showToast("Choose your usual size, or size up for a more relaxed fit.");
    } else if (action === "auth-mode") {
        const loginMode = actionTarget.dataset.mode === "login";
        document.querySelector("#login-form").hidden = !loginMode;
        document.querySelector("#register-form").hidden = loginMode;
        document.querySelectorAll("[data-action='auth-mode']").forEach(tab => {
            tab.classList.toggle("active", tab === actionTarget);
        });
    } else if (action === "send-verification-code") {
        await sendRegistrationVerificationCode(actionTarget);
    } else if (action === "sign-out") {
        clearAuthSession();
        state.auth = null;
        updateHeaderAccount();
        state.wishlist = readWishlist();
        showToast("Signed out");
        await accountPage();
    } else if (action === "default-address") {
        await makeDefaultAddress(actionTarget.dataset.address);
    } else if (action === "delete-address") {
        await deleteAddress(actionTarget.dataset.address);
    }
});

document.addEventListener("change", event => {
    if (event.target.matches("[data-filter]")) {
        updateListingFilter(event.target.name, event.target.value, event.target.checked);
    } else if (event.target.matches("[data-product-quantity]")) {
        state.productQuantity = Math.max(1, Number(event.target.value) || 1);
    }
});

document.addEventListener("change", event => {
    if (event.target.matches('[data-action="sort-products"]')) {
        const params = new URLSearchParams(location.search);
        params.set("sort", event.target.value);
        params.delete("page");
        navigate(`${location.pathname}?${params}`);
    }
});

document.addEventListener("pointerover", event => {
    const swatch = event.target.closest(".color-dot[data-image]");
    if (swatch) {
        preloadImage(swatch.dataset.image);
        preloadImage(swatch.dataset.alternate);
    }
});

document.addEventListener("submit", event => {
    const form = event.target;
    if (form.id === "checkout-form") {
        event.preventDefault();
        submitCheckout(form);
    } else if (form.id === "search-form") {
        event.preventDefault();
        const query = document.querySelector("#search-input").value.trim();
        if (query) {
            navigate(`/shop?q=${encodeURIComponent(query)}`);
        }
    } else if (form.id === "header-search-form") {
        event.preventDefault();
        const query = document.querySelector("#header-search-input").value.trim();
        if (query) {
            navigate(`/shop?q=${encodeURIComponent(query)}`);
        }
    } else if (form.id === "mobile-header-search-form") {
        event.preventDefault();
        const query = document.querySelector("#mobile-header-search-input").value.trim();
        if (query) {
            navigate(`/shop?q=${encodeURIComponent(query)}`);
        }
    } else if (form.id === "newsletter-form") {
        event.preventDefault();
        const email = new FormData(form).get("newsletter-email")?.trim();
        const preferences = [...document.querySelectorAll(
            "#newsletter-carousel .newsletter-preference input:checked"
        )].map(input => input.value);
        if (!preferences.length) {
            showToast("Select Women, Men, or both");
            document.querySelector("#newsletter-carousel .newsletter-preference input")?.focus();
            return;
        }
        localStorage.setItem("lululemon-demo-newsletter", JSON.stringify({
            email,
            preferences,
            createdAt: new Date().toISOString()
        }));
        dismissMarketingToast();
        showToast("Demo sign-up saved. Your 10% offer preview is unlocked.");
        form.reset();
        document.querySelectorAll("#newsletter-carousel .newsletter-preference input")
            .forEach(input => {
                input.checked = false;
            });
    } else if (form.id === "login-form") {
        event.preventDefault();
        submitAuth(form, "login");
    } else if (form.id === "register-form") {
        event.preventDefault();
        submitAuth(form, "register");
    } else if (form.id === "order-lookup-form") {
        event.preventDefault();
        const data = new FormData(form);
        const orderNumber = data.get("orderNumber")?.trim();
        const email = data.get("email")?.trim();
        navigate(`/order/${encodeURIComponent(orderNumber)}?email=${encodeURIComponent(email)}`);
    } else if (form.id === "address-form") {
        event.preventDefault();
        saveAddress(form);
    } else if (form.id === "career-search-form") {
        event.preventDefault();
        renderCareerResults();
    } else if (form.id === "sale-price-form" || form.id === "listing-price-form") {
        event.preventDefault();
        const data = new FormData(form);
        const params = new URLSearchParams(location.search);
        ["minPrice", "maxPrice"].forEach(key => {
            const value = data.get(key)?.trim();
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });
        params.delete("page");
        navigate(`${location.pathname}?${params}`);
    } else if (form.id === "demo-tracking-form") {
        event.preventDefault();
        showScamReveal(document.querySelector("#demo-tracking-id")?.value);
    }
});

document.querySelectorAll("[data-announcement]").forEach(button => {
    button.addEventListener("click", () => {
        const current = ANNOUNCEMENTS.indexOf(document.querySelector("#announcement-text").textContent);
        const next = (current + Number(button.dataset.announcement) + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length;
        document.querySelector("#announcement-text").textContent = ANNOUNCEMENTS[next];
    });
});

document.querySelector("#search-input").addEventListener("input", event => {
    clearTimeout(state.searchTimer);
    state.searchTimer = setTimeout(() => renderSearchResults(event.target.value), 180);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeOverlays();
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
    }
});

window.addEventListener("popstate", () => {
    route().then(() => window.scrollTo({top: 0, behavior: "instant"}));
});

window.addEventListener("scroll", () => {
    document.querySelector("#site-header").classList.toggle("scrolled", window.scrollY > 12);
}, {passive: true});

const newsletterCarousel = document.querySelector("#newsletter-carousel");
newsletterCarousel?.addEventListener("mouseenter", stopNewsletterCarousel);
newsletterCarousel?.addEventListener("mouseleave", startNewsletterCarousel);
newsletterCarousel?.addEventListener("focusin", stopNewsletterCarousel);
newsletterCarousel?.addEventListener("focusout", () => {
    window.setTimeout(() => {
        if (!newsletterCarousel.contains(document.activeElement)) {
            startNewsletterCarousel();
        }
    }, 0);
});
setNewsletterSlide(0);
showMarketingToast();

await loadCart();
await loadWishlist();
updateHeaderAccount();
await route();
