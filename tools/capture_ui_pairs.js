#!/usr/bin/env node

"use strict";

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "evidence", "ui-pairs", "replica");
const BASE_URL = "http://127.0.0.1:8080";
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const browserErrors = [];

function fileFor(name) {
    return path.join(OUT_DIR, `${name}.png`);
}

async function waitForImages(page, timeout = 15000) {
    await page.waitForFunction(() => (
        Array.from(document.images).every(image => image.complete)
    ), null, {timeout}).catch(() => {});
}

async function shot(page, name) {
    await page.waitForTimeout(700);
    await waitForImages(page);
    await page.addStyleTag({
        content: "#marketing-toast, #toast { display: none !important; }"
    }).catch(() => {});
    await page.screenshot({
        path: fileFor(name),
        fullPage: false,
        animations: "disabled"
    });
    return fileFor(name);
}

async function open(page, route, selector) {
    await page.goto(`${BASE_URL}${route}`, {
        waitUntil: "domcontentloaded",
        timeout: 30000
    });
    if (selector) {
        await page.locator(selector).first().waitFor({state: "visible", timeout: 20000});
    }
    await page.waitForTimeout(900);
}

async function captureStaticPages(page) {
    const routes = [
        ["23-order-lookup", "/order-status", "#order-lookup-form"],
        ["25-store-listing", "/stores", ".store-grid"],
        ["26-store-details", "/stores/dubai-mall", ".store-detail-panel"],
        ["27-help", "/help", ".help-page"],
        ["28-sustainability", "/info/sustainability", ".brand-story-page"],
        ["29-careers", "/info/careers", ".careers-page"],
        ["30-inclusion", "/info/inclusion", ".brand-story-page"],
        ["31-privacy", "/info/privacy", ".privacy-page"],
        ["32-returns", "/info/returns", ".help-faq-page"],
        ["33-ordering-payment", "/info/ordering-payment", ".help-faq-page"],
        ["34-delivery", "/info/delivery", ".help-faq-page"],
        ["37-anti-fraud", "/info/anti-fraud", ".info-page"]
    ];

    const captured = [];
    for (const [name, route, selector] of routes) {
        try {
            await open(page, route, selector);
            captured.push({name, path: await shot(page, name), route});
        } catch (error) {
            browserErrors.push({name, route, error: error.message});
        }
    }
    return captured;
}

async function main() {
    fs.mkdirSync(OUT_DIR, {recursive: true});
    const browser = await chromium.launch({
        headless: true,
        executablePath: CHROME_PATH,
        args: ["--disable-dev-shm-usage", "--font-render-hinting=none"]
    });
    const context = await browser.newContext({
        viewport: {width: 1440, height: 900},
        deviceScaleFactor: 1
    });
    const page = await context.newPage();
    page.on("pageerror", error => browserErrors.push({
        name: "pageerror",
        url: page.url(),
        error: error.message
    }));
    page.on("console", message => {
        if (message.type() === "error") {
            browserErrors.push({
                name: "console",
                url: page.url(),
                error: message.text()
            });
        }
    });

    const captured = [];
    const accountEmail = `group10.screenshots.${Date.now()}@example.com`;
    const accountPassword = "DemoScreenshots2026!";
    let productUrl = "";
    let orderNumber = "";

    await open(page, "/", ".home-editorial");
    await page.evaluate(() => localStorage.clear());
    await page.reload({waitUntil: "domcontentloaded"});
    await page.locator(".home-editorial").waitFor({state: "visible", timeout: 20000});
    captured.push({name: "01-home", path: await shot(page, "01-home")});

    for (const [name, route] of [
        ["02-women", "/women"],
        ["03-men", "/men"],
        ["04-accessories", "/accessories"],
        ["05-full-catalogue", "/shop"],
        ["06-sale", "/sale"],
        ["07-search-results", "/shop?q=align"]
    ]) {
        const selector = route === "/sale" ? ".sale-product-grid" : ".product-grid";
        await open(page, route, selector);
        captured.push({name, path: await shot(page, name), route});
    }

    await open(page, "/", ".home-editorial");
    await page.evaluate(() => {
        document.querySelector('[data-action="open-search"]')?.click();
    });
    await page.locator("#search-panel.open").waitFor({state: "visible", timeout: 10000});
    await page.locator("#search-input").fill("align");
    await page.locator("#search-panel .search-results").waitFor({state: "visible", timeout: 20000});
    captured.push({name: "08-search-suggestions", path: await shot(page, "08-search-suggestions")});

    await open(page, "/women?color=Black&size=6", ".product-grid");
    captured.push({name: "09-multi-select-filters", path: await shot(page, "09-multi-select-filters")});

    const firstProductHref = await page.locator(".product-grid a.product-media").first().getAttribute("href");
    if (!firstProductHref) {
        throw new Error("No product link found on the filtered listing.");
    }
    productUrl = `${BASE_URL}${firstProductHref}`;
    await page.goto(productUrl, {waitUntil: "domcontentloaded", timeout: 30000});
    await page.locator("#product-gallery").waitFor({state: "visible", timeout: 20000});
    captured.push({name: "10-product-details", path: await shot(page, "10-product-details")});

    await open(page, "/women", ".product-grid");
    await page.locator(".quick-shop-button").first().click();
    await page.locator("#quick-shop-drawer.open").waitFor({state: "visible", timeout: 15000});
    await page.locator("#quick-shop-content .swatches").waitFor({state: "visible", timeout: 10000});
    captured.push({name: "11-quick-shop", path: await shot(page, "11-quick-shop")});

    await page.goto(productUrl, {waitUntil: "domcontentloaded", timeout: 30000});
    await page.locator("#product-gallery").waitFor({state: "visible", timeout: 20000});
    await page.locator(".size-button:not([disabled])").first().click();
    await page.locator("#add-to-bag:not([disabled])").click();
    await page.locator("#bag-drawer.open").waitFor({state: "visible", timeout: 15000});
    captured.push({name: "13-shopping-bag-drawer", path: await shot(page, "13-shopping-bag-drawer")});

    await open(page, "/cart", ".cart-page");
    captured.push({name: "14-shopping-bag", path: await shot(page, "14-shopping-bag")});

    await open(page, "/checkout", "#checkout-form");
    captured.push({name: "15-checkout", path: await shot(page, "15-checkout")});

    await open(page, "/account", "#login-form");
    captured.push({name: "16-sign-in", path: await shot(page, "16-sign-in")});

    await page.locator('[data-action="auth-mode"][data-mode="register"]').click();
    await page.locator("#register-form:not([hidden])").waitFor({state: "visible", timeout: 10000});
    captured.push({name: "17-create-account", path: await shot(page, "17-create-account")});

    await page.locator("#register-first-name").fill("Group");
    await page.locator("#register-last-name").fill("Ten");
    await page.locator("#register-email").fill(accountEmail);
    await page.locator("#register-password").fill(accountPassword);
    await page.locator('[data-action="send-verification-code"]').click();
    const codeNode = page.locator("#verification-status strong");
    await codeNode.waitFor({state: "visible", timeout: 15000});
    captured.push({name: "18-email-verification", path: await shot(page, "18-email-verification")});

    const verificationCode = (await codeNode.textContent()).trim();
    await page.locator("#register-verification-code").fill(verificationCode);
    await page.locator('#register-form button[type="submit"]').click();
    await page.locator("#account-orders").waitFor({state: "visible", timeout: 20000});
    await page.waitForTimeout(1200);
    captured.push({name: "19-account-dashboard", path: await shot(page, "19-account-dashboard")});

    await page.locator("#account-addresses").scrollIntoViewIfNeeded();
    await page.locator("#address-name").fill("Group Ten Demo");
    await page.locator("#address-phone").fill("+852 5731 5731");
    await page.locator("#address-street").fill("IEMS5731 Demonstration Address");
    await page.locator("#address-city").fill("Hong Kong");
    await page.locator('[name="defaultAddress"]').check();
    await page.locator("#address-form button[type='submit']").click();
    await page.locator(".account-address").first().waitFor({state: "visible", timeout: 15000});
    await page.locator("#account-addresses").scrollIntoViewIfNeeded();
    captured.push({name: "20-delivery-addresses", path: await shot(page, "20-delivery-addresses")});

    await page.goto(productUrl, {waitUntil: "domcontentloaded", timeout: 30000});
    await page.locator("#product-gallery").waitFor({state: "visible", timeout: 20000});
    const wishButton = page.locator(".wish-button").first();
    if (!(await wishButton.getAttribute("class")).includes("active")) {
        await wishButton.click();
        await page.waitForTimeout(1600);
    }
    await open(page, "/wishlist", ".product-grid");
    captured.push({name: "21-wish-list", path: await shot(page, "21-wish-list")});

    await open(page, "/checkout", "#checkout-form");
    await page.locator("#firstName").fill("Group");
    await page.locator("#lastName").fill("Ten");
    await page.locator("#email").fill(accountEmail);
    await page.locator("#phone").fill("+852 5731 5731");
    await page.locator("#address").fill("IEMS5731 Demonstration Address");
    await page.locator("#city").fill("Hong Kong");
    await page.locator('[data-action="select-payment"][data-method="alipay"]').click();
    await page.locator('#checkout-form button[type="submit"]').click();
    await page.locator("#payment-drawer.open").waitFor({state: "visible", timeout: 20000});
    await page.locator("#payment-content h3").waitFor({state: "visible", timeout: 15000});
    const trackingHref = await page.locator(
        '#payment-drawer a[data-action="close-overlays"]'
    ).getAttribute("href");
    if (trackingHref) {
        orderNumber = new URL(trackingHref, BASE_URL).searchParams.get("order") || "";
    }
    captured.push({name: "35-payment-simulation", path: await shot(page, "35-payment-simulation")});

    if (!orderNumber) {
        throw new Error("Checkout completed but no order number was found.");
    }

    await open(page, `/order/${encodeURIComponent(orderNumber)}`, ".confirmation");
    captured.push({name: "24-order-confirmation", path: await shot(page, "24-order-confirmation")});

    await open(page, "/account", "#account-orders");
    await page.locator("#account-orders .account-order-card").first().waitFor({
        state: "visible",
        timeout: 20000
    });
    await page.locator("#account-orders").scrollIntoViewIfNeeded();
    captured.push({name: "22-order-history", path: await shot(page, "22-order-history")});

    await open(
        page,
        `/demo-payment?${new URLSearchParams({order: orderNumber, method: "alipay"})}`,
        ".demo-payment-card"
    );
    await page.locator("#phone-scam-notification").waitFor({state: "visible", timeout: 20000});
    captured.push({name: "36-delivery-simulation", path: await shot(page, "36-delivery-simulation")});

    captured.push(...await captureStaticPages(page));

    await page.setViewportSize({width: 390, height: 844});
    await open(page, "/", ".home-editorial");
    await page.locator('[data-action="open-mobile-menu"]').click();
    await page.locator("#mobile-menu.open").waitFor({state: "visible", timeout: 10000});
    captured.push({name: "38-mobile-navigation", path: await shot(page, "38-mobile-navigation")});

    await browser.close();

    const manifest = {
        capturedAt: new Date().toISOString(),
        baseUrl: BASE_URL,
        desktopViewport: {width: 1440, height: 900},
        mobileViewport: {width: 390, height: 844},
        accountEmail,
        orderNumber,
        screenshots: captured.sort((a, b) => a.name.localeCompare(b.name)),
        browserErrors
    };
    fs.writeFileSync(
        path.join(ROOT, "evidence", "ui-pairs", "replica-manifest.json"),
        JSON.stringify(manifest, null, 2)
    );
    console.log(JSON.stringify(manifest, null, 2));
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
