# Hosting on Cloudflare

The site runs as one Cloudflare Worker named `vytae` (`wrangler.jsonc`). Cloudflare serves the built files in
`build/client`; `worker/index.ts` handles `/api/*` (payments and the admin) and pages that were not prerendered.
Response headers are in `public/_headers`.

**Releasing:** code is pushed to the developer's repository. The site changes only when the owner syncs their fork's
branch, which makes Cloudflare build and deploy it.

## One-time setup in Cloudflare (Workers & Pages → vytae → Settings)

### Build
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

### Build variables (read while the site is built; they end up in the public pages, so nothing secret)

| Name | Value |
|---|---|
| `VITE_SHOPIFY_DOMAIN` | `your-shop.myshopify.com` |
| `VITE_SHOPIFY_STOREFRONT_TOKEN` | the **public** Storefront token |
| `VITE_SHOPIFY_API_VERSION` | `2026-07` |
| `VITE_SITE_URL` | `https://vytae.in` |
| `VITE_GA4_ID` | `G-XXXXXXXXXX` (optional) |
| `VITE_WHATSAPP_NUMBER` | digits only (optional; also editable in the admin) |
| `VITE_META_PIXEL_ID` | optional |

### Runtime variables and secrets (used by the Worker; add everything except the first two as **Secret**)

| Name | Notes |
|---|---|
| `VITE_SHOPIFY_DOMAIN` | same value as the build variable |
| `VITE_SHOPIFY_API_VERSION` | same value as the build variable |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` | prices the cart |
| `SHOPIFY_ADMIN_CLIENT_ID`, `SHOPIFY_ADMIN_CLIENT_SECRET` | creates orders, powers the admin |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | payments |
| `RAZORPAY_WEBHOOK_SECRET` | the secret entered for the webhook below |
| `ADMIN_PASSWORD_HASH` | from `npm run admin:hash-password -- "a long password"` |
| `ADMIN_SESSION_SECRET` | 32 or more random characters |

### Plan
Use the **Workers Paid** plan. Checking the admin password deliberately takes more processor time than the free plan
allows per request, and a shop should not run into the free plan's daily request limit.

### Razorpay
Add a webhook pointing to `https://vytae.in/api/razorpay-webhook` for `payment.captured` and `order.paid`.

## Magic Checkout (one-click), off by default

Turn it on only after Razorpay has enabled Magic Checkout on the account (ask the Razorpay contact), and test with test
keys first. It has not been run against Razorpay yet.

1. In the Razorpay Dashboard, under Magic Checkout → Platform Setup, choose **Custom E-Commerce Platform** and enter:
   - Get promotions URL: `https://vytae.in/api/magic/promotions`
   - Apply promotions URL: `https://vytae.in/api/magic/apply`
   - Shipping info URL (Shipping Setup → API): `https://vytae.in/api/magic/shipping`
2. In Cloudflare, set `VITE_MAGIC_CHECKOUT` = `on` as **both** a build variable and a runtime variable, then redeploy.
3. Test an order end to end: delivery fee under and over ₹999, a valid and an invalid code, payment, and that the
   order appears in Shopify with the address. Razorpay's docs describe these callbacks loosely (method and field
   names), so check the Worker logs if one of them fails.

While it is on, "Buy now", the cart panel and the bag open Razorpay's window; cash on delivery stays off. Setting the
variable to anything else goes back to the checkout on `/bag`.

## Working locally

```
npm run build
npx wrangler dev --env-file .env.local
```

This serves the built site and the API on one address. Put the server variables above in `.env.local` (never
committed). `npm run dev` is quicker for page work but has no API, so checkout and the admin do not work there.

## Worth adding in the Cloudflare dashboard
A rate limiting rule for `/api/*`. The Worker's own lockout for wrong admin passwords is only held in memory, so it is
a speed bump rather than a guarantee.
