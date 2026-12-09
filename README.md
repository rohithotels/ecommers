# QUICK SHOPPING

Responsive e-commerce storefront — Design 1 (Modern Purple).

## Frontend structure
- `index.html` — homepage markup
- `includes/header.html` — reusable site header and navigation
- `includes/footer.html` — reusable site footer
- `js/include.js` — loads shared HTML fragments before the storefront app
- `js/app.js` — search, category filters, cart and wishlist interactions
- `css/style.css` — responsive styling

## Data and pictures
JSON data and product picture assets are maintained separately in [rohithotels/ecommersdata](https://github.com/rohithotels/ecommersdata). The product photo set contains category images for fashion, mobiles, electronics, sports and books.

## Run locally
Run from a local web server (for example, VS Code Live Server) because the header and footer are loaded using `fetch()`; opening `index.html` directly with `file://` will block those includes.

## Current prototype features
Responsive homepage, sample product catalogue, search, category filters, cart drawer, wishlist and newsletter interaction. Authentication, persistent cart/orders, checkout, online payment, delivery tracking and admin operations still require the PHP backend.

## Security
Do not expose private JSON files, credentials or payment secrets in browser JavaScript. The PHP backend should read and write protected JSON data on the server.