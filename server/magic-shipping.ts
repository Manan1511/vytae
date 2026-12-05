import { HttpError, failure, json, readJson } from "./lib/http.ts";
import { magicLines, requireMagic } from "./lib/magic.ts";
import { priceCart } from "./lib/pricing.ts";
import { fetchOrder } from "./lib/razorpay.ts";
import { shippingPaise } from "./lib/shipping.ts";

type Address = { id?: string; zipcode?: string; country?: string; state_code?: string };

// Razorpay asks what delivery costs for each address. Same rule as the standard checkout; no cash on delivery.
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    requireMagic();
    const body = (await readJson(request, 8 * 1024)) as { razorpay_order_id?: unknown; addresses?: unknown };
    const id = String(body.razorpay_order_id ?? "").replace(/^order_/, "");
    if (!/^[A-Za-z0-9]{6,40}$/.test(id) || !Array.isArray(body.addresses)) throw new HttpError(400, "Unknown order.");
    const order = await fetchOrder(`order_${id}`);
    const priced = await priceCart({ lines: magicLines(order.notes), discountCode: null });
    const fee = shippingPaise(priced.discountedPaise);
    return json({
      addresses: (body.addresses as Address[]).slice(0, 10).map((a) => {
        const serviceable = (a.country ?? "").toLowerCase() === "in" && /^\d{6}$/.test(a.zipcode ?? "");
        return {
          id: a.id,
          zipcode: a.zipcode,
          country: a.country,
          state_code: a.state_code,
          shipping_methods: [{ id: "standard", name: "Standard delivery", description: "Dispatches within 24 hours", serviceable, shipping_fee: fee, cod: false, cod_fee: 0 }],
        };
      }),
    });
  } catch (error) {
    return failure(error);
  }
}
