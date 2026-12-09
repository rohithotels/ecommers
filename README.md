# QUICK SHOPPING

Responsive e-commerce storefront using the selected Design 1 theme.

## Frontend folder structure
```
ecommers/
├── index.html                 # Home page (GitHub Pages entry)
├── products/index.html        # Product categories
├── cart/index.html            # Shopping cart page
├── login/index.html           # Login page
├── register/index.html        # Registration page
├── profile/index.html         # Customer account
├── wishlist/index.html        # Wishlist
├── checkout/index.html        # Checkout
├── track-order/index.html     # Order tracking
├── includes/
│   ├── header.html             # Shared navigation/header
│   └── footer.html             # Shared footer
├── css/style.css
└── js/
    ├── include.js              # Loads shared header/footer
    ├── app.js                  # Homepage interactions
    └── site.js                 # Inner-page interactions
```

## Data and images
JSON data and product pictures are maintained separately in [rohithotels/ecommersdata](https://github.com/rohithotels/ecommersdata).

## Important
The current login, registration, cart persistence, checkout, payment and order tracking pages are frontend UI prototypes. Connect them to the GoDaddy PHP backend and protected JSON storage before production use. Never expose private customer records, password hashes or payment data in a public repository.

Open `index.html` using a local web server or GitHub Pages. The shared header/footer are loaded using fetch, so opening files directly with `file://` may not work.


## Project diagrams

- [Navigation graph and JSON ER model (PDF)](docs/QUICK_SHOPPING_Navigation_and_ER_Diagrams.pdf)
- [Editable Mermaid source](docs/QUICK_SHOPPING_Diagrams.md)
