# IEMS5731 lululemon Project

Do not open `frontend/index.html` directly. The frontend uses absolute asset paths and calls the Java
REST API, so it must be served by the Spring Boot backend.

## Run

Requirements: Java 17 and internet access for product images.

```bash
cd backend
./mvnw spring-boot:run
```

Open <http://localhost:8080>. This project uses local demonstration only; no public demo URL is maintained.

The stable project showcase is
<https://zhouq3674-tech.github.io/Group-10/>. The complete storefront requires the Java backend and
must be run locally. See [AI_USAGE.md](./AI_USAGE.md) for the generative-AI declaration.

The campaign page is <http://localhost:8080/sale>. Configure the campaign in
`backend/src/main/resources/application.properties`:

```properties
app.promotion.enabled=true
app.promotion.name=Feel-Good Friday
app.promotion.discount-percent=50
```

Set `enabled=false` for regular prices or change `name` to `Black Friday` for a Black Friday demo.

The first run creates the local H2 database and imports the bundled catalog. To test the backend:

The source snapshot contains 2,208 variants. At startup, the seeder expands sparse colour data into a
deterministic 14,570-SKU size matrix with normal, low-stock and sold-out quantities. These demonstration
quantities are stored in H2 and remain authoritative during cart and checkout validation.

```bash
cd backend
./mvnw test
```

The 28 automated tests include guest checkout, stock validation, email-verified registration and order
lookup. For the presentation flow, continue as a guest or sign in, complete the Delivery and Payment
steps, then choose the simulated Alipay or WeChat option and scan the QR code on a phone. The QR page
shows Payment success, advances through five delivery stages, then displays a phone-style
`You Are Scammed!` notification that opens the anti-phishing explanation.
