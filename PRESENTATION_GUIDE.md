# 12.7 Presentation Guide

## Position the project correctly

The target is the UAE storefront at <https://www.lululemon.me/en-ae/c/on-sale>. The replica uses the
same global storefront hierarchy and UAE currency, but its catalog is a captured November 2026 snapshot
from `louisuy/lll-api-playground`.

The live site can change prices, inventory, promotions and campaigns at any time. The project therefore
compares page structure and implemented functions against screenshots captured on a fixed date, while the
local database provides a repeatable product snapshot.

## Suggested 10-minute structure

| Time | Content | What to show |
| --- | --- | --- |
| 0:00-0:45 | Introduction | Target URL, UAE market, AED currency, why lululemon is difficult |
| 0:45-3:45 | Page pairs | Home, sale listing, product detail, cart |
| 3:45-7:15 | Function demo | Colour images, discount, Quick Shop, inventory, checkout rollback |
| 7:15-9:00 | Technical explanation | JWT account, JPA model, pricing service, atomic stock transaction |
| 9:00-10:00 | Verification and limitations | Automated tests, snapshot data, report and VeriGuide |

## Local access for the presentation

Run the backend locally and open `http://localhost:8080`. The project does not maintain a public demo URL.
For a phone QR test on the same Wi-Fi network, use the computer's LAN address instead of `localhost` while
the firewall allows port `8080`. If phone access is unreliable, demonstrate the QR flow from the recorded
video or another browser window on the presenting computer.

## Page-pair priority

Capture the official and local versions at the same viewport and browser zoom. Recommended viewport:
`1440 x 900`. Keep mobile evidence at `390 x 844` if needed.

1. Home
2. Women's collection
3. Sale / Feel-Good Friday
4. Product detail with colour selection
5. Search results
6. Shopping bag
7. Checkout
8. Order confirmation or order history
9. Account / address
10. Wish list or stores/help

Do not wait until the presentation to capture the official site. Save the screenshots under a dated
folder such as `evidence/original/2026-11-25/`.

## Live demonstration sequence

1. Open `/sale` and compare the utility bar, header, search, filters, campaign banner, product count and
   sorting controls with the captured original page.
2. Open a product with multiple colours. Click a second colour and show that both gallery images and the
   available size set change.
3. Show the compare-at price, campaign price and percentage saved.
4. Use Quick Shop, select a size, and show the discounted unit price in the bag and checkout summary.
5. Show the stock count on a low-stock size. Add more than the remaining quantity, attempt checkout and
   show the JSON 409 message and transaction rollback.
6. Sign in, show the persistent wish list, default address and member order history.
7. Open a review section and explain verified-purchase detection and duplicate-review protection.
8. Register with the email verification code, select the sandbox Visa/Alipay/WeChat option, scan the QR
   or open it on the same device, and let the tracking timeline reach `Delivered`. A phone-style
   `You Are Scammed!` notification then appears automatically; tap it, or press `Track order`, to reveal
   the anti-phishing conclusion.

## Promotion modes

The promotion is deliberately deterministic. Configure `backend/src/main/resources/application.properties`:

```properties
app.promotion.enabled=true
app.promotion.name=Feel-Good Friday
app.promotion.discount-percent=50
```

For a regular-price demonstration set `app.promotion.enabled=false`. For a Black Friday demonstration set:

```properties
app.promotion.name=Black Friday
```

Restart the backend after editing the file. The same price is used by cards, product details, Quick Shop,
cart, checkout and saved order lines.

## Email verification and anti-phishing flow

- The default email delivery is local demo mode: the six-digit code appears in the registration panel and
  server log, because no SMTP password is committed to the repository.
- Real delivery requires SMTP configuration. The sender must remain `IEMS Group 10`, not lululemon.
- Payment methods are clearly marked as simulated and never accept card numbers or transfer money.
- The QR destination shows Payment success, advances through five delivery stages, then displays a
  phone-style `You Are Scammed!` notification after delivery. The notification opens the safety explanation.
- For phone QR scanning, open the site through the computer's LAN address, for example
  `http://192.168.1.7:8080`, rather than `localhost`.

## Honest data explanation

Use wording like:

> This project recreates the live UAE storefront's structure and core commerce flow. The product catalog is
> a fixed UAE snapshot captured for the project because production prices, stock and campaign content change
> continuously. We froze the original screenshots on a specific date so every comparison and test is
> reproducible. Therefore, the page layout and functions are compared directly, while exact product counts
> and monetary values may differ from today's live site.

Avoid saying that the data is simply "wrong". Explain that it is a deliberate, time-bounded snapshot.

## Technical focus

Choose one feature as the main technical explanation:

1. A discount is calculated centrally and reused by cards, product variants, cart and order lines.
2. Colour and SKU identity are separate: each colour maps to its own style-code images, while each size has
   its own stock record.
3. Checkout uses a conditional atomic update and one transaction. Any insufficient-stock failure rolls back
   all earlier decrements and preserves the cart.

This combines database modelling, consistency, transaction control and front-end state management, which is
stronger than explaining only visual layout.

## Backup plan

- Export the original and replica screenshots to one PDF or slide deck before December 7.
- Record a short screen capture of the strongest feature flow.
- Keep a fresh H2 database backup or start from the bundled catalog seed.
- Do not depend on live internet access during the presentation.
