#!/usr/bin/env node

"use strict";

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "evidence", "ui-pairs", "replica");
const BASE_URL = "http://127.0.0.1:8080";
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const routes = [
    ["10-product-details", "/product/PROD11680058_LULU", ".product-page"],
    ["27-help", "/help", ".help-page"],
    ["28-sustainability", "/info/sustainability", ".brand-story-page"],
    ["29-careers", "/info/careers", ".careers-page"],
    ["30-inclusion", "/info/inclusion", ".brand-story-page"],
    ["31-privacy", "/info/privacy", ".privacy-page"],
    ["32-returns", "/info/returns", ".help-faq-page"],
    ["33-ordering-payment", "/info/ordering-payment", ".help-faq-page"],
    ["34-delivery", "/info/delivery", ".help-faq-page"]
];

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
    const failures = [];
    page.on("pageerror", error => failures.push(error.message));

    for (const [name, route, selector] of routes) {
        await page.goto(`${BASE_URL}${route}`, {
            waitUntil: "domcontentloaded",
            timeout: 30000
        });
        await page.locator(selector).first().waitFor({state: "visible", timeout: 20000});
        await page.waitForTimeout(500);
        await page.addStyleTag({
            content: "#marketing-toast, #toast { display: none !important; }"
        });
        await page.screenshot({
            path: path.join(OUT_DIR, `${name}.png`),
            fullPage: false,
            animations: "disabled"
        });
    }

    await page.goto(`${BASE_URL}/women`, {
        waitUntil: "domcontentloaded",
        timeout: 30000
    });
    await page.locator(".product-grid").first().waitFor({state: "visible", timeout: 20000});
    await page.locator(".quick-shop-button").nth(1).click();
    await page.locator("#quick-shop-drawer.open").waitFor({state: "visible", timeout: 15000});
    await page.waitForTimeout(500);
    await page.addStyleTag({
        content: "#marketing-toast, #toast { display: none !important; }"
    });
    await page.screenshot({
        path: path.join(OUT_DIR, "11-quick-shop.png"),
        fullPage: false,
        animations: "disabled"
    });

    await browser.close();
    if (failures.length) {
        throw new Error(`Browser errors: ${failures.join(" | ")}`);
    }
    console.log(`Captured ${routes.length} content pages.`);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
