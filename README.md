# QUICK SHOPPING

Responsive e-commerce storefront using Design 1 (purple and yellow theme).

## Frontend structure
- index.html — homepage markup
- includes/header.html — shared site header
- includes/footer.html — shared site footer
- js/include.js — loads shared header/footer, then app script
- js/app.js — homepage interactions and sample product catalogue
- css/style.css — responsive styling
- docs/QUICK_SHOPPING_Diagrams.md — customer navigation graph and logical JSON ER diagram

## Data and pictures
JSON collections and product pictures are stored separately in https://github.com/rohithotels/ecommersdata.

Product category images are loaded from:
- pictures/products/fashion.jpg
- pictures/products/mobile.jpg
- pictures/products/electronics.jpg
- pictures/products/sports.jpg
- pictures/products/books.jpg

## Run locally
Serve the folder using a local web server (for example, VS Code Live Server or python -m http.server). The shared header/footer use fetch(), so opening the HTML directly as a file:// URL will not load them.

## Prototype status
Responsive homepage, sample product catalogue, search, category filters, cart drawer, wishlist and newsletter interaction are included. Login, checkout, payment, order tracking, admin operations and persistent customer data require the GoDaddy PHP backend.

## Security
The repositories are public. Do not put real customer details, addresses, password hashes, payment records, private uploads or production backups in public JSON files. The PHP backend should read and write protected server-side JSON files; browser JavaScript should call backend endpoints rather than accessing private data directly.
