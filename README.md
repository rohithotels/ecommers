# QUICK SHOPPING

Responsive e-commerce storefront (Design 1: Modern Purple).

## Repository responsibilities
This repository contains the public frontend: HTML, CSS and JavaScript. JSON records and uploaded product/user pictures are maintained separately in [rohithotels/ecommersdata](https://github.com/rohithotels/ecommersdata).

## Local run
Open `index.html` in a modern browser.

## Current status
The homepage is a frontend prototype with responsive layout, sample product catalog, search, category filters, cart drawer and wishlist interactions. Authentication, persistent cart/order storage, checkout, online payments, delivery tracking and admin operations need the PHP backend and APIs to be implemented.

## Security
Do not expose private JSON files, credentials or payment secrets in browser JavaScript. The frontend must communicate with a PHP API; the PHP backend reads and writes the separate data repository on the server.