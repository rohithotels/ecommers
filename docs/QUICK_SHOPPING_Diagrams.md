# QUICK SHOPPING — Navigation and Data Model

This document describes the current homepage prototype and planned customer journeys. Account, checkout, payment and order tracking screens require the PHP backend and are not yet implemented.

## 1. Customer navigation graph

~~~mermaid
flowchart TD
  A[Home / index.html] --> H[Shared header]
  H --> S[Search products]
  H --> C[Browse categories]
  H --> P[Product listing]
  H --> W[Wishlist]
  H --> L[Login / Register]
  P --> D[Product details]
  D --> W
  D --> K[Shopping cart]
  W --> K
  K --> CO[Checkout]
  CO --> AU{Signed in?}
  AU -- No --> L
  AU -- Yes --> AD[Select delivery address]
  L --> AD
  AD --> PAY[Payment: UPI / Card / COD]
  PAY --> OC[Order confirmation]
  OC --> T[Track order]
  L --> PR[User profile]
  PR --> OH[Order history]
  A --> F[Shared footer]
  F --> HELP[Help / Contact / Policies]
~~~

## 2. Logical ER diagram for JSON collections

These are JSON collections, not SQL tables. IDs stored in JSON records express references; the PHP backend must validate those references.

~~~mermaid
erDiagram
  USERS ||--o{ ADDRESSES : has
  USERS ||--o| CARTS : owns
  CARTS ||--|{ CART_ITEMS : contains
  PRODUCTS ||--o{ CART_ITEMS : selected
  CATEGORIES ||--o{ PRODUCTS : groups
  USERS ||--o{ ORDERS : places
  ADDRESSES ||--o{ ORDERS : delivers_to
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : ordered
  ORDERS ||--o| PAYMENTS : paid_by
  ORDERS ||--o| DELIVERY : shipped_as
  USERS ||--o{ REVIEWS : writes
  PRODUCTS ||--o{ REVIEWS : receives
  USERS ||--o{ WISHLISTS : owns
  PRODUCTS ||--o{ INVENTORY : stocked_as
  COUPONS }o--o{ ORDERS : discounts
  ADMINS ||--o{ PRODUCTS : manages

  USERS {
    string user_id PK
    string name
    string email
    string phone
    string password_hash
    string status
  }
  ADDRESSES {
    string address_id PK
    string user_id FK
    string address
    string city
    string pincode
  }
  CATEGORIES {
    string category_id PK
    string name
    string slug
    string parent_category_id
  }
  PRODUCTS {
    string product_id PK
    string category_id FK
    string name
    number price
    number stock
    string image_path
    boolean active
  }
  CARTS {
    string cart_id PK
    string user_id FK
    string status
  }
  CART_ITEMS {
    string cart_item_id PK
    string cart_id FK
    string product_id FK
    number quantity
  }
  ORDERS {
    string order_id PK
    string user_id FK
    string address_id FK
    number total
    string status
  }
  ORDER_ITEMS {
    string order_item_id PK
    string order_id FK
    string product_id FK
    number quantity
    number unit_price
  }
  PAYMENTS {
    string payment_id PK
    string order_id FK
    string method
    number amount
    string status
  }
  DELIVERY {
    string delivery_id PK
    string order_id FK
    string tracking_code
    string status
  }
  REVIEWS {
    string review_id PK
    string user_id FK
    string product_id FK
    number rating
    string comment
  }
  WISHLISTS {
    string wishlist_id PK
    string user_id FK
    string product_ids
  }
  COUPONS {
    string coupon_id PK
    string code
    number discount_value
    string expiry
  }
  INVENTORY {
    string inventory_id PK
    string product_id FK
    number quantity
  }
  ADMINS {
    string admin_id PK
    string email
    string password_hash
    string role
  }
~~~

## 3. JSON repository structure

~~~text
ecommersdata/
├── data/
│   ├── users.json
│   ├── admins.json
│   ├── products.json
│   ├── categories.json
│   ├── subcategories.json
│   ├── carts.json
│   ├── wishlists.json
│   ├── orders.json
│   ├── order_items.json
│   ├── payments.json
│   ├── addresses.json
│   ├── reviews.json
│   ├── coupons.json
│   ├── inventory.json
│   ├── delivery.json
│   ├── notifications.json
│   └── settings.json
└── pictures/
    ├── products/
    ├── users/
    └── banners/
~~~

## 4. Deployment and security notes

- Frontend code lives in rohithotels/ecommers.
- JSON data and pictures live in rohithotels/ecommersdata.
- Use the GoDaddy PHP backend as the only component that reads/writes protected JSON files.
- Do not put real customer data, password hashes, payment details, private profile photos, or production backups in a public GitHub repository.
- Use server-side password hashing, validate all input, and keep payment secrets on the server.
- The current homepage cart and wishlist are browser-only demo interactions until backend APIs are connected.
