# IEMS5731 lululemon Project

Do not open `frontend/index.html` directly. The frontend uses absolute asset paths and calls the Java
REST API, so it must be served by the Spring Boot backend.

## Run

Requirements: Java 17 and internet access for product images.

```bash
cd backend
./mvnw spring-boot:run
```

Open <http://localhost:8080>.

To let someone on another network view the running app, use a second terminal:

```bash
cloudflared tunnel --url http://127.0.0.1:8080 --no-autoupdate
```

Share the generated `https://...trycloudflare.com` address only while the Spring Boot process and tunnel
remain running. The address changes when the tunnel restarts. The internal QR code follows the public
request host, so it remains usable through the shared link.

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

For the presentation flow, verify an account, choose the simulated Alipay or WeChat option, and scan the
QR code on a phone. The QR page shows Payment success, advances through five delivery stages, then displays
a phone-style `You Are Scammed!` notification that opens the anti-phishing explanation.
