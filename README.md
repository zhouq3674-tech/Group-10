# Group 10

This workspace contains an educational, full-stack lululemon storefront replica for the IEMS5731 group project. It uses the UAE product response from `louisuy/lll-api-playground` as seed data and runs on Java 17, Spring Boot, Spring Data JPA, H2, and a responsive HTML/CSS/JavaScript frontend.

The submitted code folder is [group10](./group10). The downloadable submission archive is
[group10.zip](https://github.com/zhouq3674-tech/Group-10/releases/download/final-2026-12-06/group10.zip).

## Generative AI usage

The complete AI declaration and verification record is in [AI_USAGE.md](./AI_USAGE.md). The course-facing
references and detailed tool table are available in
[report/IEMS5731_Group10_References_and_AI_Usage.md](./report/IEMS5731_Group10_References_and_AI_Usage.md).

## Group working files

- [Implementation handoff / 实现交接文档](./report/IMPLEMENTATION_HANDOFF.md)
- [Report draft](https://docs.google.com/document/d/1WZ5p9fq6DzkBOevWOEd-N0GnDsMdoDj_pfdR-awSgzM/edit?usp=sharing)
- [Presentation slides](https://docs.google.com/presentation/d/12gG9eevTSJbxkNAiG3xtgB6UehvQQVRoBX2WwBx09JA/edit?usp=sharing)
- [Download group10.zip](https://github.com/zhouq3674-tech/Group-10/releases/download/final-2026-12-06/group10.zip)
- [GitHub repository](https://github.com/zhouq3674-tech/Group-10)
- [Manage repository access / 邀请协作者](https://github.com/zhouq3674-tech/Group-10/settings/access)

All members should finish their assigned report and presentation work before 6 December 2026.

GitHub does not provide one reusable invite link that grants write access to everyone. The repository
owner must open **Manage access**, click **Add people**, enter each member's GitHub username or email,
and assign the **Write** role. Members then accept the GitHub invitation. A member without write access
can still edit in a fork and open a pull request.

The public project hub is [https://zhouq3674-tech.github.io/Group-10/](https://zhouq3674-tech.github.io/Group-10/).
It contains the latest screenshots and local-run instructions. The complete interactive application
requires Java and can be started from `group10/backend` with `./mvnw spring-boot:run`.

## What is implemented

- Responsive homepage with lululemon-style navigation, promotional modules, category tiles, editorial sections, and product carousels
- Women, men, accessories, and full catalog pages
- Category, colour, size, and activity filtering, including OR within a filter type and AND across types
- Featured, newest, name, and price sorting
- Keyword search with debounced product suggestions
- 915 products and 2,208 source variants imported into a persistent H2 database
- Deterministic expansion to 14,570 colour/size SKUs so sparse source colours still expose complete size runs
- Product detail pages with colour-specific image galleries, labelled colour swatches, complete size availability, per-size stock counts, low-stock and sold-out states, and related products
- Product-card colour switching and Quick Shop size selection
- Deterministic regular-price and campaign-price modes with original price, discounted price, and discount percentage
- Persistent shopping bag with quantity controls
- Member registration and login using BCrypt password hashes and stateless JWT bearer tokens
- Single-use email verification codes before member registration, with guest checkout available without an account
- Member wish list with automatic migration of guest browser favourites after login
- Member delivery addresses with add, edit, default-address selection, and delete support
- Product reviews with 1-5 ratings, average score, review count, duplicate protection, and verified-purchase markers
- Transactional stock reservation that prevents negative inventory and rolls back the complete order on conflict
- Delivery threshold progress and free-shipping calculation
- Two-step Delivery/Payment checkout with guest checkout, member/default-address prefill, and persistent order records
- Order confirmation, email-validated guest order lookup, and member order history
- Sandbox Visa/Alipay/WeChat payment UI with a QR-accessible anti-phishing tracking demonstration
- Account, store locator, wish list, and help pages
- Mobile navigation, responsive product grids, keyboard search shortcut, and accessible focus states

## Run the app

Requirements:

- Java 17
- Internet access for product images from `images.lululemon.com`

From the project root:

```bash
cd group10/backend
./mvnw spring-boot:run
```

Open [http://localhost:8080](http://localhost:8080).

The campaign page is available at [http://localhost:8080/sale](http://localhost:8080/sale).

## Local and shared group testing

Each member runs the application on their own machine before 6 December:

1. Download the latest `group10.zip`.
2. Unzip it and open a terminal in `group10/backend`.
3. Run `./mvnw spring-boot:run`.
4. Open `http://localhost:8080`.

For a temporary public preview, run:

```bash
cloudflared tunnel --url http://127.0.0.1:8080 --no-autoupdate
```

Share the generated `https://...trycloudflare.com` URL while the backend and tunnel remain running.
The URL changes after the tunnel restarts. A persistent Render service can use the included
`group10/Dockerfile`; deployment is intentionally left to the repository owner because it requires an
external hosting account.

Email verification defaults to local demo mode, which displays the short-lived code in the UI and logs
it on the server. Real SMTP delivery is optional and uses an explicitly identified `IEMS Group 10`
course-demo sender; the app never impersonates the target brand.

## Configure the promotion mode

The promotion is deterministic rather than based on the computer date, so the live demonstration is
repeatable. Edit `backend/src/main/resources/application.properties` and restart the app:

```properties
app.promotion.enabled=true
app.promotion.name=Feel-Good Friday
app.promotion.discount-percent=50
```

- `enabled=true` activates campaign prices for products carrying the downloaded `Sale` badge.
- Set `enabled=false` to use the regular-price mode.
- Change `name` to `Black Friday` or another campaign label.
- Change `discount-percent` to adjust every eligible product consistently.

The same discounted unit price is used in product cards, product details, Quick Shop, the cart,
checkout, and persisted order lines.

The first startup creates `backend/data/lululemon.mv.db` and imports the compact catalog from `backend/src/main/resources/data/catalog.json`.

## Rebuild the catalog

The full source data is kept outside the deliverable folder so the submission archive only contains `backend` and `frontend`.

```bash
python3 tools/build_catalog.py \
  source-data/LULUAE.json \
  group10/backend/src/main/resources/data/catalog.json
```

To force a clean seed, move the generated database aside before restarting:

```bash
mv group10/backend/data/lululemon.mv.db /tmp/lululemon.mv.db
```

## Test

```bash
cd group10/backend
./mvnw test
```

The 28-test integration suite verifies catalog import, exact filter labels and counts, multi-value filtering, authentication and token
rejection, member wish lists, delivery addresses, member order isolation, review rules, verified
purchases, promotion and regular pricing modes, colour-specific image data, stock decrementing,
insufficient-stock rollback, email verification, guest checkout, and order lookup.

## Package for Blackboard

Create the archive from the current project root:

```bash
ditto -c -k --sequesterRsrc --keepParent group10 group10.zip
```

Submit `group10.zip`, the PDF report, and the signed VeriGuide receipt separately as required by the course brief.

## Architecture

```text
group10/
├── backend/
│   ├── src/main/java/...       Spring Boot controllers, services, entities
│   ├── src/main/resources/     application config and compact catalog seed
│   └── src/test/               MockMvc integration tests
└── frontend/
    ├── index.html              Application shell
    └── assets/                 CSS, JavaScript modules, image fallback
```

The backend serves the frontend and exposes REST endpoints under `/api`. Product, variant, member,
wish-list, address, review, cart, order, and order-line records are stored with JPA. The frontend is a
small history-API application, so navigation remains fast without requiring a separate Node build.

Security uses Spring Security 6 with a stateless JWT filter. Public catalog, guest cart, guest checkout,
guest order lookup, and public review reads remain available; `/api/account/**` requires a valid
`CUSTOMER` token.

The payment screen is a classroom simulation only. It does not collect card numbers, connect to a payment
provider, or perform a financial transaction. The QR destination advances through a simulated delivery
timeline, then shows a phone-style `You Are Scammed!` notification whose details open the anti-phishing
explanation.

## Important limitations

- This is not affiliated with lululemon athletica.
- Checkout is a local demonstration and never requests or stores card details.
- Inventory quantities are initialised from the downloaded stock snapshot and then maintained locally;
  they are not synchronised with the live lululemon inventory service.
- Payment, coupon, cancellation, returns, admin management, and email delivery remain outside the current scope.
- Product images are hot-linked from the public lululemon image CDN. If the CDN is blocked during a demonstration, the app falls back to the included placeholder image.

## Source material

- Product data: [louisuy/lll-api-playground](https://github.com/louisuy/lll-api-playground)
- Data note: the app uses a UAE catalog snapshot captured for this project in November 2026
  (915 products and 2208 variants), not a
  real-time connection to the production lululemon catalog. Prices, product counts, promotions, and
  inventory therefore differ from the live website after the capture date.
- Project brief and report template supplied by the course
- Open-source research tools and related repositories: [OPEN_SOURCE_REFERENCES.md](./OPEN_SOURCE_REFERENCES.md)
- Requirements coverage and demonstration talking points: [PROJECT_NOTES.md](./PROJECT_NOTES.md)
- December 7 presentation and data-caveat script: [PRESENTATION_GUIDE.md](./PRESENTATION_GUIDE.md)
