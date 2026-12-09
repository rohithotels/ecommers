# QUICK SHOPPING — Navigation Graph and JSON ER Model

This documentation is based on the current GitHub repositories as inspected on 9 December 2026.

## 1. Current customer navigation

```mermaid
flowchart TD
  H[Home: index.html] --> SH[Shared header]
  H --> CAT[Shop by category]
  H --> SEARCH[Product search]
  H --> FILTER[Featured product filters]
  CAT --> FILTER
  SEARCH --> FILTER
  FILTER --> CARDS[Product cards]
  CARDS --> DRAWER[Homepage cart drawer]
  CARDS --> WISH[Wishlist interaction]
  SH --> PRODUCTS[products/index.html]
  SH --> CART[cart/index.html]
  SH --> WISHLIST[wishlist/index.html]
  SH --> PROFILE[profile/index.html]
  SH --> LOGIN[login/index.html]
  SH --> REGISTER[register/index.html]
  SH --> TRACK[track-order/index.html]
  CART --> CHECKOUT[checkout/index.html]
  PROFILE --> LOGIN
  PROFILE --> REGISTER
  H --> FOOT[Shared footer]
  FOOT --> TRACK
```

The homepage currently supports category filtering, product search, a browser-only cart drawer, and a browser-only wishlist. Separate page folders exist for products, cart, login, registration, profile, wishlist, checkout and order tracking. The inner pages are UI prototypes; server-backed account, cart, payment and order operations are not yet implemented.

## 2. Confirmed JSON relationship

Only `data/categories.json` and `data/products.json` currently contain populated catalogue records. Their current fields establish one confirmed relationship:

```mermaid
erDiagram
  CATEGORIES ||--o{ PRODUCTS : category_id
  CATEGORIES {
    string id PK
    string name
    string slug
    string image
    boolean active
  }
  PRODUCTS {
    string id PK
    string category_id FK
    string name
    number price
    number mrp
    number discount_percent
    number rating
    string image
    boolean active
  }
```

The category IDs (CAT001–CAT005) referenced by products match the category records. This is a logical reference between JSON records, not a database-enforced foreign key.

## 3. Remaining JSON collections

The data repository also contains these JSON files: `addresses.json`, `admins.json`, `carts.json`, `coupons.json`, `delivery.json`, `inventory.json`, `notifications.json`, `order_items.json`, `orders.json`, `payments.json`, `reviews.json`, `settings.json`, `subcategories.json`, `users.json`, and `wishlists.json`.

Most are currently empty array placeholders; `settings.json` is an empty object. Their field definitions and relationships are therefore not confirmed yet. Proposed links such as users-to-addresses, users-to-orders, orders-to-payments/delivery, and orders-to-order_items must be finalized when the PHP + JSON API is designed. There is no separate `cart_items.json` collection in the current repository; cart line items should be specified inside `carts.json` or added as a new file deliberately.

## 4. Repository structure

- Frontend: [rohithotels/ecommers](https://github.com/rohithotels/ecommers)
- JSON data and pictures: [rohithotels/ecommersdata](https://github.com/rohithotels/ecommersdata)
- Product images: `pictures/products/fashion.jpg`, `mobile.jpg`, `electronics.jpg`, `sports.jpg`, `books.jpg`
- Frontend pages: root `index.html`, plus `products/`, `cart/`, `login/`, `register/`, `profile/`, `wishlist/`, `checkout/`, and `track-order/`, each with an `index.html`.

## 5. Deployment and security

- Keep the live JSON files outside the public web root on GoDaddy.
- The PHP backend must be the only component that reads or writes protected JSON data.
- Never commit real customer data, password hashes, payment information, private user photos, API secrets, or production backups to these public repositories.
- Add and validate schemas for each JSON collection before enabling production operations.
- The current browser cart and wishlist are prototype-only and do not synchronize across devices or users.
