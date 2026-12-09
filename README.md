# QUICK SHOPPING

Responsive e-commerce storefront (Design 1: Modern Purple).

## Repository responsibilities
This repository contains the public frontend: HTML, CSS and JavaScript. JSON records and uploaded product/user pictures are maintained separately in [rohithotels/ecommersdata](https://github.com/rohithotels/ecommersdata).

## Run locally
Open `index.html` in a modern browser. The current homepage includes responsive layout, category filters, product search, sample product cards, an interactive cart drawer and wishlist interactions.

## Backend integration
The storefront is a frontend prototype. Account authentication, order checkout, payments, delivery tracking and persistence require the PHP API/backend to be implemented and configured for the GoDaddy hosting environment. Do not expose private JSON data or API secrets in browser JavaScript.

## Data repository
Configure the PHP backend to read and write JSON files from the separate data repository after deployment. The browser should communicate only with the PHP API, not directly with raw JSON files.