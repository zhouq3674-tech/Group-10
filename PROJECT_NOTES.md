# IEMS5731 Project Notes

## Requirements coverage

| Course requirement | Implemented evidence |
| --- | --- |
| Live target web application | lululemon UAE storefront |
| High-fidelity primary layout and content | Header, mega navigation, hero, category modules, editorial sections, product cards, footer |
| Multiple replicated pages | Home, women, men, accessories, catalog, search, product detail, bag, checkout, confirmation, sign-in/registration, account dashboard, wish list, stores, help |
| Broad feature list | JWT authentication, persistent wish list, saved addresses, member orders, transactional stock, multi-select filters, sorting, search, variants, cart, totals, guest order lookup, FAQ pages and a searchable careers demonstration |
| Database use | Spring Data JPA with Product, ProductVariant, Member, WishlistItem, DeliveryAddress, CartItem, CustomerOrder, and OrderLine entities |
| Java backend | Spring Boot 3 REST API and business services |
| Separate source folders | `group10/backend` and `group10/frontend` |
| UI pair screenshots | Capture original and replica at the same viewport before report submission |
| Report template | Supplied template remains available in Downloads |
| VeriGuide | Group leader must submit and sign the receipt separately |

## Best feature to explain during the demonstration

Explain the authenticated checkout and atomic inventory transaction:

1. The downloaded catalog contains 915 products and 2208 option codes.
2. A member registers with a BCrypt password hash and receives a stateless JWT; `/api/account/**` is protected by a Spring Security filter chain.
3. The product page filters size choices by colour and disables unsellable options.
4. The cart stores server-side lines keyed by a browser-generated cart ID.
5. Every colour maps to its own image set, while every size maps to an independent stock quantity.
6. The campaign mode applies a configurable percentage to sale-badged products and shows compare-at and discounted prices consistently through the cart and order.
7. Checkout executes a conditional SQL update that decrements each variant only when sufficient stock remains. The order, order lines, stock changes, and cart clearing share one transaction.
8. A stock conflict returns JSON 409 and rolls back every earlier decrement; inventory can never become negative.
9. The confirmation page retrieves the immutable order record by order number, and the account dashboard lists only that member's orders.

This feature is strong for assessment because it demonstrates schema design, authentication, transaction
boundaries, concurrency control, validation, error mapping, and front-end/back-end coordination.

## Demonstration sequence

1. Open the homepage and compare the desktop header, hero, category tiles, and product grid with the original.
2. Open Women, select two categories at once, change sort order, and search for `Align`.
3. Register/sign in, save a default address, open a product, choose a size, add it to the bag, and save the product.
4. Change quantity so it exceeds available stock, attempt checkout, and show the 409 message and rollback behaviour.
5. Reduce the quantity, complete checkout, show the generated order number, and open the member order history.
6. Open Careers, run a keyword and business-unit search, and open one Apply link to the official careers site.
7. Open Help, Returns, Sustainability, Inclusion and Privacy to demonstrate the redesigned information-page structures.
8. Switch to a narrow viewport and show the mobile menu, product grid, Quick Shop and Back navigation.
9. Explain JWT authentication and the atomic inventory transaction as the selected technical challenge.

## Before final submission

- Capture all UI pairs from the same browser width, zoom, and crop.
- Verify no real personal information appears in checkout screenshots.
- Record every third-party library and GenAI tool used in the report references and declaration sections.
- Export the report as PDF and sign the VeriGuide receipt.
