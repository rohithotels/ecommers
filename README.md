# QUICK SHOPPING

Responsive e-commerce storefront — Design 1 (Modern Purple).

## Frontend structure
- `index.html` — homepage markup
- `css/style.css` — all responsive styling
- `js/app.js` — search, category filters, cart and wishlist interactions

## Data and picture repository
JSON data and picture assets are maintained separately in [rohithotels/ecommersdata](https://github.com/rohithotels/ecommersdata).

## Run locally
Open `index.html` in a modern browser.

## Current prototype features
Responsive homepage, sample product catalogue, search, category filters, cart drawer, wishlist and newsletter interaction.

Authentication, persistent cart/orders, checkout, online payment, delivery tracking and admin operations still require the PHP backend.

## Security
Do not expose private JSON files, credentials or payment secrets in browser JavaScript. The PHP backend should read and write protected JSON data on the server.