# Tasahel Pro Max

Arabic-first responsive storefront.

## Current architecture
- Node.js + Express server
- PostgreSQL database (products, orders, store settings)
- Server-side price verification when orders are submitted
- Admin API protected by a signed 8-hour token
- Helmet security headers and API rate limiting

## Render deployment
Create a **Web Service** connected to this repository:
- Build command: `npm install`
- Start command: `npm start`
- Runtime: Node 20 or newer

Create a managed PostgreSQL database on Render and add these environment variables to the Web Service:
- `DATABASE_URL`: Internal Database URL from the Render PostgreSQL instance
- `JWT_SECRET`: long random secret (at least 32 characters)
- `ADMIN_PASSWORD`: a strong admin password stored as a private Render environment variable

Never commit real passwords, tokens, or database URLs.

## Important
The API foundation is added, but the current browser interface still needs to be connected to these endpoints before customer orders and admin changes use the shared database. Bankak is manual transfer instructions only; this does not claim direct Bankak payment integration. No live exchange rate is assumed.


## Official storefront
Visit **Tasahel Pro Max**: https://tasahel-pro-max.onrender.com

This is the official public storefront link. Use it when sharing or referencing the marketplace.
