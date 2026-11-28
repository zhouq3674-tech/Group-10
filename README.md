# IEMS5731 lululemon Web App

This workspace contains an educational, full-stack lululemon storefront replica for the IEMS5731 group project. It uses the UAE product response from `louisuy/lll-api-playground` as seed data and runs on Java 17, Spring Boot, Spring Data JPA, H2, and a responsive HTML/CSS/JavaScript frontend.

The submitted code folder is [group10](./group10). The downloadable submission archive is
[group10.zip](./group10.zip).

## Group working files

- [Implementation handoff / 实现交接文档](./report/IMPLEMENTATION_HANDOFF.md)
- [Stable project hub](https://zhouq3674-tech.github.io/iems5731-lululemon-hub/)
- [Report draft](https://docs.google.com/document/d/1WZ5p9fq6DzkBOevWOEd-N0GnDsMdoDj_pfdR-awSgzM/edit?usp=sharing)
- [Presentation slides](https://docs.google.com/presentation/d/12gG9eevTSJbxkNAiG3xtgB6UehvQQVRoBX2WwBx09JA/edit?usp=sharing)
- [Download group10.zip](./group10.zip)
- [Manage repository access / 邀请协作者](https://github.com/zhouq3674-tech/iems5731-lululemon/settings/access)

All members should finish their assigned report and presentation work before 6 December 2026.

GitHub does not provide one reusable invite link that grants write access to everyone. The repository
owner must open **Manage access**, click **Add people**, enter each member's GitHub username or email,
and assign the **Write** role. Members then accept the GitHub invitation. A member without write access
can still edit in a fork and open a pull request.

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
- Single-use email verification codes before registration and demo-payment activation
- Member wish list with automatic migration of guest browser favourites after login
- Member delivery addresses with add, edit, default-address selection, and delete support
- Product reviews with 1-5 ratings, average score, review count, duplicate protection, and verified-purchase markers
- Transactional stock reservation that prevents negative inventory and rolls back the complete order on conflict
- Delivery threshold progress and free-shipping calculation
- Validated checkout form with member/default-address prefill and persistent order records
- Order confirmation, guest order lookup, and member order history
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

## Share the running demo

For viewers on another network, start a temporary HTTPS tunnel in a second terminal:

```bash
cloudflared tunnel --url http://127.0.0.1:8080 --no-autoupdate
```

Cloudflare prints a random `https://...trycloudflare.com` address. Share that address while both the
Spring Boot process and the tunnel process remain open. The app derives its QR-code origin from the public
request host, so the payment QR code also uses the tunnel address. Quick Tunnel links are temporary and
change after the tunnel restarts; they require internet access and are suitable for the course
demonstration rather than permanent deployment.

## Free hosted preview

The repository includes `Dockerfile`, `.dockerignore` and `render.yaml` for a free Render web service.
The `onrender.com` URL remains stable across deployments, but a free instance sleeps after inactivity
and its local H2 data resets after a restart or redeploy. This is sufficient for group review and a live
presentation after warming the service in advance.

Free hosting requires a one-time Render account and GitHub connection:

1. Push the repository to GitHub.
2. In Render, create a new Blueprint and select the repository.
3. Confirm the `iems5731-lululemon` service detected from `render.yaml`.
4. Keep the `free` instance configured in `render.yaml`.
5. Deploy. Later `git push` updates redeploy the same URL; the free H2 database starts from a fresh
   seeded catalog after a restart or redeploy.

The container reads Render's `PORT` variable, and `app.public-base-url` remains unnecessary because the
runtime API derives the public QR origin from the request host.

## Group testing with GitHub Codespaces

The included `.devcontainer/devcontainer.json` lets every repository collaborator open the project in
GitHub Codespaces without installing Java locally:

1. Invite each group member to the private GitHub repository.
2. Each member opens **Code > Codespaces > Create codespace on main**.
3. Run `cd group10/backend && ./mvnw spring-boot:run`.
4. Open forwarded port `8080`.
5. For a temporary shared URL, change the forwarded port visibility to **Public** while testing.

Codespaces use each member's GitHub free usage quota. Stop unused codespaces when finished.

For the presentation, the safest free chain is:

1. Warm the Render preview several minutes before presenting.
2. Keep a local `http://localhost:8080` copy running.
3. Keep a Cloudflare Quick Tunnel as backup if the venue network blocks Render.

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

The 21-test integration suite verifies catalog import, exact filter labels and counts, multi-value filtering, authentication and token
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
