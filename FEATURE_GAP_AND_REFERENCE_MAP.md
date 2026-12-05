# Feature Gap and Reference Map

The storefront now covers catalog browsing, multi-value filtering, search, product variants, member
authentication, persistent wish lists, saved addresses, reviews, stock-aware checkout, member order
history, guest order lookup, responsive navigation, and mobile layout.

The following table distinguishes implemented functionality from deliberate remaining scope.

| Capability | Status | Main implementation evidence | Reference used |
| --- | --- | --- | --- |
| Registration, login, profile, JSON 401/403 | Implemented | Spring Security 6, BCrypt, JJWT filter, `/api/auth/**`, `/api/account/me` | `java-commerce/mall`, `ecommerce-spring-reactjs` |
| Email verification before registration | Implemented | Six-digit, expiring, single-use code; local demo mode or optional SMTP course-demo delivery | JavaMail, Spring Boot |
| Persistent member wish list | Implemented | Member/product uniqueness, server API, guest-to-member migration | `java-commerce/mall` |
| Saved delivery addresses | Implemented | CRUD API, one-default-address invariant, pessimistic locking | `java-commerce/mall` |
| Member order history and isolation | Implemented | Orders linked by member ID and queried only for the authenticated member | `java-commerce/mall` |
| Reviews and verified purchase | Implemented | 1-5 rating, title/body, average/count, duplicate guard, confirmed-order check | `ecommerce-spring-reactjs`, `litemall` |
| Multi-select filters | Implemented | Repeated query keys; OR within a type, AND across categories | `mall-app-web` |
| Transactional inventory | Implemented | Complete simulated size matrix, deterministic stock levels, per-size availability, conditional atomic decrement, 409 conflict and rollback | `java-commerce/mall` |
| Campaign pricing | Implemented | Configurable campaign name and percentage; regular and discounted prices flow through cart and orders | `java-commerce/mall` |
| Colour-specific product images | Implemented | Each variant stores its own style-code images; product cards and detail gallery update on colour selection | Catalog source data |
| Recently viewed products | Not implemented | Browser history state exists, but no member read-history entity/API | `mall`, `litemall` |
| Coupon-code redemption | Not implemented | Campaign percentage exists, but customer-entered coupon codes do not | `java-commerce/mall` |
| Order cancellation/return status changes | Not implemented | New orders are created as `CONFIRMED` and remain there | `java-commerce/mall` |
| Admin product/order/member panel | Not implemented | Current UI is customer-facing only | `mall-admin-web` |
| External payment sandbox | Not implemented | Checkout explicitly uses demo payment | `java-commerce/mall` |
| Anti-phishing payment simulation | Implemented as safe demo | Simulated payment, QR-accessible tracking timeline and scam reveal; no card data or real transaction | Course brief |
| Guest cart merge after login | Not implemented | Wish list merges, but guest cart remains keyed by browser cart ID | `java-commerce/mall` |

## Recommended implementation order

### Priority 0: implemented and verified

1. Spring Security 6 registration and login.
2. Persistent wish list, delivery address, and member order history.
3. Product reviews with rating summary and verified-purchase detection.
4. Transactional stock validation and decrement.
5. OR/AND multi-value filtering for category, colour, size, and activity.

### Priority 1: remaining high-value shopping flow

6. Add coupon-code validation and discounted order totals.
7. Add recently viewed products and "recommended for you".
8. Add order cancellation, delivery confirmation, and status filtering.
9. Add explicit address selection during checkout; the current page preloads the default address.

### Priority 2: optional demonstration depth

10. Add an admin dashboard for products, inventory, and orders.
11. Add a payment-provider abstraction and sandbox callback.
12. Add review-photo upload and moderation.

## Exact local references

### `mall` (Apache-2.0, Spring Boot 3.5, JDK 17)

This is the closest backend architecture match. Do not merge its whole microservice stack. Port individual business patterns into the current JPA backend.

- `opensource-references/java-commerce/mall/mall-security/src/main/java/com/macro/mall/security/config/SecurityConfig.java`
- `opensource-references/java-commerce/mall/mall-security/src/main/java/com/macro/mall/security/component/JwtAuthenticationTokenFilter.java`
- `opensource-references/java-commerce/mall/mall-security/src/main/java/com/macro/mall/security/util/JwtTokenUtil.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/UmsMemberController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/OmsCartItemController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/OmsPortalOrderController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/MemberProductCollectionController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/MemberReadHistoryController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/UmsMemberReceiveAddressController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/controller/UmsMemberCouponController.java`
- `opensource-references/java-commerce/mall/mall-portal/src/main/java/com/macro/mall/portal/service/impl/OmsPortalOrderServiceImpl.java`

### `litemall` (MIT)

Useful for the business model of reviews, favourites, browsing history, addresses, logical deletion, and order status handling. Its Spring Boot and MyBatis versions are older, so translate concepts rather than importing the code unchanged.

- `opensource-references/java-commerce/litemall/litemall-db/src/main/java/org/linlinjava/litemall/db/domain/LitemallComment.java`
- `opensource-references/java-commerce/litemall/litemall-db/src/main/java/org/linlinjava/litemall/db/service/LitemallCommentService.java`
- `opensource-references/java-commerce/litemall/litemall-db/src/main/java/org/linlinjava/litemall/db/service/LitemallCollectService.java`
- `opensource-references/java-commerce/litemall/litemall-db/src/main/java/org/linlinjava/litemall/db/service/LitemallFootprintService.java`
- `opensource-references/java-commerce/litemall/litemall-db/src/main/java/org/linlinjava/litemall/db/service/LitemallAddressService.java`
- `opensource-references/java-commerce/litemall/litemall-db/src/main/java/org/linlinjava/litemall/db/service/LitemallCartService.java`

### `ecommerce-spring-reactjs` (MIT)

Useful because it combines Spring JPA, JWT/OAuth2, profiles, reviews, and an admin API. It uses older Spring Security APIs, so use the `mall` Spring Security 6 configuration as the modern syntax reference.

- `opensource-references/java-commerce/ecommerce-spring-reactjs/src/main/java/com/gmail/merikbest2015/ecommerce/security/JwtFilter.java`
- `opensource-references/java-commerce/ecommerce-spring-reactjs/src/main/java/com/gmail/merikbest2015/ecommerce/security/JwtProvider.java`
- `opensource-references/java-commerce/ecommerce-spring-reactjs/src/main/java/com/gmail/merikbest2015/ecommerce/controller/UserController.java`
- `opensource-references/java-commerce/ecommerce-spring-reactjs/src/main/java/com/gmail/merikbest2015/ecommerce/controller/ReviewController.java`
- `opensource-references/java-commerce/ecommerce-spring-reactjs/src/main/java/com/gmail/merikbest2015/ecommerce/domain/Review.java`
- `opensource-references/java-commerce/ecommerce-spring-reactjs/src/main/java/com/gmail/merikbest2015/ecommerce/service/Impl/ReviewServiceImpl.java`

### Frontend interaction references

`mall-app-web` and `mall-admin-web` are Apache-2.0 Vue applications. They are not source drop-ins for the current plain JavaScript frontend, but their screen organization and request payloads are useful.

- `opensource-references/java-commerce/mall-app-web/`
- `opensource-references/java-commerce/mall-admin-web/`

## Recommended final architecture

Keep the current monolith for the course project:

```text
Browser
  |
  | JavaScript history-API storefront
  v
Spring Boot
  |-- Spring MVC REST controllers
  |-- Spring Security + JWT
  |-- JPA services and transaction boundaries
  |-- H2 file database for the demo
  +-- optional admin endpoints
```

Adding the priority-0 items is enough to make the app substantially more complete without introducing MySQL, Redis, Elasticsearch, RabbitMQ, or a second frontend build system. For a four-person course project, splitting work by authentication/account, reviews, inventory/order state, and frontend/admin would be practical.

No lululemon clone repository found in the GitHub search declared a reusable licence. The current implementation therefore remains independent and uses only the product dataset as content input.
