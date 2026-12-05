// The Cloudflare Worker for the site. Cloudflare serves the built files in build/client by itself; this runs only for
// requests that match no file: the API, and pages that were not prerendered.
import adminContent from "../server/admin-content.ts";
import adminPreview from "../server/admin-preview.ts";
import adminSession from "../server/admin-session.ts";
import adminUpload from "../server/admin-upload.ts";
import confirmOrder from "../server/confirm-order.ts";
import createPayment from "../server/create-payment.ts";
import magicApply from "../server/magic-apply.ts";
import magicOrder from "../server/magic-order.ts";
import magicPromotions from "../server/magic-promotions.ts";
import magicShipping from "../server/magic-shipping.ts";
import razorpayWebhook from "../server/razorpay-webhook.ts";

type Env = { ASSETS: { fetch: (request: Request) => Promise<Response> } };

const API: Record<string, (request: Request) => Promise<Response>> = {
  "/api/admin/content": adminContent,
  "/api/admin/preview": adminPreview,
  "/api/admin/session": adminSession,
  "/api/admin/upload": adminUpload,
  "/api/confirm-order": confirmOrder,
  "/api/create-payment": createPayment,
  "/api/magic/order": magicOrder,
  "/api/magic/shipping": magicShipping,
  "/api/magic/promotions": magicPromotions,
  "/api/magic/apply": magicApply,
  "/api/razorpay-webhook": razorpayWebhook,
};

const notFound = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const handler = API[url.pathname];
    if (handler) return handler(request);
    if (url.pathname.startsWith("/api/")) return notFound();

    // A missing file or page data stays missing. A page that was not prerendered (a batch code, a product added since
    // the last build) gets the empty app shell, which then loads the right route.
    if ((request.method !== "GET" && request.method !== "HEAD") || /\.[a-z0-9]+$/i.test(url.pathname)) return notFound();
    return env.ASSETS.fetch(new Request(new URL("/__spa-fallback", url), request));
  },
};
